"""Офлайн-проверка автономной книги «БАЗА. Немецкий» 1.4.2.

Запуск из каталога проекта
    python layout.py site --report результат.json

Нужны Python 3, пакет playwright и Chromium (по умолчанию из Playwright).
Путь к отдельному исполняемому файлу можно задать переменной CHROMIUM.
Тест использует временный профиль. Книгу и данные пользователя не изменяет.
"""
import argparse,json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

# Состояния проверяются и при обычном чтении, и с открытыми пояснениями.
# Раскрываем также скрытые карточки справочника для проверки редких букв.
LAYOUT=r"""async ({route,skin,width})=>{
 const root=document.documentElement,sel=q=>Array.from(document.querySelectorAll(q))
 const entry={route,skin,width,missing:[],errors:[],refs:[]}
 try{
  theme(skin)
  await go(route,false,false)
  if(current!==route||preview)throw Error('Неверный экран '+current)
  const h=document.querySelector('main h1')
  entry.title=h?.textContent?.trim()
  if(!entry.title||entry.title==='undefined'||!h.offsetWidth)entry.errors.push('Нет видимого заголовка')
  if(document.querySelector('main')?.innerText?.match(/\b(undefined|NaN|\[object Object\])\b/))entry.errors.push('Незаполненное поле')
  if(root.dataset.theme!==skin||innerWidth!==width)entry.errors.push('Неверная тема или ширина')
  if(route==='abc'){
   const cards=sel('[data-abc-card]')
   if(cards.length!==30)entry.errors.push('Карточек алфавита '+cards.length)
   for(const c of cards){
    if(!c.querySelector('[data-play]'))entry.errors.push('Нет звука у карточки '+c.dataset.abcCard)
   }
  }
  const w=()=>Math.max(root.scrollWidth,document.body.scrollWidth)
  function check(label){
    const overflow=w()-root.clientWidth
    entry[label]=overflow
    if(overflow>1){
     const suspects=sel('main *,header *').filter(e=>e.offsetWidth&&e.getBoundingClientRect().right>root.clientWidth+1)
     entry.errors.push('Выход за экран при '+label+' на '+overflow+' px. '+suspects.slice(0,4).map(e=>e.tagName+'.'+e.className+' '+e.textContent.trim().slice(0,40)).join(' | '))
    }
  }
  // Сначала инициируем вычисление шрифтов и дожидаемся новой гарнитуры.
  void root.offsetWidth
  await document.fonts.ready
  check('обычном виде')
  const details=sel('main details')
  entry.folds=details.length
  for(const d of details)d.open=true
  if(route==='abc')for(const el of sel('[data-abc-card],.abcIPA'))el.hidden=false
  for(const im of sel('main img')){
   im.loading='eager'
   try{if(!im.complete)await im.decode();if(!im.naturalWidth)throw Error('нет изобр.')}catch{entry.errors.push('Не прочитана иллюстрация '+im.alt)}
  }
  void root.offsetWidth
  await document.fonts.ready
  check('открытых пояснениях')
  if(details.some(d=>!d.open))entry.errors.push('Часть пояснений не открылась')
  const refs=new Set()
  for(const button of sel('main [data-play]')){
   const id=button.dataset.play
   if(!audioMap[id]){entry.errors.push('Нет записи кнопки '+id);continue}
   const tracks=[audioMap[id].track].flat(Infinity)
   if(!tracks.length)entry.errors.push('Пустая очередь у '+id)
   for(const t of tracks){
    refs.add(t)
    if(!Object.hasOwn(info,t)||!mp3[t])entry.missing.push(String(t))
   }
  }
  entry.refs=[...refs]
 }catch(e){entry.errors.push(String(e)+' '+String(e.stack||'').slice(0,220))}
 return entry
}"""

# На этой стадии специально используются реальные встроенные MP3.
# Считаются все результаты decodeAudioData, а не только наличие байтов.
SOUND=r"""async()=>{
 const keys=Object.keys(mp3),registry=Object.keys(info),refs=new Set(),bad=[]
 function take(k){for(const s of [k].flat(Infinity)){if(typeof s==='string')refs.add(s);else bad.push('Пустой ключ '+String(s))}}
 // Перебираем и те динамические кнопки, которые выдаются после перехода к следующему слогу.
 await go('drill')
 for(const [n] of families13.entries()){
  new13(n)
  for(let i=0;i<trial13.rows.length;i++){
   trial13.n=i;show13()
   take(audioMap[document.querySelector('#lab13 [data-play]').dataset.play].track)
  }
 }
 for(const a of Object.values(audioMap))take(a.track)
 for(const t of Object.values(tasks)){
  if(t.model&&!t.kind)take(t.model)
  if(t.sound)take(t.sound)
  if(t.sample)take(t.sample)
  if(t.units)for(const u of t.units)take(u.t)
 }
 for(const x of [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ','AE','OE','UE','SS']){
  take('abc_'+x);take('word_'+x)
 }
 const wanted=[...new Set([...registry,...keys,...refs])]
 const missing=wanted.filter(k=>!Object.hasOwn(info,k)||!mp3[k])
 const ac=new OfflineAudioContext(1,1,24000)
 let decoded=0,duration=0,cursor=0
 async function run(){
  while(cursor<keys.length){
   const k=keys[cursor++]
   try{
    const data=new Uint8Array(await (await fetch(mp3[k])).arrayBuffer())
    const clip=await ac.decodeAudioData(data.buffer)
    if(!Number.isFinite(clip.duration)||clip.duration<=0||!clip.numberOfChannels||!clip.length)throw Error('Нулевая длительность')
    duration+=clip.duration
    decoded++
   }catch(e){bad.push(k+' '+String(e).slice(0,176))}
  }
 }
 await Promise.all([run(),run(),run()])
 return {embedded:keys.length,registry:registry.length,decoded,seconds:+duration.toFixed(3),missing,bad,referenced:refs.size,
         unused:keys.filter(k=>!refs.has(k))}
}"""
def main():
 ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument('book',type=Path,nargs='?',default=Path('site'))
 ap.add_argument('--report',type=Path)
 ap.add_argument('--expected',type=int,default=256)
 a=ap.parse_args()
 if not (a.book/'index.html').is_file():ap.error('Не найден HTML '+str(a.book))
 if a.report and a.report.resolve()==a.book.resolve():ap.error('Укажите отдельное имя для отчёта')
 result={'book':a.book.name,'network':[],'errors':[],'states':[]}
 widths=[320,390,768,1440]; height=[568,844,1024,900]
 route=['boot']
 def trouble(error):
  result['errors'].append(route[0]+' · '+str(error)[:280])
 def request(req):
  if req.url.startswith(('http:','https:')) and not req.url.startswith(server.url):result['network'].append(req.url[:130])
 from local_site import serve
 with serve(a.book) as server,sync_playwright() as pw:
  exe=os.getenv('CHROMIUM')
  b=pw.chromium.launch(executable_path=exe,args=['--no-sandbox'])
  result['chromium']=b.version
  ctx=b.new_context(offline=False,viewport={'width':320,'height':568},locale='ru-RU')
  p=ctx.new_page();p.set_default_timeout(12000)
  p.on('pageerror',trouble);p.on('request',request)
  p.on('console',lambda m:trouble(m.text) if m.type=='error' else None)
  try:
   p.goto(server.url,wait_until='load',timeout=45000)
   if p.evaluate("typeof go!=='function'||typeof mp3==='undefined'"):raise ValueError('Нет доступного движка книги')
   p.wait_for_function("document.querySelector('.brief142')?.textContent==='Готово без сети'",timeout=60000)
   server.unplugged=True
   ctx.set_offline(True)
   session=ctx.new_cdp_session(p)
   session.send('Network.enable')
   session.send('Network.emulateNetworkConditions',dict(offline=True,latency=0,downloadThroughput=0,uploadThroughput=0,connectionType='none'))
   p.wait_for_function('!navigator.onLine');assert p.reload().from_service_worker
   session.send('Network.emulateNetworkConditions',dict(offline=True,latency=0,downloadThroughput=0,uploadThroughput=0,connectionType='none'))
   p.wait_for_function('!navigator.onLine')
   result['offline']=not p.evaluate('navigator.onLine')
   if not result['offline']:trouble('Профиль не переведён в офлайн')
   chapters=p.evaluate('pages.map(x=>x.id)')
   expected=[f'p{l}{n}' for l,count in enumerate([8,6,7,7,6,6,7]) for n in range(count)]
   if chapters!=expected:trouble('Не совпадает структура 47 страниц '+repr(chapters))
   routes=['home']+chapters+['practice','abc','stories','drill','listen','diary','speech','refs']
   result['routes']=routes
   visible=set()
   result['composition']=p.evaluate('''books.map((b,l)=>({name:b.name,pages:group(l).length,minutes:group(l).reduce((s,x)=>s+x.min,0),tasks:taskList(l).length,sound:taskList(l).filter(hasSound).length,review:Object.values(recallMap).filter(i=>i===l).length}))''')
   for index,width in enumerate(widths):
    p.set_viewport_size({'width':width,'height':height[index]})
    for skin in ['light','dark']:
     p.emulate_media(color_scheme=skin)
     for screen in routes:
      route[0]=f'{width}/{skin}/{screen}'
      state=p.evaluate(LAYOUT,dict(route=screen,skin=skin,width=width))
      visible.update(state.pop('refs'))
      result['states'].append(state)
      if state['missing']:trouble('Отсутствуют записи '+repr(state['missing']))
      for message in state['errors']:trouble(message)
    print('Ширина',width,'· состояний',len(result['states']),'· замечаний',len(result['errors']),flush=True)
   result['visible_refs']=len(visible)
   route[0]='аудио'
   ares=p.evaluate(SOUND)
   result['audio']=ares
   if any(ares[k]!=a.expected for k in ('embedded','registry','decoded')):trouble('Ожидалось записей '+str(a.expected))
   if ares['missing'] or ares['bad'] or ares['unused']:trouble('Есть ошибки озвучки')
   print('Web Audio',json.dumps(ares,ensure_ascii=False),flush=True)
  except Exception as e:trouble(e)
  finally:b.close()
 if result['network']:trouble('Обращение к сети')
 result['ok']=not result['errors'] and len(result['states'])==448
 if a.report:a.report.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
 if not result['ok']:
  for m in result['errors'][:16]:print(m,file=sys.stderr)
  return 1
 print('Проверено 56 экранов × 4 ширины × 2 темы. Все записи декодированы. Внешних запросов не было, после установки сервер не отдавал файлы.')
 return 0
if __name__=='__main__':sys.exit(main())
