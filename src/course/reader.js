// Навигация не засчитывает чтение. У показа интерфейса нет доступа к журналу.
const goals14=[
 'Ответить на приветствие, узнать первый звук в слове и понять, как тренироваться без преподавателя.',
 'Различить имя буквы M и звук [m], соединить его с [a] и прочитать первое слово.',
 'На слух и по движению губ отличить начало ma от na. Восстановить порядок слогов без образца.',
 'Прочитать M и I двумя способами и объяснить, когда нужно назвать буквы, а когда слить их в слог.',
 'Научиться менять начало слога, сохраняя звучание гласного, и различать на слух два округлённых гласных.',
 'Разобрать приветствие по звукам. Услышать, какой из двух слогов выделяет говорящий, и ответить ему.',
 'Объяснить, почему Miete и Mitte звучат по-разному, и узнать эти слова в короткой фразе.'
]
function introduce(l,body){
 if(!l)return body
 if(l<4)return body.replace(/<p(?: class="lead")?>(Сегодня Вы научитесь [^.]+\.)\s*/,(_,goal)=>'<div class="aim14"><b>Цель занятия</b>'+goal+'</div><p class="lead">')
 return body.replace(/<p class="lead">([^<]+)<\/p>/,(_,goal)=>'<div class="aim14"><b>Цель занятия</b>'+goal+'</div>')
}
function mountArt(){$$('main [data-art]').forEach(el=>el.replaceWith(document.getElementById(el.dataset.art).content.cloneNode(true)))}
function refreshNav(){
 const selected=find(current)?'toc':current==='diary'?'diary':current==='home'?'home':'practice'
 for(const b of $$('nav button'))if(b.dataset.nav===selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
 $$('main .bars button').forEach((b,i)=>{b.setAttribute('aria-label',(i+1)+'. '+b.title);if(b.classList.contains('here'))b.setAttribute('aria-current','step')})
}
const section14=p=>p.l?'0'+p.l+'.'+(p.ix+1):'00.'+(p.ix+1)
function toc(){
 return `<label class="fine">Найти тему или слово<input type="search" id="search14" placeholder="Например, ударение" autocomplete="off"></label><div id="found14" aria-live="polite"></div>
 <div id="index14"><p>Откройте раздел для просмотра. «Учиться отсюда» перенесёт закладку.</p>
 ${jump(bookmark().id,(get('mark')||get('introMark')?'К закладке':'Начать')+' · '+bookmark().title,'primary')}
 ${books.map((b,l)=>aside(b.sub+' · '+b.name,group(l).map(p=>topicBtn(p)).join(''))).join('')}
 ${allLinks()}${nav('guide','Помощь')}${resetLink()}</div>`
}
function topicBtn(p){return btn('data-look="'+p.id+'"',`<span>${section14(p)} · ${esc(p.title)}</span><small>${get('read.'+p.id)?'Прочитано':p.min+' мин'}</small>`,'toc')}
function wireSearch(){
 const f=$('#search14'),list=$('#found14')
 const index=pages.map(p=>{const d=document.createElement('template');d.innerHTML=p.body;return [p,(section14(p)+' '+books[p.l].name+' '+p.title+' '+d.content.textContent).toLowerCase()]})
 f.oninput=()=>{
  const q=f.value.toLowerCase().trim(),found=index.filter(([p,line])=>line.includes(q))
  $('#index14').hidden=!!q
  list.innerHTML=q?(found.length?'<p class="fine">Разделов найдено · '+found.length+'</p>'+found.map(([p])=>topicBtn(p)).join(''):'<p>Совпадений нет. Попробуйте часть слова или номер раздела.</p>'):''
 }
 f.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()}
 f.focus()
}
const taskList=l=>group(l).flatMap(p=>Array.from(p.body.matchAll(/data-test="(e\d+)"/g),m=>tasks[m[1]]))
function workStatus(t){
 const st=state(t.key)
 return st?.done&&st.n===(t.units?.length||1)-1?'Разобрано':get('draft.'+t.key)?'Черновик':st||get('aid.'+t.key+'.0')?'В работе':'Начать'
}
function exerciseBtn(t,txt=''){
 const p=find(t.page)
 return btn('data-exercise="'+t.key+'"',txt||section14(p)+' · '+esc(p.title),txt?'outline':'toc')
}
function practice(){
 const active=find(get('mark'))?.l||1,ready=due()
 return `<p>Выберите занятие. Чтобы вспомнить объяснение, прокрутите страницу вверх. Первая попытка останется в журнале.</p>
 ${ready.map(l=>nav('r'+l,'Повторить занятие '+l,'primary')).join('')}
 <div class="row">${nav('drill','Слуховая тренировка','outline')}${nav('abc','Алфавит','outline')}${nav('listen','Фонотека','outline')}</div>
 <h2>Задания книги</h2>
 ${[1,2,3,4,5,6,0].map(l=>{
  const list=taskList(l)
  return `<details ${active===l?'open':''}><summary>${books[l].sub} · ${books[l].name}</summary>
  <p class="fine">${goals14[l]}</p>
  ${list.map((t,i)=>btn('data-exercise="'+t.key+'"',`<span>${i+1}. ${hasSound(t)?'На слух':t.model?'Самопроверка':t.kind?'Свой ответ':'Разбор правила'}<small>${esc(find(t.page).title)}</small></span><small>${workStatus(t)}</small>`,'toc practice14')).join('')}</details>`
 }).join('')}
 <h2>Свободная репетиция</h2><p>Отвечайте в паузах и слушайте рассказы. Эти пробы для себя, без оценки в журнале.</p>${nav('stories','К рассказам','primary')} ${nav('speech','Речь на уроке')}`
}
function openExercise(k){
 if(!exclusive&&work.length)return transact(()=>openExercise(k))
 const t=tasks[k]
 if(!t)return
 go(t.page||'r'+lessonForTask(k),false,false)
 const box=$('[data-test="'+k+'"]')
 if(!box)return
 let d=box.parentElement.closest('details')
 while(d){d.open=true;d=d.parentElement.closest('details')}
 box.scrollIntoView({block:'start'});box.querySelector('h3')?.focus({preventScroll:true})
}
function draftLabel(t){
 const l=lessonForTask(t.key),p=find(t.page)
 const list=p?taskList(l):Object.values(tasks).filter(a=>!a.page&&recallMap[a.key]===l)
 return (p?books[l].sub:'Повторение '+l)+' · №'+(list.indexOf(t)+1)+' · '+esc(p?.title||t.title)+'<small>Черновик · '+esc(get('draft.'+t.key).slice(0,48))+'</small>'
}
function workLog(){
 const drafts=Object.values(tasks).filter(t=>get('draft.'+t.key)&&!state(t.key)?.done)
 const log=logItems().filter(e=>['hint','ai','help','choice','spoken'].includes(e.type))
 const aids=log.filter(e=>['hint','ai','help'].includes(e.type))
 return `${drafts.length?'<h2>Продолжить ответ</h2>'+drafts.map(t=>exerciseBtn(t,draftLabel(t))).join(''):''}
 ${aside('Попытки и помощь · обращений за помощью — '+aids.length,log.length?log.reverse().map(e=>{
 const t=tasks[e.key],p=find(t.page)
 return `<div class="log"><b>${p?section14(p):'Повторение '+lessonForTask(e.key)} · ${({hint:'Подсказка Базье',ai:'Открыт вопрос для ИИ',help:'Разбор',spoken:'Самопроверка',choice:e.ok?'Верно':'Ошибка'})[e.type]}${e.aided?' с опорой':''}</b><p>${esc(t.title)}</p>${e.text?'<p>Ваш ответ — '+esc(e.text)+'</p>':''}<small>${new Date(e.time).toLocaleString('ru-RU')}${e.repeat?' · повтор':''}</small> ${exerciseBtn(t,'Вернуться')}</div>`
 }).join(''):'<p>Здесь появятся Ваши ответы и обращения за подсказкой. Просмотр и экскурсия не учитываются.</p>')}`
}
// Демонстрация на живых элементах. Не вызывает маршрутизацию и не создаёт фиктивных попыток.
const tour=$('#tour')
let tourSteps=[],tourIndex=0,tourOrigin=null
function startTour(){
 if(popup.open)popup.close()
 tourOrigin={y:scrollY,from:document.activeElement}
 const isHome=current==='home'
 tourSteps=[
 ['nav [data-nav=toc]','Найти тему','В «Учиться» есть поиск по слову и оглавление. Можно посмотреть любой раздел, сохранив закладку.'],
 [isHome?'.cover .primary':find(current)?'.btm .primary':'main [data-page]',isHome?'Открыть книгу':preview?'Выбрать эту страницу':'Продолжить чтение',isHome?'Эта кнопка откроет введение или вернёт Вас к месту остановки. Дальше читайте по одной странице.':preview?'Нажмите «Учиться отсюда», чтобы выйти из просмотра и работать с заданиями. Пока Вы только знакомитесь с книгой, закладка сохранится.':'Переход ведёт к следующей странице или к закладке. Чтение Вы отмечаете сами.'],
 [isHome?'.homeSound .listen':'main .listen','Послушать и повторить','Треугольник включает звук. Ответ на слух доступен после конца записи.'],
 ['nav [data-nav=practice]','Открыть практику','Выберите занятие и задание. Введите ответ и нажмите «Проверить». Для свободной речи сравните свою попытку с образцом.'],
 ['nav [data-nav=diary]','Вернуться к работе','Здесь Вы найдёте черновики, историю помощи, повторения, копию и сброс. Экскурсию можно снова открыть через «?».']
 ].filter(([sel])=>$(sel)?.getClientRects().length)
 tourIndex=0;tour.showModal();tourStep()
}
function tourPlace(){
 if(!tour.open)return
 const el=$(tourSteps[tourIndex][0]);if(!el){tour.close();return}
 const r=el.getBoundingClientRect(),gap=12
 if(r.top<0||r.bottom>innerHeight){el.scrollIntoView({block:'center'});return}
 const y=r.bottom+gap+tour.offsetHeight<=innerHeight?r.bottom+gap:Math.max(4,r.top-gap-tour.offsetHeight)
 tour.style.top=y+'px'
 tour.style.left=Math.max(8,Math.min(innerWidth-tour.offsetWidth-8,r.left+r.width/2-tour.offsetWidth/2))+'px'
}
function tourStep(){
 $$('body .lit14').forEach(x=>x.classList.remove('lit14'))
 const [sel,title,desc]=tourSteps[tourIndex],el=$(sel)
 const r=el.getBoundingClientRect()
 if(!el.closest('header'))window.scrollBy(0,r.top-Math.max(100,Math.min(innerHeight*.25,170)))
 el.classList.add('lit14')
 tour.innerHTML=`<div class="tag">Экскурсия · ${tourIndex+1} из ${tourSteps.length}</div><h3 id="tourHead">${title}</h3><p>${desc}</p>
 <div class="row">${btn('data-skip','Пропустить')}${tourIndex?btn('data-prev','Назад'):''}${btn('data-next',tourIndex+1===tourSteps.length?'Готово':'Далее →','primary')}</div>`
 tourPlace();tour.querySelector('[data-next]').focus({preventScroll:true})
}
tour.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if('skip'in b.dataset){tour.close();return}
 tourIndex+='prev'in b.dataset?-1:1
 if(tourIndex>=tourSteps.length)tour.close();else tourStep()
}
tour.onclose=()=>{
 $$('body .lit14').forEach(x=>x.classList.remove('lit14'));window.scrollTo(0,tourOrigin.y)
 if(tourOrigin.from?.isConnected&&tourOrigin.from.getClientRects().length)tourOrigin.from.focus({preventScroll:true});else $('.tools14 [data-nav=guide]').focus({preventScroll:true})
}
window.addEventListener('resize',tourPlace)
window.addEventListener('scroll',tourPlace,{passive:true})
function openFree(id,track){
 const b=pl?.b,unit=b?.closest('.free14')
 if(!pl?.audio?.ended||!unit||unit.dataset.free!==id||audioMap[b.dataset.play].track!==track)return
 if(unit.dataset.count){
  unit.heard??=new Set();unit.heard.add(track)
  if(unit.heard.size<+unit.dataset.count){
   unit.querySelector('.freeMsg').textContent='Прослушано '+unit.heard.size+' из '+unit.dataset.count+'.'
   return
  }
 }
 unit.querySelector('[data-free-answer]').disabled=false
 unit.querySelector('.freeMsg').textContent='Сначала ответьте сами. Затем сравните с образцом.'
}
const freeAnswers={}
function free14(id,track,text,model){
 const key='free.'+id;freeAnswers[key]=model
 return `<div class="free14" data-free="${key}">${s(track,text,key)}<p class="freeMsg fine">Дослушайте фрагмент до конца и ответьте вслух.</p>${btn('data-free-answer disabled','Я ответил(а) · сравнить','outline')}<div class="freeReply"></div></div>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-free-answer]');if(!b||b.disabled)return
 const unit=b.closest('.free14')
 unit.querySelector('.freeReply').innerHTML=unit.querySelector('template')?.innerHTML||freeAnswers[unit.dataset.free]
 b.hidden=true;const box=unit.querySelector('.freeReply');box.tabIndex=-1;focus(box)
})
function direct14(){
 const page=find(location.hash.slice(1))
 if(page)go(page.id,true,false);else go('home')
}
window.addEventListener('hashchange',direct14)
window.addEventListener('pagehide',()=>{if(!tour.open)snap()})
direct14()

