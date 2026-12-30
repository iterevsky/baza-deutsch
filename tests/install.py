"""БАЗА. DEUTSCH · браузерная проверка 1.4.3 в одноразовом локальном профиле Chromium.
python install.py ПАПКА_САЙТА
python install.py ПАПКА_САЙТА --require-install
Задайте CHROMIUM путём к исполняемому файлу Chromium или установите Playwright Chromium.
Второй режим требует установки PWA и холодного запуска из браузера. В headless shell
без команд PWA первый режим лишь проверяет манифест и SW, факт установки остаётся открытым.
Используйте отдельную тестовую учётную запись или VM (Linux, Windows, macOS), Python 3.10+,
Playwright и полный Chromium с поддержкой CDP PWA. Сценарий выполняет настоящую установку,
а затем удаляет тестовое приложение. Возможны системные ярлыки и записи ОС.
На мобильных устройствах нужен ручной сценарий.
"""
import argparse, hashlib, http.server, json, mimetypes, os, sys, tempfile, threading, time
from pathlib import Path
from urllib.parse import unquote, urlsplit, urljoin
from playwright.sync_api import sync_playwright,Error
BASE='/baza-deutsch/'
def say(*args):print(*args,flush=True)
def sha(s):return hashlib.sha256(s).hexdigest()
def start(root):
 data={f.relative_to(root).as_posix():f.read_bytes() for f in root.rglob('*') if f.is_file() and not f.is_symlink()}
 class Handler(http.server.BaseHTTPRequestHandler):
  def log_message(self,*args):pass
  def do_GET(self):
   path=unquote(urlsplit(self.path).path)
   key=path[len(BASE):] or 'index.html'
   if not path.startswith(BASE) or key not in data:return self.send_error(404)
   mime={'sw.js':'application/javascript','manifest.webmanifest':'application/manifest+json'}.get(key,mimetypes.guess_type(key)[0])
   self.send_response(200)
   self.send_header('Content-Type',mime or 'application/octet-stream')
   self.send_header('Content-Length',str(len(data[key])))
   self.send_header('Cache-Control','no-store')
   self.end_headers();self.wfile.write(data[key])
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 return srv,'http://127.0.0.1:%d%s'%(srv.server_port,BASE),data

def isolated(pw,home):
 x=home/'.local/share'
 for d in [x/'applications',x/'icons',home/'.cache',home/'.config',home/'Desktop']:d.mkdir(exist_ok=True,parents=True)
 env={'HOME':str(home),'PWD':str(home),'XDG_DATA_HOME':str(x),'XDG_CONFIG_HOME':str(home/'.config'),
      'XDG_CACHE_HOME':str(home/'.cache'),'PATH':os.environ['PATH'],'LANG':'C.UTF-8'}
 for name in ['SystemRoot','SYSTEMROOT','WINDIR','SystemDrive','COMSPEC','PATHEXT','ProgramFiles','ProgramFiles(x86)','CommonProgramFiles','ProgramData','TMPDIR','TMP','TEMP']:
  if name in os.environ:env[name]=os.environ[name]
 if os.name=='nt':
  local,roaming=home/'AppData/Local',home/'AppData/Roaming'
  for d in (local,roaming):d.mkdir(parents=True,exist_ok=True)
  env.update(USERPROFILE=str(home),LOCALAPPDATA=str(local),APPDATA=str(roaming))
 # Используется новый профиль. Не открываем пользовательский Chrome.
 opts={'executable_path':os.environ['CHROMIUM']} if os.getenv('CHROMIUM') else {'channel':'chromium'}
 c=pw.chromium.launch_persistent_context(str(home/'profile'),**opts,env=env,headless=True,
   locale='ru-RU',args=['--disable-background-networking','--no-first-run','--disable-sync','--no-default-browser-check'])
 c.set_default_timeout(45000)
 return c

def validate(c,page,url,data):
 cd=c.new_cdp_session(page)
 browser=c.browser.new_browser_cdp_session()
 say('Версия',browser.send('Browser.getVersion')['product'],'·',sys.platform,'· новый профиль')
 say('index.html',sha(data['index.html']),'\nmanifest.webmanifest',sha(data['manifest.webmanifest']),'\nsw.js',sha(data['sw.js']))
 r=page.goto(url)
 assert r is not None and r.ok and page.url==url
 assert page.evaluate('isSecureContext && pages.length===47 && Object.keys(tasks).length===87 && Object.keys(mp3).length===256')
 page.wait_for_function('navigator.serviceWorker.controller?.state==="activated"')
 reg=page.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return [r.scope,r.active.scriptURL]}")
 assert reg==[url,url+'sw.js'],reg
 result=page.evaluate("""()=>new Promise((resolve,reject)=>{
  const pair=new MessageChannel()
  const timer=setTimeout(()=>reject(Error('Проверка кэша не завершена')),60000)
  pair.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data)}
  navigator.serviceWorker.controller.postMessage({type:'CHECK'},[pair.port2])
 })""")
 assert result['ok'],result
 say('Действующий SW',reg,'· проверка кэша',result)
 manifest=cd.send('Page.getAppManifest')
 assert not manifest['errors'],manifest['errors']
 assert manifest['url']==url+'manifest.webmanifest' and manifest['data'].encode('utf-8')==data['manifest.webmanifest']
 raw=json.loads(manifest['data']);m=manifest['manifest']
 assert raw['id']==BASE and raw['scope']==raw['start_url']=='./' and raw['display']=='standalone'
 assert m['id']==m['scope']==m['startUrl']==url and m['display']=='kStandalone',m
 assert m['name']==raw['name'] and 'DEUTSCH' in m['name'].upper() and raw['short_name'].strip()
 assert {'background_color','theme_color','description','lang','icons'}<=raw.keys()
 assert set(a['url'] for a in m['icons'])==set(urljoin(url,icon['src']) for icon in raw['icons'])
 assert {('192x192','any'),('512x512','any'),('512x512','maskable')} <= {(a['sizes'],a['purpose']) for a in raw['icons']}
 say('Манифест разобран Chromium без ошибок.',json.dumps(m,ensure_ascii=False))
 icons=page.evaluate("""async items=>Promise.all(items.map(async i=>{
  const x=new Image();x.src=i.src;await x.decode()
  return [i.src,i.purpose,x.naturalWidth,x.naturalHeight]
 }))""",raw['icons'])
 for icon,(_,purpose,w,h) in zip(raw['icons'],icons):
  assert f'{w}x{h}'==icon['sizes'] and purpose==icon['purpose'] and w==h
 say('PNG декодированы в браузере',icons)
 errors=cd.send('Page.getInstallabilityErrors')['installabilityErrors']
 say('Page.getInstallabilityErrors',errors,'· пустой список не доказывает установку.')
 assert not errors,errors
 say('PASS · индекс, состав, область, манифест и кэш')
 return cd

def use_book(p):
 p.evaluate("async()=>{await go('p40');await flushHistory()}")
 box=p.locator('[data-test=e201]')
 box.locator('[data-input]').fill('mi')
 box.locator('[data-check]').click()
 box.locator('.result.yes').wait_for()
 p.evaluate('flushHistory()')
 s=p.evaluate("({step:get('step.e201'),events:logItems().filter(e=>e.key==='e201')})")
 assert s['step']['done'] and s['step']['text']=='mi' and len(s['events'])==1
 return s

def run(args):
 srv,url,data=start(args.site.resolve())
 c=None
 with tempfile.TemporaryDirectory(prefix='baza-desktop-') as folder,sync_playwright() as pw:
  home=Path(folder)
  try:
   c=isolated(pw,home)
   page=c.pages[0] if c.pages else c.new_page()
   session=validate(c,page,url,data)
   identity={'manifestId':url}
   # Команда установки направляется именно открытой странице.
   # Поддержка CDP PWA зависит от сборки браузера.
   try:session.send('PWA.getOsAppState',identity)
   except Error as err:
    if "wasn't found" in str(err):
     say('Нет команды PWA.getOsAppState в этом браузере.')
    elif 'Unknown web-app manifest id' not in str(err):raise
   else:raise AssertionError('Профиль должен быть новым')
   saved=use_book(page)
   page.evaluate("async()=>{await go('home');await flushHistory()}")
   try:session.send('PWA.install',identity)
   except Error as err:
    if "wasn't found" not in str(err):raise
    say('НЕ ПРОВЕРЕНО ·',str(err))
    say('Ярлык, вызов установщика ОС и холодный запуск из установленного приложения не подтверждены.')
    if args.require_install:raise SystemExit(2)
    return
   say('PWA.install выполнен. Браузер видит приложение',session.send('PWA.getOsAppState',identity))
   c.close();c=None
   srv.shutdown();srv.server_close();srv=None
   c=isolated(pw,home)
   page=c.pages[0] if c.pages else c.new_page()
   c.set_offline(True)
   session=c.new_cdp_session(page)
   try:
    say('После перезапуска',session.send('PWA.getOsAppState',identity))
    target=session.send('PWA.launch',identity)['targetId']
    deadline=time.monotonic()+35
    app=None
    while time.monotonic()<deadline:
     for candidate in c.pages:
      if candidate.is_closed():continue
      probe=c.new_cdp_session(candidate)
      try:found=probe.send('Target.getTargetInfo')['targetInfo']['targetId']==target
      finally:probe.detach()
      if found:app=candidate;break
     if app:break
     page.wait_for_timeout(100)
    assert app,'Не получено окно PWA.launch'
    app.wait_for_url(url,wait_until='load')
    assert app.evaluate("matchMedia('(display-mode: standalone)').matches && !navigator.onLine && !!navigator.serviceWorker.controller")
    assert app.evaluate("({step:get('step.e201'),events:logItems().filter(e=>e.key==='e201')})")==saved
    app.locator('.homeSound .listen').first.click()
    app.wait_for_function('pl?.ended===true')
    say('PASS · установка и запуск отдельного окна после завершения Chromium при остановленном сервере, первая попытка и офлайн-аудио.')
   finally:
    session.send('PWA.uninstall',identity)
  finally:
   if c:c.close()
   if srv:srv.shutdown();srv.server_close()
if __name__=='__main__':
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('site',type=Path)
 parser.add_argument('--require-install',action='store_true',help='При отсутствии команды PWA.install вернуть код 2')
 run(parser.parse_args())
