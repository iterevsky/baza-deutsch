'use strict'
const $=x=>document.querySelector(x),$$=x=>Array.from(document.querySelectorAll(x)), main=$('#main'), popup=$('#popup')
const prefix='baza.de.1-4-1.',version14='baza.de.1-4.',version13='baza.de.1-3.',oldPrefix='baza.de.1-2.'
function problem(msg){if(typeof ram!=='undefined'&&ram!==null&&!msg.includes('Постоянная запись'))msg='Постоянная запись недоступна. Скачайте копию до закрытия. '+msg;$('#problem').hidden=!msg;$('#problem').textContent=msg}
const warn=()=>problem('Постоянная запись недоступна. Новые изменения останутся только в памяти этой вкладки. Перед закрытием скачайте копию в разделе «Мой прогресс».')
// Каждая вкладка захватывает одну и ту же очередь readwrite IndexedDB.
// Внутри onsuccess синхронно читаем последнее поколение и одним setItem
// публикуем весь результат действия. В IndexedDB нет копии данных ученика.
// Web Locks не нужны, в том числе если API отключён только в одной вкладке.
const anchor=prefix+'active',slot=id=>prefix+'data.'+id
let gen='initial',ram=null,cached={},lastRaw=null,refreshQueued=false
const copy=v=>typeof v==='object'&&v!==null?JSON.parse(JSON.stringify(v)):v
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const genOnDisk=()=>localStorage.getItem(anchor)||'initial'
const positionKey=(g,id)=>prefix+'position.'+g+'.'+id
let positions={}
function loadPositions(){
 const result={}
 for(const p of pages){
  const v=localStorage.getItem(positionKey(gen,p.id))
  if(v!==null)result['place.'+p.id]=JSON.parse(v)
 }
 positions=result
}
function queueRefresh(){
 if(refreshQueued)return
 refreshQueued=true
 queueMicrotask(()=>{
  refreshQueued=false
  try{if(genOnDisk()===gen)return;gen=genOnDisk();loadPositions()}catch{fallback();return}
  ram=null;lastRaw=null;cached={};loadHistory()
  refreshHistory('home')
  problem('История изменена в другой вкладке. Откройте нужный раздел заново.')
 })
}
const work=[]
let busy=false,exclusive=false,dbJob=null
function fallback(){
 if(ram===null)ram={...cached,...positions}
 warn()
}
function fromDisk(){
 if(genOnDisk()!==gen){queueRefresh();return false}
 const raw=localStorage.getItem(slot(gen))
 if(raw!==lastRaw){
  const next=JSON.parse(raw||'{}')
  if(!plain(next))throw Error('storage')
  cached=next;lastRaw=raw
 }
 return true
}
function loadHistory(){
 if(ram===null&&!exclusive)try{fromDisk()}catch{fallback()}
 const rows=ram===null?{...cached,...positions}:ram
 if(exclusive||refreshQueued||!work.length)return rows
 const pending=work.filter(w=>w.gen===gen&&w.delta)
 return pending.length?Object.assign({},rows,...pending.map(w=>w.delta)):rows
}
try{gen=genOnDisk();loadPositions();fromDisk()}catch{fallback()}
const get=(k,d=null)=>{const r=loadHistory();return Object.hasOwn(r,k)?copy(r[k]):d}
const keys=()=>Object.keys(loadHistory())
function coordinator(){
 if(!dbJob)dbJob=new Promise((resolve,reject)=>{
  const r=indexedDB.open(prefix+'writer',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('queue')
  r.onblocked=r.onerror=()=>reject(Error('storage'))
  r.onsuccess=()=>{
   const db=r.result
   db.onversionchange=()=>{db.close();dbJob=null}
   db.onclose=()=>{dbJob=null}
   resolve(db)
  }
 })
 return dbJob
}
// Только синхронный код. При ошибке открытия/отмене до выдачи очереди
// работаем в явно обозначенной памяти одной вкладки с возможностью экспорта.
function withWriter(){
 if(busy||!work.length)return
 busy=true
 const head=work[0]
 let executed=false
 function finish(){
  if(executed)return
  executed=true
  exclusive=true
  try{
   let active=true
   if(ram===null)try{active=fromDisk()}catch{fallback()}
   if(active&&head.gen===gen&&!refreshQueued)head.fn()
  }catch(e){
   problem('Операция не завершена. Проверьте журнал и скачайте копию.')
   queueMicrotask(()=>{throw e})
  }finally{
   exclusive=false
   work.shift();busy=false
   head.done()
   if(work.length)queueMicrotask(withWriter)
  }
 }
 function offline(){
  if(executed)return
  fallback();finish()
 }
 if(ram!==null){finish();return}
 coordinator().then(db=>{
  const tx=db.transaction('queue','readwrite')
  tx.onabort=offline
  const request=tx.objectStore('queue').get('writer')
  request.onsuccess=finish
  request.onerror=offline
 }).catch(offline)
}
function transact(fn,delta=null){
 if(exclusive){fn();return}
 const w={fn,gen,delta}
 w.wait=new Promise(ok=>w.done=ok)
 work.push(w);withWriter()
 return w.wait
}
async function flushHistory(){while(work.length)await work.at(-1).wait}
function updateHistory(add){
 if(refreshQueued)return
 const change=copy(add)
 if(!exclusive)return transact(()=>updateHistory(change),change)
 if(ram!==null){ram={...ram,...change};warn();return}
 const next={...cached,...change}
 try{
  if(genOnDisk()!==gen){queueRefresh();return}
  const raw=JSON.stringify(next)
  if(lastRaw!==raw)localStorage.setItem(slot(gen),raw)
  cached=next;lastRaw=raw
 }catch{ram={...next,...positions};warn()}
}
const set=(k,v)=>updateHistory({[k]:v})
// Сравниваем значения независимо от порядка посещения страниц.
const historyVersion=r=>JSON.stringify([gen,Object.keys(r).sort().map(k=>[k,r[k]])])
function replaceHistory(data,expected){
 if(!exclusive||ram!==null)throw Error('storage')
 loadPositions()
 if(historyVersion(loadHistory())!==expected||refreshQueued)throw Error('changed')
 const fresh=gid(),old=gen,raw=JSON.stringify(data)
 try{
  localStorage.setItem(slot(fresh),raw)
  if(localStorage.getItem(slot(fresh))!==raw)throw Error('storage')
  if(genOnDisk()!==old||localStorage.getItem(slot(old))!==lastRaw)throw Error('changed')
  localStorage.setItem(anchor,fresh)
 }catch(e){try{localStorage.removeItem(slot(fresh))}catch{}throw e}
 gen=fresh;lastRaw=raw;cached=data;positions={}
 for(const p of pages)try{localStorage.removeItem(positionKey(old,p.id))}catch{}
 try{localStorage.removeItem(slot(old))}catch{}
}
function refreshHistory(next){
 current='home';preview=false;tmp={};pageOrder={};noteUI=null;stop()
 theme(get('theme',matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))
 if(popup.open)popup.close()
 if(tour.open)tour.close()
 main.innerHTML=""
 go(next)
}
const day=()=>{let d=new Date;return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const disp=d=>new Date(d*86400000).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'long'})
const gid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
let current='home',preview=false,readingOrigin=null
const backPage=()=>find(readingOrigin)||bookmark()
const find=id=>pages.find(p=>p.id===id),group=l=>pages.filter(x=>x.l===l),bookmark=()=>find(get('mark'))||find(get('introMark'))||pages[0]
const btn=(a,txt,style='')=>`<button class="${style}" ${a}>${txt}</button>`
const nav=(id,txt,style='')=>btn('data-nav="'+id+'"',txt,style)
const jump=(id,txt,style='')=>btn('data-page="'+id+'"',txt,style)
const msg=t=>{$('#status').textContent=t}
function theme(v){document.documentElement.dataset.theme=v;$('#skin').textContent=v==='dark'?'☼':'☾';$('#skin').setAttribute('aria-label',v==='dark'?'Светлая тема':'Тёмная тема')}
theme(get('theme',matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))
$('#skin').onclick=()=>{let t=document.documentElement.dataset.theme==='light'?'dark':'light';theme(t);set('theme',t)}
function shuffled(a){
 a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
const logItems=()=>Object.entries(loadHistory()).filter(([k,v])=>k.startsWith('ev.')&&v).map(([,v])=>v).sort((a,b)=>a.time-b.time)
function eventRow(type,key,n,detail={}){
 return {['ev.'+gid()]:{type,key,n,time:Date.now(),page:current,...detail}}
}
let tmp={},pageOrder={}
function state(k){return preview?tmp[k]:get('step.'+k)}

function getOrd(t){
 let k='sort.'+t.key,ix=get(k)
 if(!ix){ix=pageOrder[k]??=shuffled(t.units.map((_,i)=>i))}
 return ix
}
function round(t,n){return t.units?t.units[getOrd(t)[n]]:null}
const hasSound=t=>!!(t.units||t.listenFirst||t.sound)
let pl=null,token=0,tick=0,pace=1,loop=false
function stop(close=true){
 token++;clearTimeout(tick)
 if(pl?.audio){pl.audio.onerror=null;pl.audio.onended=null;pl.audio.pause();pl.audio.removeAttribute('src');pl.audio.load()}
 pl=null;$$('.playing').forEach(x=>x.classList.remove('playing'));if(close)$('#deck').hidden=true
}
function togglePlay(on){$('#pause').textContent=on?'Ⅱ':'▶';$('#pause').setAttribute('aria-label',on?'Пауза':'Продолжить звучание')}
function clip(){
 const z=pl,lock=token
 const key=z.tracks[z.i],el=new Audio(mp3[key])
 z.audio=el; z.wait=false;z.ended=false
 el.preservesPitch=true;el.playbackRate=pace
 $('#elapsed').style.width='0%'
 $('#now').textContent=z.blind?'Задание на слух':(z.tracks.length>1?(z.i+1)+' / '+z.tracks.length+' · ':'')+info[key].label
 togglePlay(true)
 el.ontimeupdate=()=>{if(lock===token&&el.duration)$('#elapsed').style.width=(el.currentTime/el.duration*100)+'%'}
 el.onended=()=>{
  if(lock!==token)return
  if(z.blind&&!z.tainted&&!z.heardOnce){listened(z.blind,key);z.heardOnce=true}
  if(z.i+1===z.tracks.length&&!loop){z.ended=true;togglePlay(false);z.b.classList.remove('playing');$('#elapsed').style.width='100%';return}
  z.wait=true;$('#now').textContent='Ваша очередь…'
  tick=setTimeout(()=>{if(lock!==token)return;z.i=(z.i+1)%z.tracks.length;clip()},z.tracks.length===1?1050:Math.max(1700,info[key].seconds*1150))
 }
 const fail=()=>{if(lock===token){stop();problem('Не удалось воспроизвести пример. Нажмите его ещё раз или продолжите чтение. Слуховая попытка не засчитана.')}}
 el.onerror=fail
 el.play().catch(fail)
}
function play(b){
 const v=audioMap[b.dataset.play];stop(false)
 if(!v)return
 let tracks=Array.isArray(v.track)?v.track:[v.track]
 pl={b,tracks,i:0,blind:v.blind,tainted:document.hidden}
 $('#deck').hidden=false;b.classList.add('playing');clip()
 if(b.getBoundingClientRect().bottom>innerHeight-$('#deck').offsetHeight)b.scrollIntoView({block:'center'})
}
$('#pause').onclick=()=>{
 if(!pl)return
 let a=pl.audio
 if(pl.ended){play(pl.b);return}
 if(pl.wait){clearTimeout(tick);pl.wait=false;pl.next=true;togglePlay(false);return}
 if(pl.next){pl.i=(pl.i+1)%pl.tracks.length;pl.next=false;clip();return}
 if(a.paused){a.play().catch(()=>stop());togglePlay(true)}else{a.pause();togglePlay(false)}
}
$('#hide').onclick=()=>{
 const origin=pl?.b
 stop()
 focus(origin?.isConnected&&origin.getClientRects().length?origin:main.querySelector('h1'))
}
$('#restart').onclick=()=>{if(pl)play(pl.b)}
$('#cycle').onclick=()=>{loop=!loop;$('#cycle').setAttribute('aria-pressed',String(loop));if(loop&&pl?.ended)play(pl.b)}
$('#slow').onclick=()=>{pace=pace===1?.8:pace===.8?.65:1;$('#slow').textContent=String(pace).replace('.',',')+'×';if(pl?.audio)pl.audio.playbackRate=pace}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!tour.open)snap();if(pl?.blind)stop()}})
function focus(el){if(!el)return;el.focus({preventScroll:true});let r=el.getBoundingClientRect();if(r.top<Math.max(76,$('header')?.getBoundingClientRect().bottom||0)||r.bottom>innerHeight-116)el.scrollIntoView({block:'center'})}
function listened(blind,track){
 if(blind.startsWith('free.')){openFree(blind,track);return}
 if(blind==='drill.0'){labHeard(track);return}
 if(blind==='abc.0'){window.abcHeard?.(track);return}
 if(!exclusive){
  const source=pl
  return transact(()=>{if(source===pl)listened(blind,track)})
 }
 const [key,n]=blind.split('.'),t=tasks[key],st=state(key)||{n:0}
 if(!t||st.n!==+n||st.done||!pl||pl.blind!==blind||!pl.audio?.ended)return
 const unit=round(t,+n)
 if(track!==(unit?.t||t.sound||t.model))return
 const root=$('[data-test="'+key+'"]')
 if(!root||preview)return
 const heard='heard.'+key+'.'+n
 updateHistory({...(unit?{['sort.'+key]:getOrd(t)}:{}),[heard]:1,...eventRow('hear',key,+n,{track,pace})})
 revealInput(root)
 msg('Можно ответить.')
}

const seqSize=v=>v.goal.includes(' ')?v.goal.split(' ').length:v.goal.length
function seqKnown(id,a){
 return Object.hasOwn(shelves,id)&&Array.isArray(a)&&a.every(x=>shelves[id].keys.includes(x))
}
function seqValid(id,a){return seqKnown(id,a)&&a.length<=seqSize(shelves[id])}
function seqClue(id,arr){
 if(id==='join')return arr[0]==='m'?'Первое движение верное. Два m оставляют губы сомкнутыми. Нажмите «Назад» и выберите вторую букву, при которой рот откроется.':'Сейчас рот открывается сразу. Очистите сборку и начните со звука, для которого губы должны сомкнуться.'
 if(id==='swap')return arr[0]==='na'?'Первый слог верен. Нажмите «Назад» и выберите вторым слог, в начале которого встречаются губы.':'Начните с преграды у зубов. Очистите сборку, произнесите начало каждого слога и сравните положение языка.'
 const i=shelves[id].goal.split(' ').findIndex((v,i)=>arr[i]!==v)
 return ['Начните со слога ma.','Сохраните m первого слога и поменяйте только гласный.','Оставьте i второго слога и поменяйте только согласный.','Начало четвёртого слога то же, что у третьего. Верните гласный первого слога.'][i]+' Нажмите «Назад» столько раз, чтобы убрать слог №'+(i+1)+' и всё после него.'
}
function showSeq(root){
 const id=root.dataset.seq,v=shelves[id],key='seq'+id,arr=state(key)??[],size=seqSize(v)
 root.dataset.draft=JSON.stringify(arr)
 if(!seqValid(id,arr)){
  root.innerHTML='<p>Черновик этой сборки повреждён. Остальные задания сохранены.</p>'+btn('data-empty','Очистить только этот черновик','outline')
  return
 }
 let word=arr.join(v.goal.includes(' ')?' ':''),full=arr.length>=size
 root.innerHTML=`<div class="tag">Соберите по шагам</div><p>${v.desc}</p><output aria-live="polite" lang="de">${word||'…'}</output><div class="runs">${v.keys.map(k=>btn('data-pick="'+k+'" '+(full?'disabled':''),de(k),'outline')).join('')}${btn('data-undo '+(!arr.length?'disabled':''),'Назад')}${btn('data-empty','Очистить сборку')}</div>`+(full?(v.goal===word?`<div class="result yes" tabindex="-1"><b>Получилось.</b> Теперь произнесите в том же порядке.${sounds([id==='join'?word:arr,'Сверить на слух'])}</div>`:`<p tabindex="-1" class="result">${seqClue(id,arr)}</p>`):'')
}
function handleSeq(root,b){
 if(!exclusive&&!preview)return transact(()=>{if(root.isConnected&&b.isConnected)handleSeq(root,b)})
 let id=root.dataset.seq,key='seq'+id,arr=state(key)??[]
 if(root.dataset.draft!==JSON.stringify(arr)){
  showSeq(root);msg('Сборка обновилась в другой вкладке. Проверьте новый вариант.');return
 }
 if(b.hasAttribute('data-empty'))arr=[]
 else {
  if(!seqValid(id,arr))return
  if(b.dataset.pick){
   if(arr.length>=seqSize(shelves[id])||!shelves[id].keys.includes(b.dataset.pick))return
   arr=arr.concat(b.dataset.pick)
  }else if(b.hasAttribute('data-undo'))arr=arr.slice(0,-1)
  else return
 }
 const v=shelves[id],word=arr.join(v.goal.includes(' ')?' ':'')
 if(preview)tmp[key]=arr
 else updateHistory({['step.'+key]:arr,...(arr.length===seqSize(v)?eventRow('seq',id,0,{line:arr.join(' '),ok:v.goal===word}):{})})
 showSeq(root)
 focus(root.querySelector('.result')||Array.from(root.querySelectorAll('button')).find(x=>x.dataset.pick===b.dataset.pick&&!x.disabled)||root.querySelector('button'))
}
const allLinks=()=>`<div class="row bookLinks">${nav('abc','Алфавит','outline')}${nav('listen','Фонотека','outline')}${nav('stories','Рассказы')}${nav('speech','Речь на уроке')}${nav('refs','Источники')}</div>`
const tocLine=(l,pre=false)=>btn((pre?'data-look':'data-page')+'="p'+l+'0"',`<i>0${l}</i><div><strong>${esc(books[l].name)}</strong><small>${books[l].desc}</small></div>`,'toc')
function home(){
 const p=bookmark(),started=!!(get('mark')||get('introMark')),next=due()
 return `<div class="cover">
 <div class="offer"><div class="stamp">Книга первая · Начало A1 · 1.4.3</div>
 <h1 tabindex="-1">Немецкий язык<br> <em>с нуля</em></h1>
 <p>Сначала Вы услышите <span lang="de">Hallo!</span> и ответите на приветствие. Затем сравните, как называют букву <span lang="de">M</span> и как начинается слово <span lang="de">Mama</span>.</p>
 <p class="fine scope13">Введение и шесть занятий. Алфавит заранее знать не нужно. Цель всей программы — самостоятельная речь на уровне B2.</p>
 ${started?`<p class="where">${books[p.l].sub} · ${p.title}</p>`:''}
 <div class="row start14">${jump(p.id,(started?'Продолжить':'Начать самостоятельно')+' →','primary')}${btn('data-tour','Показать, как пользоваться','tourStart')}</div>
 <div class="under14">${started?jump(group(p.l)[0].id,'С начала темы','restartTheme'):'Начните с введения · 8 шагов'} <span>·</span> ${jump('p10','К занятию 1')}</div>
 ${next.length?nav('diary','Повторение на сегодня · '+next.length,'outline'):''}
 <div class="homeSound">${s('C03','Hallo!')}<small>«Привет!» Ответьте тем же словом.</small></div><div class="entry142"><button type="button" data-pwa142><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/></svg><span class="action142">Установка и доступ без сети</span></button><span role="status" class="brief142"></span></div></div>
 <figure><span data-art="art"></span><figcaption>Базыч и Базье открывают мастерскую</figcaption></figure></div>
 <div class="insideCover"><section class="openBook">
 <div><div class="tag">Что открыть сегодня</div>
 ${books.map((b,l)=>tocLine(l,true)).join('')}
 <p class="fine">Здесь можно заглянуть вперёд без переноса закладки. Чтобы приступить к заданиям, выберите «Учиться отсюда».</p>
 ${get('introMark')?nav('intro','Вернуться во введение · '+find(get('introMark')).title,'outline'):nav('intro','Введение с первого шага')}
 </div><div class="advice">
 <div class="tag">Как мы занимаемся</div><h2>Услышать, догадаться, проверить</h2>
 <p>Сначала звучит фраза. Рассмотрите, как она устроена. Включите второй пример, поменяйте один звук и послушайте, что изменилось. Если удобнее начать с правила, раскройте объяснение.</p>
 <p>Понадобятся браузер и звук. Выделите до часа в день с паузами и практикой вслух. Введение занимает около 35 минут, его можно разделить. Время рядом с заголовком — ориентир.</p>
 <p>На следующий день проверьте, что получится без образца. Пойти дальше можно и после перерыва.</p>
 <div class="row">${nav('guide','Как устроена книга','outline')}${nav('diary','Мой прогресс','outline')}</div>
 </div></section>
 <section class="skill13"><div class="tag">Путь всей книги</div><h2>Одна мастерская, четыре встречи</h2>
 <div class="steps13">${[['A1','Познакомиться','Назвать себя, переспросить имя и договориться о встрече.'],['A2','Изменить план','Объяснить, что поезд отменили, и предложить другое время.'],['B1','Рассказать','Передать историю мастерской и ответить на вопросы посетителей.'],['B2','Защитить решение','Сравнить две версии записи, учесть возражение и написать обоснование.']].map(([l,t,d])=>`<div><em>${l}</em><b>${t}</b><p>${d}</p></div>`).join('')}</div>
 ${aside('Как выглядит итоговая работа B2','<p>Для выставки есть две версии одной записи. В первой слышны шаги и скрип двери, во второй отчётливее звучит приветствие. На показ обеих версий времени нет. Сравните доводы организаторов, послушайте возражение и договоритесь, что услышат посетители. Коротко обоснуйте решение в письме. Во введении можно попробовать решить эту задачу по-русски.</p><p>Оцениваются точность передачи чужих мыслей, связность, понятность собственной речи, уместность тона и реакция на новый довод. Для итоговой беседы понадобится собеседник. Введение и шесть занятий этого выпуска можно пройти самостоятельно.</p>')}
 </section>
 <section class="soundShelf"><div class="tag">Можно послушать уже сейчас</div><h2>За окнами мастерской</h2>
 <p>В саду на скамейке кто-то устроился на красной книге. Послушайте рассказ. Уловите хотя бы одно слово, которое хочется повторить.</p>
 <div class="row">${s('scene2','Книга в саду')}${nav('stories','Читать и слушать →')}</div></section>
 ${allLinks()}<div class="colophon"><span>БАЗА. Немецкий · 1.4.3 · Синтетическая речь · Начало A1</span>${resetLink()}</div></div>`
}

function due(){return [1,2,3,4,5,6].filter(l=>get('due'+l,Infinity)<=day()&&get('done'+l)&&!get('reviewed'+l))}
function endLesson(l){
 const done=get('done'+l)
 return `<div class="resultBox"><div class="tag">Итог занятия</div>
 <p>${['','Вы различали имя буквы и звук, соединяли звуки и отвечали на приветствие.','Вы меняли одну преграду и учились слышать два слога по порядку.','Вы называли буквы, читали их вместе и восстанавливали ряды на слух.','Вы сравнивали положение губ и языка и переносили гласные на другое начало слога.','Вы нашли место ударения в приветствии, проверили выдох в начале и произнесли один [l] на месте ll.','Вы различали Miete и Mitte, проверяли роль ie и tt и повторяли слабый конечный гласный.'][l]}</p>
 <label>Какое наблюдение хотите забрать с собой?<textarea id="reflection" rows="3" maxlength="1600" placeholder="Необязательная заметка для себя">${esc(get('note'+l,''))}</textarea></label>
 <div class="fine" id="noteStatus">${ram===null?'Заметка сохраняется в этом браузере.':'Заметка доступна только до закрытия страницы.'}</div>
 <p id="complete">${done?afterText(l):btn('data-done="'+l+'"','Отметить занятие','primary')}</p>
 <div class="fine">Отметка означает, что Вы закончили на сегодня. Пропущенные задания остаются открытыми.</div></div>`
}
function afterText(l){return '✓ Занятие отмечено. '+(get('reviewed'+l)?'Повторение сохранено.':'Возвращение — '+disp(get('due'+l))+'.')+' '+nav('diary','Мой прогресс →')}
function renderPage(p){
 const {l,min,title,ix,body}=p,g=group(l),last=ix===g.length-1,i=pages.indexOf(p),before=pages[i-1],after=pages[i+1]
 return `<article><div class="chapterbar"><span class="tag">${books[l].sub}${l?' · '+(ix+1)+' из '+g.length:' · 00.'+(ix+1)}</span><small>≈ ${min} мин</small>${nav('toc','Оглавление')}</div>
 <div class="bars">${g.map((x,j)=>btn('data-page="'+x.id+'" title="'+esc(x.title)+'" aria-label="'+esc(x.title)+'"','',j===ix?'here':j<ix?'past':'')).join('')}</div>
 ${preview?`<div class="preview">Предпросмотр. Закладка и журнал не изменятся.<div class="row">${btn('data-adopt','Учиться отсюда','primary')}${nav('return','Вернуться')}</div></div>`:''}
 <h1 tabindex="-1">${title}</h1>${ix===0?introduce(l,body):body}
 ${!preview?`<div id="readStatus">${markRead(p)}</div>`:''}
 ${!preview&&l&&last?endLesson(l):''}
 <div class="btm">${before?jump(before.id,'← Назад'):nav('home','← Обложка')}
 ${after?jump(after.id,(preview?'Просмотреть · '+after.title:!l&&last?'Начать первое занятие':last?books[after.l].sub:after.title)+' →',preview?'outline':'primary'):nav('diary','К итогам →',preview?'outline':'primary')}
 ${preview?btn('data-adopt','Учиться отсюда','primary')+(last&&after?btn('data-direct data-page="'+after.id+'"','Начать занятие '+after.l,'outline'):'')+nav('return','К закладке'):''}
 ${!l&&!preview&&get('mark')?btn('data-direct data-page="'+get('mark')+'"','Вернуться к занятию','outline'):''}</div>
 <p class="fine">${l?books[l].name+' · ':''}Если звук недоступен, можно продолжить чтение и позже вернуться к слуховым заданиям.</p>
 ${allLinks()}</article>`
}

function guide(){return `<div class="row">${btn('data-tour','Показать, как пользоваться','primary')}${nav('abc','Алфавит','outline')}${nav('listen','Фонотека','outline')}</div>
<button type="button" class="help142" data-pwa142><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/></svg><span class="action142">Установка и доступ без сети</span></button><p><b>Учиться</b> открывает оглавление и поиск. Выберите раздел для просмотра, затем «Учиться отсюда». Внизу каждой страницы есть переход дальше.</p>
<p><b>Практика</b> ведёт прямо к заданию. Нажмите на вариант или введите ответ и выберите «Проверить». Образец появится после Вашей попытки. Устные ответы можно произнести без записи. Внешний ИИ доброволен. Книга ничего не отправляет.</p><p>Книга открывается без регистрации. Кнопка на обложке ведёт во введение и затем к букве M. Треугольник возле примера включает звук. Внизу можно поставить воспроизведение на паузу, начать заново, зациклить или замедлить без изменения высоты голоса.</p>
<p>В заданиях на слух кнопки ответа включаются после полного воспроизведения. Первая попытка и помощь отмечаются отдельно. В устных пробах сначала говорите сами, затем сравнивайте с образцом. Такой результат — самооценка. Книга не обращается к микрофону.</p>
<p>Закладка, ответы, очередь и заметки хранятся в браузере, в общем журнале с версиями 1.4.1 и 1.4.2 по тому же адресу сайта. Подходят копии 1.2, 1.3, 1.4, 1.4.1, 1.4.2 и 1.4.3. Прежде чем перемещать файл, сохраните копию из раздела «Мой прогресс». История не переносится между устройствами автоматически.</p>
<p>Если Вы получили ZIP, распакуйте всю папку и откройте index.html в браузере. Звук хранится в папке assets/audio рядом с другими материалами. При переходе с файла на сайт сначала скачайте копию в «Моём прогрессе», затем импортируйте её на сайте.</p>${jump('p00','Читать введение','primary')}`}
function showPopup(title,html){
 if(!popup.open)popup.showModal()
 $('#popTitle').textContent=title;$('#inside').innerHTML=html;popup.scrollTop=0
}
$('#close').onclick=()=>popup.close()
function library(){
 let sets=[
 ['1 · От буквы к слову','M m A a ma ma2 am m4 mama mamaQ','M ma am mama hello'],
 ['1 · Голос за дверью','hello helloQ helloM','hello helloM mamaQ'],
 ['2 · Две преграды','N N4 n na naLong an ma am nama mana nana naQ','ma na mana nama nana'],
 ['3 · Долгий гласный','I i mi ni MI NI NIplus mini nimi mami nani mia nia','MI mi NI ni mini nimi mia nia'],
 ['4 · Сравните гласные','mo mu no nu moMu nuNo','mo mu no nu'],
 ['5 · Интонация встречи','halloA halloMia halloMama','halloA halloMia halloMama'],
 ['6 · Одно различие меняет смысл','Miete Mitte bitte wieBitte Tinte nie','Miete Mitte Tinte nie'],
 ['По-немецки на уроке','begin deI listen slow reverse same letters together repeat again good bye','begin I listen mi ni repeat mini nimi again mini good bye']]
 return `<div class="row front13">${nav('abc','Буквы и слова','outline')}${nav('stories','Пять историй','outline')}${nav('drill','Тренировка на слух','outline')}</div>
 ${conversation13()}${reply13()}
 <h2>Звук, слог, фраза</h2><p>Послушайте любой пример или включите ряд подряд. Между записями оставлена пауза для Вашего голоса. Проверочные дубли остаются в заданиях.</p>
 ${sets.map(([a,b,c])=>`<h2>${a}</h2>${sounds(...b.split(' ').map(k=>({m4:['m4','[m] · второй фрагмент'],ma2:['ma2','ma · другой дубль'],N4:['N4','N · ещё раз'],naLong:['naLong','na · ещё раз'],helloQ:['helloQ','Hallo! · оклик']}[k]||k)))}${repeat(c,'Включить ряд с паузами')}`).join('')}
 <div class="row">${nav('speech','Разобрать реплики','primary')}${nav('refs','Справочные материалы')}</div>
 ${aside('Как сделаны записи','<p>Первые три занятия записаны одним синтетическим немецким голосом. У новых записей есть отдельный реестр в исходниках. Паузы, уровень громкости и границы фрагментов отредактированы. Одни и те же фрагменты могут входить в слова и ряды. Образцы [m], [n] и [a] выделены из сочетаний am, an и ma. Для различения согласных сравнивайте слоги целиком. В слове Xylophon начало [k] смонтировано из отдельного фрагмента того же голоса. Оклики звучат нарочито выразительно. В разговорнике можно сравнить их со спокойным приветствием. Записи не проходили внешнюю фонетическую экспертизу.</p>')}
 `
}
function results(l){
 let ts=Object.values(tasks).filter(t=>find(t.page)?.l===l),logs=logItems(),first={},ratings={},counts={ear:0,question:0,say:0}
 ts.forEach(t=>{counts[t.model?'say':hasSound(t)?'ear':'question']+=t.units?.length||1})
 for(let ev of logs){
  let t=tasks[ev.key];if(!t||!ts.includes(t))continue
  if(ev.type==='rate')ratings[ev.key]=ev.rating
  else if(['choice','spoken','help'].includes(ev.type))first[ev.key+'/'+ev.n]??=ev
 }
 const arr=Object.values(first),heard=arr.filter(ev=>hasSound(tasks[ev.key])&&ev.ok&&!ev.aided).length,rule=arr.filter(ev=>!hasSound(tasks[ev.key])&&ev.ok&&!ev.aided).length
 const missed=ts.find(t=>!first[t.key+'/'+((t.units?.length||1)-1)])
 return `<div class="resultBox"><h2>${l}. ${books[l].name}</h2>
 <p>${get('done'+l)?'Занятие отмечено · '+disp(get('done'+l)):'Занятие ещё не отмечено'}</p>
 <p class="fine">Прочитано по Вашим отметкам — ${readCount(l)} из ${group(l).length}.</p>
 <p>Верно с первой попытки без подсказок<br><b>Слух</b> · ${heard} из ${counts.ear}　 <b>Правило</b> · ${rule} из ${counts.question}</p>
 <p>Самостоятельных проб до образца · ${arr.filter(ev=>ev.type==='spoken'&&!ev.aided).length} из ${counts.say}. Самооценок · ${Object.keys(ratings).length}.</p>
 <p class="fine">С помощью до ответа · ${arr.filter(x=>x.type==='help'||x.aided).length}. Пока не пробовали · ${Object.values(counts).reduce((a,b)=>a+b)-arr.length}. Конструктор и повторения в этот счёт не входят.</p>
 ${get('note'+l)?'<p><b>Ваша заметка.</b> '+esc(get('note'+l))+'</p>':''}
 <div class="row">${missed?exerciseBtn(missed,'К незавершённому'):jump('p'+l+'0','С начала занятия','outline')}
 ${get('done'+l)?(get('due'+l)<=day()?nav('r'+l,get('reviewed'+l)?'Разобрать ещё раз':'Повторить сейчас','primary'):'<span class="fine">Повторение · '+disp(get('due'+l))+'</span>'):jump(group(l).at(-1).id,'Подвести итог')}</div>
 ${arr.length?aside('История первых попыток',arr.map(ev=>`<div class="log"><p>${esc(tasks[ev.key].title)}</p><small>${ev.type==='help'?'Разбор':ev.type==='spoken'?'Самопроверка':ev.aided?'С помощью':ev.ok?'Верно':'Стоит повторить'} · ${new Date(ev.time).toLocaleDateString('ru-RU')}</small>${jump(tasks[ev.key].page,'Перейти')}</div>`).join('')):''}</div>`
}
function reviewPassed(l,r=loadHistory()){
 const ids=Object.keys(recallMap).filter(k=>recallMap[k]===+l)
 return ids.length>0&&ids.every(k=>{
  const t=tasks[k],st=r['step.'+k]
  if(!st?.done||st.help||st.aided||st.n!==(t.units?.length||1)-1)return false
  if(hasSound(t)&&!r['heard.'+k+'.'+st.n])return false
  if(t.model)return true
  if(t.kind==='write')return writtenCorrect(t,st.text||'')
  return t.opts[st.i]===(t.units?t.units[r['sort.'+k]?.[st.n]]?.right:t.opts[0])
 })
}
function saveReview(l){
 if(!exclusive)return transact(()=>{if(current==='r'+l)saveReview(l)})
 const box=$('#reviewMsg')
 if(!reviewPassed(l)){
  box.textContent='Для завершения прослушайте задание и ответьте на обе пробы без подсказок. После ошибки нажмите «Попробовать ещё раз». Если воспользовались помощью и уже получили верный ответ, нажмите «Повторить для тренировки». '+(get('reviewed'+l)?'Сохранённое ранее повторение останется в истории.':'Задание остаётся в очереди.')
  return
 }
 if(!get('reviewed'+l))set('reviewed'+l,day())
 const aided=logItems().some(x=>x.page==='r'+l&&(['help','hint','ai'].includes(x.type)||x.type==='choice'&&!x.ok))
 box.textContent='Повторение сохранено. '+(aided?'Вы справились после разбора. Это тренировка на знакомом материале. ':'')+(+l<=3?'Устную пробу Вы оцениваете сами.':'Оба задания проверены.')
}
const readCount=l=>group(l).filter(x=>get('read.'+x.id)).length
const markRead=p=>get('read.'+p.id)?'<span role="status">✓ Прочитано · '+disp(get('read.'+p.id))+'</span>':btn('data-read="'+p.id+'"','Отметить как прочитанное','outline')
function introLog(){
 const ts=Object.values(tasks).filter(t=>find(t.page)?.l===0)
 const first={},logs=logItems()
 logs.forEach(ev=>{if(find(ev.page)?.l===0&&['choice','spoken','help'].includes(ev.type))first[ev.key+'/'+ev.n]??=ev})
 const n=ts.reduce((s,t)=>s+(t.units?.length||1),0),arr=Object.values(first),mark=find(get('introMark'))||group(0)[0]
 const next=ts.find(t=>!first[t.key+'/'+((t.units?.length||1)-1)])
 return `<section class="resultBox introLog"><div class="tag">Введение · отдельно от занятий</div><h2>00. ${books[0].name}</h2>
 <p>Прочитано по Вашим отметкам — ${readCount(0)} из ${group(0).length}. Самопроверок начато — ${arr.length} из ${n}. Верно с первой попытки — ${arr.filter(x=>x.ok&&!x.aided).length}. С помощью до ответа — ${arr.filter(x=>x.type==='help'||x.aided).length}.</p>
 <p class="fine">${get('introMark')?'Закладка введения · '+esc(mark.title):'Здесь появится закладка введения.'}</p>
 <div class="row">${jump(mark.id,get('introMark')?'Продолжить введение':'Открыть введение','outline')}${next&&next.page!==mark.id?jump(next.page,'К самопроверке'):''}</div></section>`
}
function diary(){return `<p>${due().length?'Назначено на сегодня · '+due().length:'После отметки занятия на следующий день появится новая проба.'} Само открытие страницы ставит закладку. Метку прочтения ставите Вы. Правильный ответ учитывается с первой попытки, устную речь Вы оцениваете сами.</p>
 <div class="row">${jump(bookmark().id,'Продолжить чтение','primary')}${resetLink()}${btn('data-historyanchor','Копия и перенос')}</div>
 ${get('mark')?'<p class="fine">Закладка занятий · '+esc(bookmark().title)+'</p>':''}
 ${workLog()}${introLog()}${[1,2,3,4,5,6].map(results).join('')}
 <h2 id="backupTitle" tabindex="-1">Копия истории</h2>
 <p>Закладки, метки чтения, ответы, черновики, личные заметки, повторы и тема хранятся в этом браузере. Копия содержит эти данные. В ней нет книги, аудио и Вашего голоса. Перенос между устройствами вручную.</p>
 <p>До переименования или перемещения файла и очистки данных браузера скачайте копию. Для переноса из локального файла на сайт откройте старую книгу. В «Мой прогресс» → «Копия и перенос» скачайте копию, затем выберите её здесь. Локальный файл и сайт не обмениваются записями автоматически. В версиях 1.2 и 1.3 этот раздел называется «Мои занятия».</p>
 ${btn('id="export"','Скачать копию','primary')}<p><label>Восстановить из файла <input type="file" id="import" accept=".json,application/json"></label></p>
 <p class="fine">Подойдут копии немецкого 1.2, 1.3, 1.4, 1.4.1, 1.4.2 и 1.4.3. После проверки файла и Вашего подтверждения данные заменят текущую историю версии 1.4.3. Чтобы оставить себе оба варианта, сначала скачайте текущую копию отдельно.</p>
 ${resetLink()}`}
function snap(){
 if(preview||!find(current)||tour.open||refreshQueued)return
 let r={y:window.scrollY,opened:$$('main details').flatMap((d,i)=>d.open?[i]:[]),pos:$$('main .mt').map(x=>x.querySelector('[aria-pressed=true]')?.dataset.mtView||x.querySelector('[aria-pressed=true]')?.dataset.pose14||'')}
 // Позиция сохраняется и при pagehide, отдельно от результатов.
 const k='place.'+current
 if(ram===null)try{
  if(genOnDisk()!==gen){queueRefresh();return}
  localStorage.setItem(positionKey(gen,current),JSON.stringify(r));positions[k]=r
 }catch{fallback()}
 if(ram!==null)ram[k]=r
}
window.addEventListener('pagehide',snap)
window.addEventListener('beforeunload',snap)
let noteUI=null
function attachNote(l){
 const field=$('#reflection'),status=$('#noteStatus'),key='note'+l
 let base=field.value,pending=false
 const latest=()=>get(key,'')
 function settled(value,message){
  base=value;pending=false;status.textContent=message
 }
 function saveNote(expected=base){
  const value=field.value
  base=value
  status.textContent='Сохранение заметки…'
  transact(()=>{
   const other=latest()
   if(other!==expected&&other!==value){
    if(field.isConnected)conflict(other)
    else problem('Заметка изменилась в другой вкладке. Вернитесь к ней и проверьте сохранённый текст.')
    return
   }
   set(key,value)
   if(value===field.value)settled(value,ram!==null?'Заметка доступна только до закрытия страницы.':'Заметка обновлена.')
  },{[key]:value})
 }
 function conflict(other){
  pending=true
  status.innerHTML='<p role="alert">Заметка изменилась в другой вкладке. Ваш текст пока остаётся в поле. Выберите, какой вариант сохранить, или сначала скопируйте нужный текст.</p><p>Сохранённый вариант</p><p id="savedNote" style="white-space:pre-wrap;overflow-wrap:anywhere"></p>'+btn('id="takeNote"','Принять сохранённый вариант','outline')+btn('id="keepNote"','Заменить сохранённый вариант моим текстом','outline')
  $('#savedNote').textContent=other||'Заметка пуста.'
  $('#takeNote').onclick=$('#keepNote').onclick=e=>{
   if(latest()!==other){sync();return}
   if(e.currentTarget.id==='takeNote'){field.value=other;settled(other,'Показана сохранённая заметка.')}
   else saveNote(other)
   field.focus()
  }
 }
 function sync(){
  const other=latest()
  if(other===field.value){settled(other,'Показана сохранённая заметка.');return}
  if(pending||field===document.activeElement||field.value!==base){conflict(other);return}
  field.value=other;settled(other,'Заметка обновлена в другой вкладке.')
 }
 field.oninput=()=>{
  const other=latest()
  if(other===field.value)settled(other,'Показана сохранённая заметка.')
  else if(pending||other!==base)conflict(other)
  else saveNote()
 }
 return {key,sync,pending:()=>pending,show:()=>{status.scrollIntoView({block:'center'});status.querySelector('button')?.focus()}}
}
window.addEventListener('beforeunload',e=>{if(noteUI?.pending()){e.preventDefault();e.returnValue=''}})
const titleOf={practice:'Практика',abc:'Звуковой алфавит',stories:'Рассказы из мастерской',drill:'Тренировка на слух',home:'Обложка',diary:'Мой прогресс',listen:'Фонотека',speech:'Речь на уроке',refs:'Для любознательных'}
function go(id,pre=false,restore=true){
 if(!exclusive&&work.length)return transact(()=>go(id,pre,restore))
 if(noteUI?.pending()){noteUI.show();return}
 if(checkConflict())return
 if(id==='reset'){resetPanel();return}
 if(id==='intro'){id=find(get('introMark'))?.id||'p00';pre=false}
 if(id==='toc'||id==='guide'){stop();showPopup(id==='toc'?'Учиться · Оглавление':'Помощь',id==='toc'?toc():guide());if(id==='toc')wireSearch();return}
 noteUI=null
 if(id==='return'){id=backPage().id;pre=false}
 if(popup.open)popup.close()
 snap();stop();current=id;preview=pre
 if(id==='home')readingOrigin=null
 else if(find(id)&&!pre)readingOrigin=id
 let p=find(id),backY=null
 if(p){
  if(!pre)set(p.l?'mark':'introMark',id)
  main.innerHTML=renderPage(p)
  const pos=pre||!restore?null:get('place.'+id)
  if(pos){pos.opened?.forEach(i=>{let d=$$('main details')[i];if(d)d.open=true})
   pos.pos?.forEach((k,i)=>{let b=$$('main .mt')[i];if(b)Array.from(b.querySelectorAll('[data-mt-view],[data-pose14]')).find(a=>(a.dataset.mtView||a.dataset.pose14)===k)?.click()})
   backY=pos.y
  }
 }else if(id==='home')main.innerHTML=home()
 else{
  let l=Number(id[1]),r=/^r[1-6]$/.test(id)
  if(r&&!(get('done'+l)&&get('due'+l)<=day()))return go('diary')
  let title=r?'Возвращение · занятие '+l:titleOf[id]
  let inner=r?`<p>${get('reviewed'+l)?'Вы уже работали с этой пробой. Теперь она доступна как тренировка.':'Вспомните правило и попробуйте применить его без подсказок.'}</p>${recallBodies[l-1]}${btn('data-repeatday="'+l+'"','Сохранить повторение','primary')}<p id="reviewMsg" role="status"></p>${l===6?'<section><h2>Ещё две пробы на слух</h2><p>Базье меняет порядок слов. Дослушайте каждую запись и выберите или введите оба слова в том же порядке через пробел. Здесь можно потренироваться без записи в журнал.</p><div id="lab13" data-pair6></div></section>':''}`:id==='practice'?practice():id==='abc'?alphabet():id==='stories'?stories():id==='drill'?drill():id==='diary'?diary():id==='listen'?library():id==='speech'?extraBook(s):$('#refs').innerHTML
  main.innerHTML=`<article><div class="tag">БАЗА. Немецкий · Приложение</div><h1 tabindex="-1">${title}</h1>${jump(backPage().id,'← Вернуться к закладке','outline')}${inner}<div class="btm">${jump(backPage().id,'← Вернуться к закладке')}${nav('home','На обложку')}</div>${allLinks()}</article>`
 }
 $$('main [data-art]').forEach(el=>el.replaceWith(document.getElementById(el.dataset.art).content.cloneNode(true)))
 trial13=null;if($('#lab13'))new13()
 $$('main .test').forEach(e=>showTask(e))
 $$('main .seq').forEach(showSeq)
 const h=$('main h1');h?.focus({preventScroll:true})
 window.scrollTo(0,backY||0)
 document.title=(p?books[p.l].sub+' · '+p.title:h.textContent)+' — БАЗА. Немецкий'
 if($('#reflection'))noteUI=attachNote(p.l)
 if($('#import'))$('#import').onchange=importFile
 refreshNav()
 if(p&&backY){window.scrollTo(0,backY)}
 if(location.hash&&location.hash!=='#'+id)history.replaceState(null,'',location.href.split('#')[0])

}
function exportFile(){
 if(!exclusive&&work.length)return transact(exportFile)
 const data=copy(loadHistory())
 const blob=new Blob([JSON.stringify({course:prefix,version:1,edition:'1.4.3',check:sum14(data),exported:new Date().toISOString(),data})],{type:'application/json'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download='Немецкий_мои_занятия_1.4.3_'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
const recallMap={},seqMap={}
for(const [ix,html] of recallBodies.entries())for(const m of html.matchAll(/data-test="(e\d+)"/g))recallMap[m[1]]=ix+1
for(const p of pages)for(const m of p.body.matchAll(/data-seq="([^"]+)"/g))seqMap[m[1]]=p.l
const lessonForTask=id=>find(tasks[id]?.page)?.l??recallMap[id]
function owner(k,v){
 if(['mark','introMark'].includes(k))return find(v)?.l
 if(k.startsWith('ev.'))return v.type==='seq'?seqMap[v.key]:lessonForTask(v.key)
 if(k.startsWith('step.seq'))return seqMap[k.slice(8)]
 if(/^(step|sort|heard|draft|aid)\./.test(k))return lessonForTask(k.split('.')[1])
 if(/^(read|place)\./.test(k))return find(k.split('.')[1])?.l
 if(/^(done|due|reviewed|note)[1-6]$/.test(k))return +k.at(-1)
}
const positiveDay=v=>Number.isSafeInteger(v)&&v>0&&v<1000000
const validRound=(t,n)=>!!t&&Number.isInteger(n)&&n>=0&&n<(t.units?.length||1)
const validOption=(t,n)=>Number.isInteger(n)&&n>=0&&n<(t.opts?.length||1)
const validRating=v=>['Получилось','Ещё потренируюсь'].includes(v)
const validFields=(v,list)=>plain(v)&&Object.keys(v).every(k=>list.includes(k))
function valid(k,v){
 if(/^draft\.e\d+$/.test(k))return Object.hasOwn(tasks,k.slice(6))&&typeof v==='string'&&v.length<=1600
 if(/^aid\.e\d+\.\d+$/.test(k))return validRound(tasks[k.split('.')[1]],+k.split('.')[2])&&[0,1].includes(v)
 if(k==='mark')return !!find(v)?.l
 if(k==='introMark')return find(v)?.l===0
 if(k==='theme')return ['light','dark'].includes(v)
 if(/^note[1-6]$/.test(k))return typeof v==='string'&&v.length<=1600
 if(/^(done|due|reviewed)[1-6]$/.test(k))return positiveDay(v)
 if(/^read\.p\d\d$/.test(k))return !!find(k.split('.')[1])&&positiveDay(v)
 if(/^place\.p\d\d$/.test(k))return !!find(k.split('.')[1])&&validFields(v,['y','opened','pos'])&&Number.isFinite(v.y)&&Math.abs(v.y)<1e7&&Array.isArray(v.opened)&&v.opened.length<200&&v.opened.every(i=>Number.isInteger(i)&&i>=0)&&Array.isArray(v.pos)&&v.pos.length<200&&v.pos.every(p=>typeof p==='string'&&p.length<=60)
 if(/^heard\.e\d+\.\d+$/.test(k)){
  const [,id,n]=k.split('.'),t=tasks[id]
  return validRound(t,+n)&&(v===0||!!hasSound(t)&&v===1)
 }
 if(/^sort\.e\d+$/.test(k)){
  let t=tasks[k.slice(5)]
  return Array.isArray(v)&&t?.units&&JSON.stringify(v.slice().sort((a,b)=>a-b))===JSON.stringify(t.units.map((_,i)=>i))
 }
 if(/^step\.seq/.test(k))return seqValid(k.slice(8),v)
 if(/^step\.e\d+$/.test(k)){
  const t=tasks[k.slice(5)]
  return validFields(v,['n','done','repeat','help','i','rating','aided','text'])&&validRound(t,v.n)&&(!('text' in v)||typeof v.text==='string'&&v.text.length<=1600)&&['done','repeat','help','aided'].every(key=>!(key in v)||typeof v[key]==='boolean')&&(!v.done||validOption(t,v.i)&&typeof v.help==='boolean')&&(!('rating'in v)||!!t.model&&validRating(v.rating))
 }
 if(/^ev\.[a-z0-9-]+$/.test(k)){
  if(!validFields(v,['type','key','n','time','page','i','ok','repeat','track','pace','line','rating','aided','text'])||!Number.isSafeInteger(v.time)||v.time<0||v.time>8640000000000000||typeof v.key!=='string'||!Number.isInteger(v.n)||typeof v.page!=='string')return false
  if(v.type==='seq')return Object.hasOwn(shelves,v.key)&&typeof v.line==='string'&&v.line.length<128&&typeof v.ok==='boolean'&&find(v.page)?.l===seqMap[v.key]
  const t=tasks[v.key]
  if(!Object.hasOwn(tasks,v.key)||!validRound(t,v.n)||v.page!==(t.page||'r'+recallMap[v.key]))return false
  if('aided'in v&&typeof v.aided!=='boolean'||'text'in v&&(typeof v.text!=='string'||v.text.length>1600))return false
  if(['hint','ai'].includes(v.type))return true
  if(v.type==='rate')return !!t.model&&validRating(v.rating)
  if(v.type==='hear')return !!hasSound(t)&&typeof v.track==='string'&&v.track.length<128&&[1,.8,.65].includes(v.pace)
  return (v.type==='help'||v.type===(t.model?'spoken':'choice'))&&validOption(t,v.i)&&typeof v.ok==='boolean'&&typeof v.repeat==='boolean'&&typeof v.track==='string'&&v.track.length<128
 }
 return false
}
function readCopy(j){
 if(!plain(j)||![prefix,version14,version13,oldPrefix].includes(j.course)||!plain(j.data))throw Error()
 const old=j.course===oldPrefix
 const edition=old?'1.2':j.course===version13?'1.3':j.course===version14?'1.4':(['1.4.1','1.4.2'].includes(j.edition)?j.edition:'1.4.3')
 if(!old&&(j.version!==1||j.edition!==edition))throw Error()
 if([prefix,version14].includes(j.course)&&sum14(j.data)!==j.check)throw Error()
 const broken=[],rows={},reopen=[]
 for(let [k,v] of Object.entries(j.data)){
  if(old&&k==='mark'&&v==='p00')k='introMark'
  if(k.startsWith('step.seq')){
   const id=k.slice(8)
   if(seqKnown(id,v)&&v.length>seqSize(shelves[id])){broken.push(shelves[id].goal);continue}
  }
  if(!valid(k,v))throw Error()
  if(![prefix,version14].includes(j.course)&&(owner(k,v)>3||k.startsWith('draft.')||k.startsWith('aid.')))throw Error()
  if(old&&owner(k,v)===0&&!['introMark','place.p00'].includes(k))throw Error()
  if(old&&k==='place.p00')v={y:0,opened:[],pos:[]}
  rows[k]=v
 }
 if(!Object.keys(rows).length&&old)throw Error()
 for(const l of [1,2,3,4,5,6]){
  if(!!rows['done'+l]!==!!rows['due'+l]||rows['reviewed'+l]&&!rows['done'+l])throw Error()
  if(old&&rows['reviewed'+l]&&!reviewPassed(l,rows)){delete rows['reviewed'+l];reopen.push(l)}
 }
 for(const [k,v] of Object.entries(rows)){
  const id=k.split('.')[1],task=tasks[id]
  if(k.startsWith('step.')&&task?.units&&!rows['sort.'+id])throw Error()
 }
 return {old,broken,rows,reopen,edition}
}
const planNames=['Введение 00','Занятие 1','Занятие 2','Занятие 3','Занятие 4','Занятие 5','Занятие 6']
const confirmBox=(id,text)=>`<label class="consent"><input type="checkbox" id="${id}"><span>${text}</span></label>`
const resetLink=()=>nav('reset','Сбросить прогресс','outline historyReset')
const backupLink=()=>btn('data-backup','Скачать копию','outline')
function resetPanel(){
 stop();snap()
 showPopup('Сбросить прогресс',`<p>Выберите, что удалить из истории немецкого в этой версии. На этом сайте у версий 1.4.1, 1.4.2 и 1.4.3 общий журнал. Сохранятся другие курсы, ранее скачанные копии и выбранная тема.</p>
 <label>Объём сброса<select id="scope"><option value="">Выберите раздел</option>${planNames.map((name,i)=>`<option value="${i}">${name} </option>`).join('')}<option value="all">Вся книга</option></select></label>
 <div id="impact" aria-live="polite"></div><div class="row historyActions">${backupLink()}${btn('data-cancelhistory','Отмена','outline')}${btn('id="erase" disabled','Удалить выбранное','primary')}</div>`)
 $('#scope').onchange=previewReset
}
function previewReset(){
 const scope=$('#scope').value,erase=$('#erase'),impact=$('#impact')
 erase.disabled=true;erase.onclick=null;impact.innerHTML=''
 if(!scope)return
 const original=copy(loadHistory()),expected=historyVersion(original),keep={},deleted=[]
 for(const [k,v] of Object.entries(original)){
  if(k!=='theme'&&(scope==='all'||owner(k,v)===+scope))deleted.push(k)
  else keep[k]=v
 }
 if(!deleted.length){impact.textContent='Здесь пока нет записей для удаления.';return}
 const labels=[
  ['Закладки',/^(mark|introMark)$/],['Позиции чтения',/^place\./],['Метки прочтения',/^read\./],
  ['Личные заметки',/^note/],['События заданий и прослушиваний',/^ev\./],
  ['Ответы и черновики',/^(step|draft|aid)\./],['Порядок и доступ к записям',/^(heard|sort)\./],
  ['Отметки занятий',/^done/],['Назначения и итоги повторений',/^(due|reviewed)/]]
 const counts=labels.map(([name,re])=>[name,deleted.filter(k=>re.test(k)).length]).filter(x=>x[1])
 const title=scope==='all'?'Вся книга':planNames[+scope]
 impact.innerHTML=`<p><b>${title}</b> · записей к удалению — ${deleted.length}.</p><ul>${counts.map(([name,n])=>`<li>${name} — ${n}</li>`).join('')}</ul>
 <p>Показатели выбранного раздела обнулятся. ${scope==='0'?'Результаты занятий и очередь повторений сохранятся.':'Связанные отметки о выполнении и повторении исчезнут.'} Восстановить удалённое можно из копии. Скачайте её до удаления.</p>
 ${confirmBox('confirmScope','Подтверждаю удаление. Объём — '+title.toLowerCase()+'.')}`
 $('#confirmScope').onchange=()=>{erase.disabled=!$('#confirmScope').checked}
 erase.onclick=()=>{
  if($('#scope').value!==scope||!$('#confirmScope').checked)return
  commitHistory(keep,expected,'Сброс выполнен',`${title} · удалено записей — ${deleted.length}.`,'home')
 }
}
function commitHistory(data,expected,title,summary,target){
 if(!exclusive){
  const action=$('#merge')||$('#erase')
  if(action)action.disabled=true
  return transact(()=>{if(action?.isConnected&&popup.open)commitHistory(data,expected,title,summary,target)})
 }
 try{
  replaceHistory(data,expected)
 }catch(e){
  showPopup('Изменения не внесены',e.message==='changed'?'Пока окно было открыто, история изменилась. Проверьте её и выберите действие заново.':`<p>Браузер не разрешил сохранить изменения. Скачайте текущую историю до закрытия вкладки.</p>${backupLink()}`)
  return
 }
 refreshHistory(target);showPopup(title,`<p>${summary}</p>${btn('data-cancelhistory','Готово','primary')}`)
}
async function importFile(e){
 const f=e.target.files[0];if(!f)return
 e.target.value=''
 const before=gen
 try{
  if(f.size>12000000)throw Error()
  const {old,broken,rows,reopen,edition}=readCopy(JSON.parse(await f.text()))
  if(current!=='diary'||gen!==before)return
  const history=copy(loadHistory()),expected=historyVersion(history),n=Object.keys(history).length
  const consent=broken.length?`<p role="alert">Слишком длинные черновики конструктора — ${broken.length}. Сборки — ${broken.map(esc).join(', ')}.</p>${confirmBox('skipBadDraft','Пропустить только эти черновики и восстановить остальные записи')}`:''
  showPopup('Восстановить копию',`<p>Версия копии — ${edition}. Записей к восстановлению — ${Object.keys(rows).length}.</p>
  <p><strong>История этой версии будет заменена целиком.</strong> Сейчас записей — ${n}. Заметки, ответы и закладки, которых нет в выбранном файле, будут утрачены. Версии 1.4.1 и 1.4.2 на этом сайте используют тот же журнал. Другие курсы не изменятся.</p>
  ${old?'<p>Закладка старого введения ведёт к началу новой главы 00. Метки прочтения этой главы Вы сможете поставить самостоятельно.</p>':''}
  ${reopen.length?`<p>Повторения без самостоятельного ответа вернутся в очередь. Номера занятий — ${reopen.join(', ')}.</p>`:''}
  ${n?backupLink():''}${consent}${confirmBox('replaceCopy','Подтверждаю замену истории немецкого в версии 1.4.3 данными из файла.')}
  <div class="row historyActions">${btn('data-cancelhistory','Отмена','outline')}${btn('id="merge" disabled','Восстановить','primary')}</div>`)
  const skip=$('#skipBadDraft'),yes=$('#replaceCopy'),merge=$('#merge')
  const enabled=()=>yes.checked&&(!skip||skip.checked)
  const sync=()=>{merge.disabled=!enabled()}
  if(skip)skip.onchange=sync
  yes.onchange=sync
  merge.onclick=()=>{
   if(!enabled())return
   if(n)exportFile()
   commitHistory(rows,expected,'Копия восстановлена','Загружено записей — '+Object.keys(rows).length+'.'+(n?' Браузеру передана прежняя копия для скачивания.':''),'diary')
  }
 }catch{showPopup('Копия не подходит','Проверьте файл истории немецкого 1.2, 1.3, 1.4, 1.4.1, 1.4.2 или 1.4.3. Текущие записи не изменены.')}
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b||b.disabled)return
 const d=b.dataset
 if('tour'in d){startTour();return}
 if(d.exercise){openExercise(d.exercise);return}
 if(d.read){
  const p=find(d.read)
  if(!preview&&p?.id===current){set('read.'+current,day());$('#readStatus').innerHTML=markRead(p);msg('Страница отмечена как прочитанная.')}
  return
 }
 if('cancelhistory'in d){popup.close();return}
 if('backup'in d){exportFile();return}
 if('historyanchor'in d){$('#backupTitle').focus();$('#backupTitle').scrollIntoView();return}
 if(d.play){play(b);return}
 if(d.nav){go(d.nav);return}
 if(d.page){
  const from=popup.open||!find(current)||b.hasAttribute('data-direct')
  go(d.page,from?false:preview,from&&!b.classList.contains('restartTheme'));return
 }
 if(d.look){tmp={};go(d.look,true);return}
 if('adopt'in d){go(current,false,false);return}
 if(d.done){const l=d.done;if(!get('done'+l))updateHistory({['done'+l]:day(),['due'+l]:day()+1});$('#complete').innerHTML=afterText(l);focus($('#complete button'));return}
 if(d.repeatday){saveReview(d.repeatday);return}
 if(b.id==='export'){exportFile();return}
 const t=b.closest('.test'),seq=b.closest('.seq')
 if(t)handleTask(t,b)
 if(seq)handleSeq(seq,b)
})
window.addEventListener('storage',e=>{
 if(ram!==null)return
 if(e.key?.startsWith(prefix+'position.'+gen+'.')){
  const id=e.key.split('.').at(-1)
  const value=localStorage.getItem(e.key)
  if(value&&find(id))positions['place.'+id]=JSON.parse(value)
  return
 }
 if(e.key!==anchor&&e.key!==slot(gen)&&e.key!==null)return
 if(genOnDisk()!==gen){queueRefresh();return}
 if(e.key!==slot(gen))return
 const old=JSON.parse(e.oldValue||'{}'),next=JSON.parse(e.newValue||'{}')
 loadHistory()
 const changed=k=>JSON.stringify(old[k])!==JSON.stringify(next[k])
 if(changed('theme'))theme(get('theme','light'))
 if(noteUI&&changed(noteUI.key))noteUI.sync()
 if(preview)return
 syncDrafts(changed)
 for(const root of $$('main .seq'))if(changed('step.seq'+root.dataset.seq)){showSeq(root);msg('Сборка обновлена в другой вкладке.')}
 for(const t of $$('main .test'))if(!t.hasAttribute('aria-busy')&&['step.','sort.','aid.','heard.'].some(prefix=>changed(prefix+t.dataset.test+(['aid.','heard.'].includes(prefix)?'.'+(state(t.dataset.test)?.n||0):'')))&&!t.querySelector('[data-conflict]'))showTask(t)
 const p=find(current)
 if(p){
  const k=p.l?'mark':'introMark'
  if(changed(k)&&get(k)!==current)problem('Закладка перенесена в другой вкладке. Ваши ответы сохраняются отдельно.')
  if(changed('read.'+current)&&$('#readStatus'))$('#readStatus').innerHTML=markRead(p)
  if(changed('done'+p.l)&&$('#complete')&&get('done'+p.l))$('#complete').innerHTML=afterText(p.l)
 }
 if(!popup.open&&current==='home'&&['mark','introMark',...books.flatMap((_,i)=>['done'+i,'reviewed'+i])].some(changed)){main.innerHTML=home();mountArt()}
})
window.addEventListener('pageshow',e=>{if(e.persisted&&ram===null){loadHistory();try{loadPositions()}catch{fallback()}}})
window.addEventListener('beforeunload',e=>{if(work.length){e.preventDefault();e.returnValue=''}})
