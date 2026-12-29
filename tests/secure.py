"""Локальный HTTPS с одноразовым сертификатом. Требуется openssl. python secure.py папка_сайта"""
from pathlib import Path
import subprocess,tempfile,hashlib,base64,ssl,sys,os,json
from playwright.sync_api import sync_playwright
from local_site import serve
site=Path(sys.argv[1]).resolve()
def out(*a,stdin=None):return subprocess.run(['openssl',*a],capture_output=True,input=stdin,check=True).stdout
with tempfile.TemporaryDirectory() as dr,serve(site) as srv,sync_playwright() as pw:
 k=str(Path(dr)/'key.pem');c=str(Path(dr)/'cert.pem')
 out('req','-x509','-newkey','rsa:2048','-keyout',k,'-out',c,'-nodes','-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1')
 spki=base64.b64encode(hashlib.sha256(out('pkey','-pubin','-outform','DER',stdin=out('x509','-in',c,'-pubkey','-noout'))).digest()).decode()
 ctx=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
 ctx.load_cert_chain(c,k)
 # Уже созданный сервер нужно обернуть до первого подключения.
 # Чтобы цикл сервера не ожидал на старом сокете, TLS применяется в get_request.
 original=srv.get_request
 def tls():
  sock,addr=original()
  return ctx.wrap_socket(sock,server_side=True),addr
 srv.get_request=tls
 url=srv.url.replace('http:','https:')
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--ignore-certificate-errors-spki-list='+spki])
 profile=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 p=profile.new_page();p.set_default_timeout(55000)
 cd=profile.new_cdp_session(p);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 cd.send('Emulation.setEmulatedMedia',{'features':[{'name':'display-mode','value':'standalone'}]})
 r=p.goto(url,wait_until='load')
 assert p.evaluate("isSecureContext&&location.protocol==='https:'")
 print(b.version,url,r.security_details()['protocol'],hashlib.sha256((site/'index.html').read_bytes()).hexdigest(),flush=True)
 p.wait_for_function("document.querySelector('.brief142')?.textContent==='Готово без сети'")
 display=p.evaluate("matchMedia('(display-mode: standalone)').matches")
 x=cd.send('Page.getAppManifest')['manifest']
 assert x['id']==x['startUrl']==x['scope']==url
 print('HTTPS принят только для временного локального ключа. Область, ID, запуск и кэш совпали.')
 print('Эмуляция CSS display-mode standalone',display,'· это не вызов установщика ОС.')
 if display:assert p.inner_text('.entry142 button')=='Доступ без сети'
 p.click('.entry142 button')
 assert 'без сети' in p.inner_text('#pwaStatus142') and p.is_hidden('#pwaInstall142')
 p.click('#close')
 p.click('.cover .primary')
 p.wait_for_function("current==='p00'")
 p.evaluate("flushHistory()")
 srv.unplugged=True
 profile.set_offline(True)
 assert p.reload().from_service_worker
 p.wait_for_function("document.querySelector('.brief142')?.textContent==='Готово без сети'")
 assert p.evaluate("get('introMark')==='p00'")
 assert not errors,errors
 print('Пройден переход во введение, загрузка по HTTPS из SW офлайн и чтение закладки.')
 b.close()
