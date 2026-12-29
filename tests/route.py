# После действий с записью ждём окончания транзакции. Условия проверок 1.4 сохранены.
def settled(page):
 page.evaluate("async()=>{if(typeof flushHistory==='function')await flushHistory()}")
"""Полный путь с новой историей. Реальные действия Chromium и офлайн-воспроизведение."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os,sys,json
from datetime import datetime,timedelta,timezone
from local_site import serve
root=Path(sys.argv[1]).resolve()

expect.set_options(timeout=30000)
typed={402:'245',403:'211',404:'441',201:'mi',202:'Uo',204:'nu',205:'nu mu',206:'mu mo',207:'no nu',208:'mu nu no mo',210:'o',212:'ll',213:'три',214:'o',216:'1',217:'Mia',218:'Mama',220:'два',221:'e',223:'Mitte',225:'ie',226:'nt',227:'Miete',228:'Mitte',229:'Miete Mitte',230:'Miete',232:'Mitte',234:'mo nu',235:'no mo',236:'Mama',237:'ll',238:'Miete Mitte',239:'Die Mitte',240:'1',241:'2'}
stim={'M2':'M','ma3':'ma','ma4':'ma','am2':'am','ma6':'ma','ma5':'ma','na2':'na','nana2':'na · na','mana3':'ma · na','mama2':'ma · ma','nama4':'na · ma','N2':'N','an2':'an','ni2':'ni','mi2':'mi','nina':'ni · na','mini2':'mi · ni','mima':'mi · ma','nimi2':'ni · mi','M3':'M','mana2':'ma · na','nimi3':'ni · mi'}
traces={206:'testMuMo',207:'testNoNu',216:'testHalloB',217:'testHalloMia',227:'testMiete',228:'testMitte',229:'testMitteMiete',232:'6scene',234:'testMoNu',236:'testHalloMama',238:'testMieteMitte',240:'thirdHallo',241:'testHalloQ'}
errors=[]
def network(c,p):
 session=c.new_cdp_session(p)
 session.send('Network.enable')
 session.send('Network.emulateNetworkConditions',dict(offline=True,latency=0,downloadThroughput=0,uploadThroughput=0,connectionType='none'))
 p.wait_for_function('!navigator.onLine')
 return session
def load(p):
 p.set_default_timeout(30000);p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('request',lambda r:errors.append(r.url[:120]) if r.url.startswith(('http:','https:')) and not r.url.startswith(server.url) else None)
 p.goto(server.url);p.wait_for_selector('.cover .primary')
 p.wait_for_function("document.querySelector('.brief142')?.textContent==='Готово без сети'",timeout=60000)
 server.unplugged=True
def answer(p,box):
 k=box.get_attribute('data-test');i=int(k[1:]);s=p.evaluate('k=>{const t=tasks[k];return {count:t.units?.length||1,model:!!t.model,hear:hasSound(t),write:t.kind==="write",opts:t.opts||[]}}',k)
 for n in range(s['count']):
  assert not box.locator('.result').count(),k
  track=''
  if s['hear']:
   assert not box.locator('[data-input],[data-answer],[data-help],[data-spoke]').count(),k
   listen=box.locator('.listen').first
   listen.click();track=p.evaluate('pl.tracks[0]')
   if i in traces:assert track==traces[i],(k,track)
   expect(box.locator('[data-input]')).to_be_visible()
   assert p.inner_text('#now')=='Задание на слух'
   assert p.evaluate('pl.ended&&pl.audio.currentTime>=pl.audio.duration-0.03'),k
   p.click('#hide')
  if s['model']:
   assert not box.locator('.result,[data-rate]').count()
   box.locator('[data-input]').fill('Проба без автоматической оценки')
   box.locator('[data-spoke]').click()
   settled(p);assert not box.locator('.yes').count()
   box.locator('[data-rate="1"]').click()
  else:
   if s['write']:
    box.locator('[data-input]').fill(typed[i])
   else:
    idx=s['opts'].index(stim[track]) if track else 0
    box.locator('[data-answer="'+str(idx)+'"]').click()
   box.locator('[data-check]').click()
   settled(p);assert box.locator('.yes').count(),(k,box.inner_text())
  assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1'),k
  settled(p)
  if n+1<s['count']:box.locator('[data-more]').click();settled(p)
 return s['count']
def check_export(p):
 settled(p)
 assert not p.evaluate("Object.entries(loadHistory()).filter(([k,v])=>!valid(k,v))"),p.evaluate("Object.entries(loadHistory()).filter(([k,v])=>!valid(k,v))")
 with p.expect_download() as d:p.click('#export')
 data=d.value.path().read_bytes()
 assert p.evaluate("x=>JSON.stringify(readCopy(JSON.parse(x)).rows)===JSON.stringify(loadHistory())",data.decode())
 return len(json.loads(data)['data'])
if __name__=='__main__':
 with serve(root) as server,sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
  width=int(sys.argv[2]) if len(sys.argv)>2 else 390
  c=b.new_context(offline=False,viewport={'width':width,'height':844},color_scheme='dark' if width<600 else 'light')
  p=c.new_page();load(p);v=p.evaluate
  c.set_offline(True);session=network(c,p);assert p.reload().from_service_worker;p.wait_for_selector('.cover .primary')
  session.send('Network.emulateNetworkConditions',dict(offline=True,latency=0,downloadThroughput=0,uploadThroughput=0,connectionType='none'))
  p.wait_for_function('!navigator.onLine')
  assert not v('navigator.onLine')
  print(b.version,width,'офлайн после reload, тема',v("document.documentElement.dataset.theme"))
  assert not v('keys().length')
  p.locator('.cover .primary').press('Enter')
  ids=v('pages.map(p=>p.id)');counts=[0]*7;parts=0
  for page in ids:
   l=int(page[1])
   settled(p);assert v('current')==page and not v('preview'),(page,v('current'))
   assert v('document.activeElement.tagName')=='H1'
   assert p.locator('.bars [aria-current]').count()==1
   if page[2]=='0' and l:assert p.locator('.aim14').count()
   if p.locator('.seq').count():
    q=p.locator('.seq');key=q.get_attribute('data-seq')
    for symbol in {'join':['m','a'],'swap':['na','ma'],'switch':['ma','mi','ni','na']}[key]:q.locator('[data-pick="'+symbol+'"]').click()
    settled(p);assert q.locator('.yes').count()
   for step in p.locator('main .test').all():
    parts+=answer(p,step)
    counts[l]+=1
   p.click('[data-read]')
   if p.locator('[data-done]').count():
    p.fill('#reflection','Проверка записи '+str(l));p.click('[data-done]')
   p.locator('.btm .primary').click();settled(p)
   if page==ids[-1] or v('current')[1]!=page[1]:print(page,'пройдено заданий раздела',counts[l],flush=True)
  settled(p);assert v('current')=='diary'
  assert v('books.map((b,l)=>readCount(l))')==[8,6,7,7,6,6,7]
  print('Прочитано',len(ids),'страниц,',sum(counts),'заданий,',parts,'проб с учётом отдельных стимулов. Записей в копии',check_export(p))
  p.clock.set_fixed_time(datetime.now(timezone.utc)+timedelta(days=1))
  assert v('due()')==list(range(1,7))
  for l in range(1,7):
   p.locator('header [data-nav=diary]').click()
   p.locator('[data-nav=r'+str(l)+']').first.click()
   settled(p);assert v('current')=='r'+str(l)
   assert p.locator('main .test').count()==2
   for step in p.locator('main .test').all():answer(p,step)
   p.locator('[data-repeatday]').click();settled(p);assert l not in v('due()')
   print('Повторение',l,p.inner_text('#reviewMsg'),flush=True)
  assert not v('due()')
  p.locator('header [data-nav=diary]').click()
  print('Записей в проверенной копии после повторений',check_export(p))
  assert not errors,errors
  print('Ошибок страницы и внешних сетевых запросов нет.')
  b.close()

