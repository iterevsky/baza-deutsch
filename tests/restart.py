"""Испытание PWA в Chromium на временном локальном сервере в подпапке.
python restart.py КАТАЛОГ_САЙТА
Требуются Python 3.10+, Playwright и Chromium. Можно указать CHROMIUM.
Исходная папка только читается. Каждый испорченный ответ создаётся в памяти.
"""
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from threading import Thread
from urllib.parse import urlsplit, unquote
import hashlib, json, os, re, sys, mimetypes, time

BASE='/baza-deutsch/'
PREFIX='baza-deutsch:'+BASE+':'
OTHER='baza-deutsch:/other/:1.4.2-123456789abc'
def sha(s):return hashlib.sha256(s).hexdigest()
def say(*s):print(*s,flush=True)
def version(sw):return re.search(rb'const VERSION="([^"]+)";',sw).group(1).decode()
def files(sw):return json.loads(re.search(rb'const FILES=(\{[^\n]+\});',sw).group(1))

class Fixture:
 def __init__(self, folder):
  self.original={f.relative_to(folder).as_posix():f.read_bytes() for f in folder.rglob('*') if f.is_file()}
  self.reqs=[]
  self.port=0
  self.server=None
  self.ver=version(self.original['sw.js'])
  self.man=files(self.original['sw.js'])
  assert all(sha(self.original[k])==v for k,v in self.man.items())
  assert 'manifest.webmanifest' in self.man and 'index.html' in self.man
  self.stage()
 def stage(self,label=None,mode=None):
  """Варианты меняют только идентификатор в книге и соответствующие поля в SW."""
  self.blobs=dict(self.original)
  self.mode=mode
  v=self.ver
  if label:
   v='1.4.2-'+sha(label.encode())[:12]
   page=self.original['scripts/pwa.js'].replace(self.ver.encode(),v.encode())
   assert page!=self.original['scripts/pwa.js'] and len(page)==len(self.original['scripts/pwa.js'])
   self.blobs['scripts/pwa.js']=page
   self.blobs['sw.js']=self.original['sw.js'].replace(self.ver.encode(),v.encode()).replace(
     self.man['scripts/pwa.js'].encode(),sha(page).encode())
   assert all(sha(self.blobs[k])==digest for k,digest in files(self.blobs['sw.js']).items())
  self.curr=v
  return v
 def start(self):
  assert not self.server
  fix=self
  class Handler(BaseHTTPRequestHandler):
   def log_message(self,*a):pass
   def do_GET(self):
    path=unquote(urlsplit(self.path).path)
    mime='text/html'
    status=200
    name=''
    if path=='/sentinel':
     data=b'<!doctype html><title>sentinel</title>'
    elif path=='/other/sw.js':
     data=b'self.addEventListener("install",()=>{})'
     mime='application/javascript'
    elif path.startswith(BASE) and (name:=path[len(BASE):] or 'index.html') in fix.blobs:
     data=fix.blobs[name]
     mime={'sw.js':'application/javascript','manifest.webmanifest':'application/manifest+json'}.get(name,mimetypes.guess_type(name)[0])
     if name=='index.html' and fix.mode=='corrupt':
      data=data[:1]+bytes([data[1]^1])+data[2:]
      assert sha(data)!=files(fix.blobs['sw.js'])[name]
     if name=='manifest.webmanifest' and fix.mode=='503':
      status=503;data=b'Temporary failure'
    else:status=404;data=b''
    cut=name=='index.html' and fix.mode=='cut' and self.headers.get('Sec-Fetch-Dest')!='document'
    fix.reqs.append((name,status,'cut' if cut else ('page' if fix.mode=='cut' else fix.mode),fix.curr))
    try:
     self.send_response(status);self.send_header('Cache-Control','no-store')
     self.send_header('Content-Type',mime or 'application/octet-stream')
     self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data[:2048] if cut else data)
    except (BrokenPipeError,ConnectionResetError):pass
  self.server=ThreadingHTTPServer(('127.0.0.1',self.port),Handler)
  self.port=self.server.server_port
  self.origin=f'http://127.0.0.1:{self.port}'
  self.url=self.origin+BASE
  Thread(target=self.server.serve_forever,daemon=True).start()
 def stop(self):
  if self.server:
   self.server.shutdown();self.server.server_close();self.server=None

def panel(p):
 p.locator('[data-pwa142]:visible').first.click()
 p.wait_for_selector('#pwaStatus142')
def status(p,needle):
 try:p.wait_for_function("x=>document.getElementById('pwaStatus142')?.innerText.includes(x)",arg=needle,timeout=30000)
 except Exception:raise AssertionError((needle,p.inner_text('#pwaStatus142'),installed(p))) from None
def browser(pw,tmp):
 c=pw.chromium.launch_persistent_context(tmp,executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'],
   viewport=dict(width=390,height=844),locale='ru-RU')
 c.set_default_timeout(35000)
 return c
def goto(p,fix,ver):
 r=p.goto(fix.url,wait_until='load')
 assert r and r.ok,(r.status if r else None,p.url)
 # Внутренний маркер проверяем по реально загруженному документу, а не по заданной стадии сервера.
 marker=p.evaluate(r"""async()=> (await (await fetch('./scripts/pwa.js')).text()).match(/const BUILD142="([^"]+)";/)?.[1]""")
 assert marker==ver,(marker,ver,p.inner_text("body")[:100])
 assert p.evaluate("pages.length===47 && Object.keys(tasks).length===87 && Object.keys(mp3).length===256")
 return r.from_service_worker
def until(p,fn,timeout=120):
 limit=time.monotonic()+timeout
 while not fn():
  if time.monotonic()>limit:raise AssertionError(('Время ожидания истекло',installed(p),cache_names(p)))
  p.wait_for_timeout(75)
def active(p):
 until(p,lambda: installed(p)==['activated',None,None])
def check(p):
 return p.evaluate("""async()=>{
 const reg=await navigator.serviceWorker.getRegistration('/baza-deutsch/')
 return new Promise((resolve,reject)=>{
 const m=new MessageChannel(),t=setTimeout(()=>reject(Error('Нет ответа на CHECK')),120000)
 m.port1.onmessage=e=>{clearTimeout(t);resolve(e.data)}
 reg.active.postMessage({type:'CHECK'},[m.port2])
 })
 }""")
def verify(p,v):
 r=check(p)
 assert r['ok'] and r['version']==v,r
def installed(p):
 return p.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration('/baza-deutsch/');
 return [r?.active?.state,r?.waiting?.state,r?.installing?.state]}""")
def apply(p):
 return p.evaluate("""async()=>{
 const r=await navigator.serviceWorker.getRegistration('/baza-deutsch/');
 return new Promise((resolve,reject)=>{
   const t=setTimeout(()=>reject(Error('Нет результата установки')),180000);
   function end(status){clearTimeout(t);resolve(status)}
   r.addEventListener('updatefound',()=>{
    const w=r.installing;
    function watch(){
     if(['redundant','installed','activated'].includes(w.state))end(w.state)
    }
    w.addEventListener('statechange',watch); watch()
   },{once:true})
   r.update().catch(reject)
 })
 }""")
def cached(p,ver,man):
 # В отличие от CHECK, здесь читаются реальные байты кэша независимо от service worker.
 found=p.evaluate("""async name=>{
 const c=await caches.open(name), out={};
 for(const req of await c.keys()){
  const r=await c.match(req);
  const hash=await crypto.subtle.digest("SHA-256",await r.arrayBuffer());
  out[decodeURIComponent(new URL(req.url).pathname).slice('/baza-deutsch/'.length)]=
    Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
 }
 return out
 }""",PREFIX+ver)
 assert found==man,(found,man)
def cache_names(p):
 return p.evaluate("caches.keys()")
def seed(p):
 p.evaluate("""async name=>{
 const r=await navigator.serviceWorker.register('/other/sw.js',{scope:'/other/'})
 const c=await caches.open(name);await c.put('/sentinel' ,new Response('other-course'))
 localStorage.setItem('other.course.test','ok')
 }""",OTHER)
 until(p,lambda:p.evaluate("async()=>(await navigator.serviceWorker.getRegistration('/other/'))?.active?.state==='activated'"))
def guard(p):
 assert p.evaluate("""async name=>
 (await navigator.serviceWorker.getRegistration('/other/'))?.active?.state==='activated'&&
 localStorage.getItem('other.course.test')==='ok' &&await (await (await caches.open(name)).match('/sentinel')).text()==='other-course'""",OTHER)
def data(p):
 return p.evaluate("async()=>{await flushHistory();return loadHistory()}")
def history(p):
 p.evaluate("go('p40')")
 p.fill('[data-test=e201] input','mi')
 p.click('[data-test=e201] [data-check]')
 p.wait_for_selector('[data-test=e201] .result.yes')
 p.evaluate("go('p41')")
 p.fill('[data-test=e202] input','Uo')
 p.click('[data-test=e202] [data-help]')
 p.evaluate("flushHistory()")
 p.evaluate("go('p15')")
 p.fill('#reflection','Тест службы обновлений')
 p.evaluate("flushHistory()")
 p.click('#skin');p.evaluate("flushHistory()")
 p.evaluate("go('home')")
 d=data(p)
 assert d['note1']=='Тест службы обновлений' and d['draft.e202']=='Uo' and d['aid.e202.0'] and d['step.e201']['done']
 assert sum(k.startswith('ev.')for k in d)==2
 return d
def remove(p,v,key):
 assert p.evaluate("async ([n,k])=>(await caches.open(n)).delete(k)",[PREFIX+v,BASE+key])
def cold(fix,pw,tmp):
 b=browser(pw,tmp)
 p=b.new_page()
 say('Chromium',b.browser.version,'·',fix.ver,'· индекс',fix.man['index.html'])
 assert not goto(p,fix,fix.ver)
 active(p)
 if not p.evaluate('!!navigator.serviceWorker.controller'):
  assert goto(p,fix,fix.ver)
 verify(p,fix.ver)
 panel(p)
 status(p,'Готово без сети')
 p.click('#close')
 cached(p,fix.ver,fix.man)
 seed(p)
 journal=history(p)
 say('Чистая установка SW. Хеши',len(fix.man),'ответов кэша сверены по байтам. Записей учебного журнала',len(journal))
 b.close()
 fix.stop()
 count=len(fix.reqs)
 b=browser(pw,tmp)
 p=b.new_page()
 assert goto(p,fix,fix.ver)
 assert journal==data(p),(journal,data(p))
 assert len(fix.reqs)==count and not fix.server
 panel(p)
 status(p,'Готово без сети')
 p.click('#close')
 p.locator('.homeSound .listen').first.click()
 p.wait_for_function("pl?.ended===true")
 length=p.evaluate("pl.audio.duration")
 assert length>0
 p.click('#hide')
 decoded=p.evaluate("""async()=>{
 const ctx=new OfflineAudioContext(1,1,24000)
 let n=0
 for(const s of Object.values(mp3)){
  const clip=await ctx.decodeAudioData(await (await fetch(s)).arrayBuffer())
  if(clip.duration>0)n++
 }
 return n
 }""")
 assert decoded==256
 guard(p)
 say('Процесс Chromium закрыт и запущен заново с тем же временным профилем. Сервер остановлен. Документ получен от SW, журнал совпал. Hallo проиграно до конца,',round(length,3),'с. Декодировано 256 MP3.')
 fix.start()
 return b,p,journal

def candidate_tests(b,p,fix,journal):
 ref=fix.ver
 observer=b.new_page()
 observer.goto(fix.origin+'/sentinel')
 assert not observer.evaluate("!!navigator.serviceWorker.controller")
 active(observer)
 # Проверяем, что чужая страница не контролируется этим SW.
 other=b.new_page()
 assert goto(other,fix,ref)
 active(observer)
 p.evaluate("""()=>{
 window.receipts=[];
 navigator.serviceWorker.addEventListener('message',e=>window.receipts.push(e.data))
 }""")
 assert data(p)==journal==data(other)
 panel(p)
 status(p,'Готово без сети')
 for label,mode in [('Ограничение квоты origin','quota'),('Порча HTML той же длины','corrupt'),('HTTP 503 манифеста','503')]:
  start=len(fix.reqs)
  if mode=='quota':
   cdp=b.new_cdp_session(observer)
   before=cdp.send('Storage.getUsageAndQuota',{'origin':fix.origin})
   ceiling=int(before['usage'])+2*1024*1024
   cdp.send('Storage.overrideQuotaForOrigin',{'origin':fix.origin,'quotaSize':ceiling})
   after=cdp.send('Storage.getUsageAndQuota',{'origin':fix.origin})
   assert after['overrideActive'] and after['quota']==ceiling and sum(len(fix.blobs[k]) for k in fix.man)>ceiling-before['usage']
   say('CDP. Занято байт',before['usage'],'лимит',ceiling,'полный документ',len(fix.blobs['index.html']))
  bad=fix.stage(label,mode)
  result=apply(observer)
  if mode=='quota':
   cdp.send('Storage.overrideQuotaForOrigin',{'origin':fix.origin});cdp.detach()
  assert result=='redundant',(label,result,fix.reqs[start:])
  if mode=='503':assert ('manifest.webmanifest',503,mode,bad) in fix.reqs[start:]
  elif mode=='corrupt':assert ('index.html',200,mode,bad) in fix.reqs[start:],fix.reqs[start:]
  else:assert any(k in fix.man and st==200 and m==mode and v==bad for k,st,m,v in fix.reqs[start:]),fix.reqs[start:]
  active(observer)
  until(p,lambda:p.evaluate("v=>window.receipts.some(e=>e.type==='FAILED'&&e.version===v)",bad))
  reason=p.evaluate("v=>window.receipts.find(e=>e.type==='FAILED'&&e.version===v).reason",bad)
  assert reason=={'quota':'space','503':'network','corrupt':'integrity'}[mode],reason
  status(p,{'quota':'хватает места','503':'подключение','corrupt':'не совпала'}[mode])
  assert PREFIX+bad not in cache_names(observer)
  verify(observer,ref)
  cached(observer,ref,fix.man)
  assert journal==data(p)==data(other)
  guard(observer)
  say(label,'· код',reason,'· кандидат отклонён. Активный кэш совпал побайтно, журнал в двух вкладках сохранён.')
 # Замена при двух открытых вкладках и обратное обновление.
 current=ref
 for label in ['Обновление',None]:
  new=fix.stage(label)
  assert apply(observer)=='installed'
  until(observer,lambda: installed(observer)==['activated','installed',None])
  assert PREFIX+current in cache_names(observer) and PREFIX+new in cache_names(observer)
  cached(observer,new,files(fix.blobs['sw.js']))
  verify(observer,current)
  assert data(p)==journal==data(other)
  if label:status(p,'закройте все окна')
  p.close()
  observer.wait_for_timeout(350)
  assert installed(observer)==['activated','installed',None]
  verify(observer,current)
  assert data(other)==journal
  other.close()
  active(observer)
  verify(observer,new)
  assert PREFIX+current not in cache_names(observer)
  guard(observer)
  p=b.new_page();other=b.new_page()
  assert goto(p,fix,new) and goto(other,fix,new)
  assert data(p)==data(other)==journal
  active(observer)
  say(label or 'Откат',current,'→',new,'· активация только после закрытия обеих вкладок, две заново открытые вкладки сохранили журнал. Соседний кэш и данные целы.')
  current=new
 assert current==ref
 other.close()
 observer.close()
 return p

def repair(p,fix,journal):
 v=fix.ver
 key='manifest.webmanifest'
 # После активации клиент сам проверяет кэш. Сначала прекращаем доступ к серверу
 # и дожидаемся конца этой проверки, чтобы она не успела починить наш тестовый пропуск.
 fix.stop()
 verify(p,v)
 remove(p,v,key)
 failed=check(p)
 assert not failed['ok'],failed
 assert data(p)==journal
 panel(p)
 p.click('#pwaCheck142')
 status(p,'пока не подтверждён')
 fix.start()
 p.click('#pwaCheck142')
 status(p,'Готово без сети')
 p.click('#close')
 verify(p,v)
 cached(p,v,fix.man)
 say('Удалён манифест. При выключенном сервере CHECK сообщил о сбое, при включённом восстановил файл с правильной суммой.')
 # Вернуть произвольные байты вместо учебника не должен ни повреждённый кэш, ни повреждённая сеть.
 p.evaluate("""async n=>{
 const c=await caches.open(n)
 await c.put('/baza-deutsch/index.html',new Response('<body id="corrupt">DAMAGED</body>',{headers:{'Content-Type':'text/html'}}))
 }""",PREFIX+v)
 fix.mode='corrupt'
 r=p.goto(fix.url)
 assert r.from_service_worker
 assert not p.locator('#corrupt').count() and p.evaluate("typeof pages==='undefined'"),(r.status,p.inner_text('body')[:200])
 text=' '.join(p.inner_text('body').split())
 assert text and ('повтор' in text.lower() or 'снова' in text.lower() or 'недоступ' in text.lower()),text
 say('Порча основного файла в кэше и ответе сервера. Получена страница восстановления.',r.status,text[:150])
 fix.mode=None
 p.get_by_role('link',name='Повторить открытие').click()
 p.wait_for_selector('.cover .primary')
 assert data(p)==journal
 cached(p,v,fix.man)
 remove(p,v,'index.html')
 fix.stop()
 r=p.goto(fix.url)
 assert r.from_service_worker and p.evaluate("typeof pages==='undefined'") and len(p.inner_text('body'))>35
 fix.start()
 p.get_by_role('link',name='Повторить открытие').click()
 p.wait_for_selector('.cover .primary')
 assert data(p)==journal
 cached(p,v,fix.man)
 assert data(p)==journal
 guard(p)
 say('Утрата index.html при выключенном сервере. Экран восстановления доступен, после возврата сети файл восстановлен без потери журнала.')
 assert p.evaluate("n=>caches.delete(n)",PREFIX+v)
 assert data(p)==journal
 verify(p,v)
 cached(p,v,fix.man);guard(p)
 fix.stop()
 assert goto(p,fix,v) and data(p)==journal
 guard(p)
 say('Удалён весь кэш только немецкого. Восстановлены все файлы, повторный офлайн-вход успешен. Журнал и кэш соседнего курса сохранены.')

def run(folder):
 fix=Fixture(folder)
 fix.start()
 try:
  with TemporaryDirectory(prefix='baza-sw-') as tmp,sync_playwright() as pw:
   b,p,j=cold(fix,pw,tmp)
   try:
    p=candidate_tests(b,p,fix,j)
    repair(p,fix,j)
   finally:b.close()
 finally:fix.stop()
 say('PASS · тестовые варианты существовали только в памяти сервера, каталог сайта не изменялся.')
if __name__=='__main__':run(Path(sys.argv[1]).resolve())
