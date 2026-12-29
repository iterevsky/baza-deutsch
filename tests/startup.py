"""Первое кэширование с реальным обрывом тела ответа и с уменьшенной квотой Chromium.
Запускать рядом с restart.py. Команда python startup.py КАТАЛОГ_САЙТА
"""
from restart import (BASE,PREFIX,Fixture,TemporaryDirectory,sync_playwright,Path,sys,browser,goto,panel,status,
                     data,active,installed,cache_names,cached,verify,say,until,history)

def trial(fix,pw,tmp,mode):
 b=browser(pw,tmp)
 try:
  p=b.new_page()
  p.add_init_script("""window.receipts=[];navigator.serviceWorker?.addEventListener('message',e=>window.receipts.push(e.data))""")
  if mode=='quota':
   cdp=b.new_cdp_session(p)
   cdp.send('Storage.overrideQuotaForOrigin',{'origin':fix.origin,'quotaSize':2*1024*1024})
   limit=cdp.send('Storage.getUsageAndQuota',{'origin':fix.origin})
   assert limit['overrideActive'] and limit['quota']<sum(len(fix.blobs[k]) for k in fix.man)
  fix.mode=mode
  assert not goto(p,fix,fix.ver)
  panel(p)
  until(p,lambda:p.evaluate("window.receipts.some(e=>e.type==='FAILED')"))
  reason=p.evaluate("window.receipts.find(e=>e.type==='FAILED').reason")
  if mode=='quota':
   assert reason=='space',reason
   status(p,'хватает места')
   cdp.send('Storage.overrideQuotaForOrigin',{'origin':fix.origin});cdp.detach()
  else:
   assert reason=='network',reason
   assert ('index.html',200,'cut',fix.ver) in fix.reqs
   status(p,'подключение')
  until(p,lambda:installed(p)==[None,None,None])
  assert PREFIX+fix.ver not in cache_names(p)
  assert not p.evaluate('!!navigator.serviceWorker.controller')
  assert 'Готово без сети' not in p.inner_text('#pwaStatus142')
  say('Квота 2 МиБ.' if mode=='quota' else 'Первые 2048 байт файла и обрыв подключения.',p.inner_text('#pwaStatus142'))
  p.click('#close')
  journal=history(p)
  panel(p)
  fix.mode=None
  p.click('#pwaCheck142')
  active(p)
  status(p,'Готово без сети')
  verify(p,fix.ver);cached(p,fix.ver,fix.man)
  p.click('#close')
  assert data(p)==journal
  fix.stop()
  assert goto(p,fix,fix.ver)
  assert data(p)==journal
  say('Ручная проверка после устранения причины восстановила весь кэш. Сервер отключён, вход без сети успешен, совпали все',len(journal),'записей.')
 finally:b.close()

if __name__=='__main__':
 fix=Fixture(Path(sys.argv[1]).resolve())
 with sync_playwright() as pw:
  for mode in ['cut','quota']:
   with TemporaryDirectory(prefix='baza-first-') as tmp:
    fix.start()
    try:trial(fix,pw,tmp,mode)
    finally:fix.stop()
 say('PASS ·',fix.ver,'· индекс',fix.man['index.html'])
