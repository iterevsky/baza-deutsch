"""Проверка интерфейса через Chromium. python ui.py ПАПКА_САЙТА НОВАЯ_ПАПКА_РЕЗУЛЬТАТОВ"""
import os,sys,hashlib,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_site import serve
dest=Path(sys.argv[2])
dest.mkdir(exist_ok=True,parents=True)
site=Path(sys.argv[1]).resolve()
def say(*args):print(*args,flush=True)
with serve(site) as srv,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 say(b.version,'·',hashlib.sha256((site/'index.html').read_bytes()).hexdigest())
 c=b.new_context(locale='ru-RU',viewport={'width':390,'height':844})
 p=c.new_page();errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:180]) if m.type=='error' else None)
 p.goto(srv.url);p.evaluate('document.fonts.ready')
 p.wait_for_function("document.querySelector('.brief142')?.textContent==='Готово без сети'",timeout=60000)
 say('Первичная установка SW, целая копия.',p.inner_text('.brief142'),p.evaluate('keys()'),errors)
 assert p.evaluate('keys()')==[]
 p.evaluate("document.querySelector('.entry142 button').focus()");p.keyboard.press('Enter')
 assert p.locator('#close:focus').count()
 say(p.inner_text('#pwaStatus142'))
 assert 'Готово без сети' in p.inner_text('#pwaStatus142')
 p.click('#pwaCheck142')
 p.wait_for_function("!document.getElementById('pwaCheck142').disabled && document.getElementById('pwaStatus142').textContent.startsWith('Готово')")
 p.keyboard.press('Escape')
 p.wait_for_selector('#popup',state='hidden')
 p.wait_for_function("document.activeElement.matches('[data-pwa142]')")
 assert not p.evaluate('keys().length')
 say('Вход с клавиатуры, проверка, Escape и возврат фокуса. Журнал пуст.')
 # Обе темы, 4 размера и каждое пояснение в диалоге.
 for width,height in [(320,568),(390,844),(768,1024),(1440,960)]:
  p.set_viewport_size(dict(width=width,height=height))
  for skin in ['light','dark']:
   p.evaluate('s=>{theme(s);window.scrollTo(0,0)}',skin)
   p.evaluate('document.fonts.ready')
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
   assert p.evaluate("Array.from(document.querySelectorAll('.openBook .toc>i'),i=>{let r=new Range();r.selectNodeContents(i);return r.getClientRects().length}).join('')")== '1111111'
   p.wait_for_timeout(100)
   if (width,skin) in [(1440,'light'),(390,'dark'),(320,'light')]:p.screenshot(path=dest/f'cover-{width}-{skin}.png')
   p.locator('.entry142 button').click()
   p.wait_for_function("document.querySelector('.mark142 img').naturalWidth>0")
   assert p.locator('.panel142 details').count()==3
   assert p.evaluate("document.querySelector('#popup').scrollWidth<=document.querySelector('#popup').clientWidth+1")
   if (width,skin) in [(1440,'light'),(390,'dark'),(320,'light')]:p.screenshot(path=dest/f'panel-{width}-{skin}.png')
   p.evaluate("document.querySelectorAll('.panel142 details').forEach(x=>x.open=true)")
   assert p.evaluate("['#popup','#inside','.panel142',...[]].every(q=>{const e=document.querySelector(q);return e.scrollWidth<=e.clientWidth+1})")
   p.click('#close')
   say(width,skin,'· номера, обложка, три инструкции, границы диалога и тема',p.evaluate("document.querySelector('meta[name=theme-color]').content"))
   assert not errors,errors
 p.click('[data-nav=guide]');p.click('#inside [data-pwa142]')
 p.click('#pwaHistory142')
 assert p.evaluate("current==='diary'&&document.activeElement.id==='backupTitle'")
 say('Помощь → панель → копия и перенос. Фокус установлен.')
 c.set_offline(True)
 r=p.goto(srv.url+'?test=1#p41')
 assert r.from_service_worker and p.evaluate("current==='p41'&&preview")
 p.goto(srv.url+'index.html');p.wait_for_selector('.cover')
 p.wait_for_function("document.querySelector('.brief142').textContent==='Готово без сети'")
 p.click('.entry142 button');p.click('#pwaCheck142')
 p.wait_for_function("!document.getElementById('pwaCheck142').disabled")
 assert p.inner_text('#pwaStatus142').startswith('Готово')
 p.click('#close')
 p.click('.homeSound [data-play]');p.wait_for_function('pl?.ended===true')
 say('Офлайн из SW. Глубокая ссылка, index.html, проверка файлов и реальное воспроизведение приветствия.')
 assert not errors,errors
 c.close()
 for ua,target in [('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17 Mobile Safari/604.1','iPhone'),('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/139.0.0.0 Mobile Safari/537.36','Android')]:
  ctx=b.new_context(user_agent=ua,has_touch=True,is_mobile=True,viewport={'width':390,'height':844},color_scheme='dark')
  v=ctx.new_page();v.goto(srv.url)
  v.locator('.entry142 button').tap()
  v.wait_for_function("document.getElementById('pwaStatus142').textContent.startsWith('Готово')",timeout=60000)
  assert target in v.inner_text('.panel142 details[open] summary')
  v.screenshot(path=dest/('install-'+target+'.png'))
  say('Эмуляция User-Agent',target,'· подсказка доступна касанием.')
  ctx.close()
 # Отдельная ветка файла и проверки добровольного браузерного приглашения.
 p=b.new_page(offline=True);p.goto((site/'index.html').as_uri())
 p.click('.entry142 button')
 assert 'Открыт локальный комплект' in p.inner_text('#pwaStatus142') and not p.locator('#pwaCheck142').count()
 p.close()
 say('file:// без регистрации и ложного подтверждения готовности.')
 p=b.new_page()
 p.goto(srv.url);p.wait_for_function("document.querySelector('.brief142').textContent==='Готово без сети'",timeout=60000)
 p.evaluate("""()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>window.promptCount=(window.promptCount||0)+1;e.userChoice=Promise.resolve({outcome:'dismissed'});window.dispatchEvent(e)}""")
 p.click('.entry142 button');p.click('#pwaInstall142')
 assert p.evaluate('window.promptCount===1') and p.is_hidden('#pwaInstall142') and 'отменили' in p.inner_text('#pwaInstallMsg142')
 assert p.evaluate('keys()')==[]
 say('Синтетическое приглашение и отказ. Обработано один раз. Это тест интерфейса, не установка ОС.')
 b.close()
