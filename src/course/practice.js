// Проверка, черновики и происхождение ответа. Устная проба остаётся самооценкой.
const textValue=x=>String(x).normalize('NFC').trim().replace(/\s+/gu,' ')
function writtenCorrect(t,x){
 const norm=v=>t.sensitive?textValue(v):textValue(v).toLocaleLowerCase('de')
 return !!textValue(x)&&t.answers.some(v=>norm(v)===norm(x))
}
function sum14(data){
 // Индикатор случайного повреждения экспортированного файла.
 let h=2166136261
 for(const c of JSON.stringify(data))h=Math.imul(h^c.codePointAt(0),16777619)
 return (h>>>0).toString(16)
}
function hintFor(t){
 const l=lessonForTask(t.key)
 return t.hint||[
 'Мысленно сыграйте сцену. Кому говорят, что уже произошло и что изменится после реплики?',
 'Сначала покажите губами начало звука без голоса. Когда смыкаются губы? Сравните с именем буквы.',
 'Повторите движение в замедленном темпе. Что мешает воздуху выйти через рот? Следите за каждым слогом отдельно.',
 'Сначала уточните задачу. Нужно назвать знаки по очереди или произнести их за одно движение?',
 'Сохраните гласный. Сравните степень раскрытия рта, затем отдельно проверьте начало слога.',
 'Отметьте два слога двумя хлопками. Усильте только один. Какой рисунок ближе к тому, что Вы услышали?',
 'Сравните начало и слабый конец, затем мысленно уберите их. Что осталось между ними?'
 ][l]
}
function aiPrompt(t){
 const l=lessonForTask(t.key)
 const known=books.slice(1,l).map(x=>x.desc).join(' ')||'Это начало книги.'
 return `Я самостоятельно изучаю немецкий с нуля. Тема «${books[l].name}». В предыдущих занятиях разбирают следующие темы. ${known}
Задание из учебника. ${t.title}
Помоги мне понять, какой признак здесь существенен. Начни с одного наводящего вопроса. Не сообщай правильный ответ до моей попытки, не угадывай содержание недоступной тебе записи и не оценивай моё произношение по тексту. Затем разбери мою гипотезу на контрпримере и дай другую задачу без готового решения.`
}
function prior(k,n){
 return logItems().filter(e=>e.key===k&&e.n===n&&['spoken','choice','help'].includes(e.type))
}
function showTask(root,bring=false){
 const k=root.dataset.test,t=tasks[k],st=state(k)||{n:0},n=st.n,num=t.units?.length||1
 const u=preview?null:round(t,n),key=k+'.'+n,heard=get('heard.'+key),unlocked=!hasSound(t)||heard
 if(preview){root.innerHTML='<span class="tag">Задание · просмотр</span><p>'+esc(t.title)+'</p><p class="fine">Кнопка «Учиться отсюда» откроет задания и аудиопробы.</p>';return}
 const items=t.page?taskList(lessonForTask(k)):Object.values(tasks).filter(a=>!a.page&&recallMap[a.key]===recallMap[k]),i=items.indexOf(t)+1
 const tag=hasSound(t)?'На слух':t.model?'Самопроверка':t.kind?'Самостоятельно':'Проверка гипотезы'
 const sub=st.done?'Разобрано':get('draft.'+k)?'Черновик':st.repeat?'Повтор':'В работе'
 root.id='exercise-'+k
 if(k==='e107'&&!st.done&&!get('draft.e107')&&!state('e401')?.done&&!root.dataset.uncover){
  root.innerHTML='<h3 tabindex="-1">Другая встреча</h3><p>Сначала попробуйте попрощаться в задании выше. Среди вариантов следующего вопроса есть подсказка к нему.</p>'+btn('data-uncover','Открыть второй вопрос отдельно','outline')
  root.querySelector('[data-uncover]').onclick=ev=>{ev.stopPropagation();root.dataset.uncover='1';showTask(root,true)}
  return
 }
 root.innerHTML=`<div class="tag">${tag} · №${i} из ${items.length} <span class="state14">${sub}</span></div>
 <h3 tabindex="-1">${esc(t.title)}</h3>
 ${num>1?'<p class="fine">Запись '+(n+1)+' из '+num+'</p>':''}
 ${hasSound(t)?s(u?.t||t.sound||t.model,'Слушать',key)+'<p class="heard fine" role="status">'+(st.done?'':heard?'Запись уже прозвучала. Можно ответить.':'Сначала дослушайте запись до конца.')+'</p>':''}
 <div class="answer14"></div>`
 if(st.done){
  showResult14(root,t,st,u)
  if(k==='e401'){
   const next=main.querySelector('[data-test="e107"]')
   if(next?.querySelector('[data-uncover]'))showTask(next)
  }
 }
 else if(unlocked)revealInput(root)
 if(bring)focus(root.querySelector('.result')||root.querySelector('.listen, input, textarea, button:not(:disabled)'))
}
function showResult14(root,t,st,u){
 const k=t.key,n=st.n,own=st.text?'<p>Ваш ответ — <bdi>'+esc(st.text)+'</bdi></p>':''
 let html=''
 if(t.model){
  const model=t.kind==='reflect'?'<p>'+t.model+'</p>'+(t.sample?s(t.sample,'Сопоставить с записью'):''):(t.listenFirst?'':sounds(...[t.model].flat()))+`<p>${t.check}</p><p><b>Теперь измените условие.</b> ${t.again}</p>`
  html=`<div class="result" tabindex="-1"><b>${st.help||st.aided?'Самопроверка с опорой':'Сравните со своим ответом'}</b>${own}${model}</div>`
  if(!st.help)html+=st.rating?`<p class="fine">Ваша отметка · ${esc(st.rating)}</p>`:btn('data-rate="1"','Получилось','outline')+btn('data-rate="2"','Ещё потренируюсь','outline')
 }else{
  const right=u?.right||t.answers?.[0]||t.opts?.[0],i=st.i
  const ok=!st.help&&(t.kind==='write'?writtenCorrect(t,st.text||''):t.opts[i]===right)
  let why=t.kind==='write'||u?t.why:t.feedback[st.help?0:i]
  html=`<div class="result ${ok?'yes':'wrong14'}" tabindex="-1" role="status"><b>${st.help?'Разбор с помощью':ok?(st.aided?'Верно с подсказкой':'Верно'):'Пока неверно'}</b>
  ${own||(!st.help&&!ok?'<p>Ваш выбор — '+esc(t.opts[i])+'.</p>':'')}
  <p>${u?'Прозвучало':ok?'Подходит':'Верный вариант'} — <b>${esc(right)}</b>.</p><p>${!ok&&t.fail?esc(t.fail)+' ':''}${why||''}</p>
  ${u?s(u.t,'Сравнить ещё раз'):''}</div>`
  if(!ok)html+=btn('data-retry','Попробовать ещё раз','primary')
 }
 if(n+1<(t.units?.length||1))html+=btn('data-more','Следующая запись →','primary')
 else if((t.units?.length||1)>1||t.model||!html.includes('data-retry'))html+=btn('data-reset','Повторить для тренировки','outline')
 else {
  root.querySelector('.state14').textContent=st.help?'С помощью':'Нужна поправка'
  if(!st.repeat)html+='<p class="fine">Первая попытка сохранена. Можно исправить ответ.</p>'
 }
 if(st.repeat)html+='<p class="fine">Знакомое задание. Первая попытка сохранена.</p>'
 root.querySelector('.answer14').innerHTML=html
}
function revealInput(root){
 const k=root.dataset.test,t=tasks[k],st=state(k)||{n:0},n=st.n,key=k+'.'+n,box=root.querySelector('.answer14')
 if(st.done||box.children.length||hasSound(t)&&!get('heard.'+key))return
 if(hasSound(t))root.querySelector('.heard').textContent='Запись прозвучала. Теперь можно ответить.'
 const draft=get('draft.'+k,''),aid=get('aid.'+key)
 let html=t.bank?'<p class="note">Карточки · <b lang="de">'+esc(t.bank)+'</b></p>':''
 if(t.opts){
  const order=pageOrder[key]??=shuffled(t.opts.map((_,i)=>i))
  html+='<p class="fine">Выберите вариант или впишите его в поле.</p>'+order.map(i=>btn('data-answer="'+i+'" aria-pressed="'+(t.opts[i]===draft)+'"',esc(t.opts[i]),'choice')).join('')
 }
 html+=t.model?`<label>Ваш ответ <span class="fine">· можно ответить вслух</span><textarea rows="2" maxlength="1600" data-input placeholder="Запишите мысль по желанию">${esc(draft)}</textarea></label><p class="fine">Оцените себя по образцу. Микрофон не используется.</p>${btn('data-spoke','Я ответил(а) · сравнить','primary')}`:
 `<label>Ваш ответ${t.sensitive?' · учитывайте регистр':''}<input data-input maxlength="1600" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(draft)}"></label>${btn('data-check','Проверить','primary')}`
 html+=`<div class="draftMsg fine" role="status">${draft?(ram===null?'Черновик сохранён.':'Черновик доступен только до закрытия вкладки.'):''}</div>
 <div class="aid14">${btn('data-help','Подсказка Базье')+btn('data-ai','Вопрос для ИИ')}</div>
 <div class="hint14" role="status">${aid?hintHTML(t):''}</div>`
 box.innerHTML=html
 const f=box.querySelector('[data-input]')
 f.dataset.base=draft
 f.oninput=()=>saveDraft(root)
 f.onkeydown=e=>{if(!t.model&&e.key==='Enter'&&!e.isComposing){e.preventDefault();box.querySelector('[data-check]').click()}}
}
function hintHTML(t){return '<b>Базье предлагает опыт</b><p>'+hintFor(t)+'</p><small>Помощь отмечена. Проверьте свою гипотезу самостоятельно.</small>'}
function saveDraft(root){
 const f=root.querySelector('[data-input]'),k='draft.'+root.dataset.test,latest=get(k,'')
 if(f.dataset.base!==latest||root.querySelector('[data-conflict]')){conflict14(root,latest);return}
 const value=f.value,base=f.dataset.base,task=root.dataset.test,before=JSON.stringify(state(task))
 f.dataset.base=value
 root.querySelector('.draftMsg').textContent='Сохранение…'
 transact(()=>{
  const latest=get(k,'')
  if((latest!==base&&latest!==value)||JSON.stringify(state(task))!==before||state(task)?.done){
   if(root.isConnected)conflict14(root,latest)
   return
  }
  set(k,value)
  if(f.isConnected&&f.value===value&&!root.querySelector('[data-conflict]'))
   root.querySelector('.draftMsg').textContent=ram===null?'Черновик сохранён.':'Черновик доступен только до закрытия вкладки.'
 },{[k]:value})
 for(const b of root.querySelectorAll('[data-answer]'))b.setAttribute('aria-pressed',String(b.textContent===f.value))
 root.querySelector('.state14').textContent=f.value?'Черновик':'В работе'
}
function conflict14(root,other){
 const msg=root.querySelector('.draftMsg'),f=root.querySelector('[data-input]')
 msg.innerHTML='<div data-conflict role="alert">В другой вкладке есть изменения. Сохранённый текст — '+esc(other||'пусто')+'<div>'+btn('data-take','Принять сохранённый','outline')+btn('data-keep','Сохранить мой','outline')+'</div></div>'
 msg.dataset.other=other
}
function checkConflict(){
 const x=$('[data-conflict] button');if(x){focus(x);return true}return false
}
function syncDrafts(changed){
 for(const f of $$('main [data-input]')){
  const root=f.closest('.test'),k=root.dataset.test,key='draft.'+k
  if(!changed(key))continue
  const latest=get(key,'')
  if(latest===f.value){f.dataset.base=latest;continue}
  if(document.activeElement===f||root.querySelector('[data-conflict]'))conflict14(root,latest)
  else showTask(root)
 }
}
window.addEventListener('beforeunload',e=>{if($('[data-conflict]')){e.preventDefault();e.returnValue=''}})
function handleTask(root,b){
 if(!exclusive){
  const expected=JSON.stringify(state(root.dataset.test))
  // На время записи фиксируется именно отправленный текст. Ученик
  // по-прежнему может работать с другими заданиями и во второй вкладке.
  const field=root.querySelector('[data-input]'),check='check'in b.dataset||'spoke'in b.dataset
  const holds=check?[...root.querySelectorAll('button:not(:disabled)')]:[]
  if(check&&field){
   if(field.readOnly)return
   field.readOnly=true
   root.setAttribute('aria-busy','true')
   holds.forEach(x=>x.disabled=true)
  }
  return transact(()=>{
   if(!root.isConnected||!b.isConnected)return
   if(expected!==JSON.stringify(state(root.dataset.test))){
    const f=root.querySelector('[data-input]'),other=get('draft.'+root.dataset.test,'')
    if(f&&f.value!==other)conflict14(root,other)
    else showTask(root,true)
    return
   }
   handleTask(root,b)
  }).finally(()=>{
   if(check&&field){
    field.readOnly=false
    root.removeAttribute('aria-busy')
    holds.forEach(x=>x.disabled=false)
   }
  })
 }
 const k=root.dataset.test,t=tasks[k],st=state(k)||{n:0},n=st.n,unit=round(t,n),d=b.dataset,key=k+'.'+n
 if(preview)return
 const f=root.querySelector('[data-input]'),message=root.querySelector('.draftMsg')
 if('take'in d||'keep'in d){
  const other=get('draft.'+k,'')
  if(message.dataset.other!==other){conflict14(root,other);return}
  if('keep'in d){
   if(st.done){message.innerHTML='<p>Ответ уже проверен в другой вкладке. Скопируйте свой текст перед переходом к разбору.</p><div data-conflict>'+btn('data-take','К разбору')+'</div>';return}
   set('draft.'+k,f.value)
  }
  showTask(root,true);return
 }
 if(checkConflict())return
 if('more'in d||'retry'in d||'reset'in d){
  if(!st.done)return
  const more='more'in d,retry='retry'in d,next=more?n+1:retry?n:0
  if(next>=(t.units?.length||1))return
  const fields={['step.'+k]:{n:next,repeat:!!st.repeat||!more},['draft.'+k]:''}
  if(!more)for(let j=0;j<(t.units?.length||1);j++){
   if(retry&&j!==n)continue
   if(hasSound(t))fields['heard.'+k+'.'+j]=0
   fields['aid.'+k+'.'+j]=0
  }
  updateHistory(fields)
 }else if(d.rate){
  if(!st.done||!t.model)return
  st.rating=d.rate==='1'?'Получилось':'Ещё потренируюсь';updateHistory({['step.'+k]:st,...eventRow('rate',k,n,{rating:st.rating})})
 }else{
  if(st.done||!f||hasSound(t)&&!get('heard.'+key))return
  if(f.dataset.base!==get('draft.'+k,'')){conflict14(root,get('draft.'+k,''));return}
  if('answer'in d){f.value=t.opts[+d.answer];saveDraft(root);focus(root.querySelector('[data-check]'));return}
  if('help'in d||'ai'in d){
   const ai='ai'in d
   updateHistory({['aid.'+key]:1,...eventRow(ai?'ai':'hint',k,n)})
   const box=root.querySelector('.hint14')
   box.innerHTML=hintHTML(t)
   if(ai){
    showPopup('Вопрос внешнему ИИ',`<p>По желанию скопируйте запрос. Учебник ничего не отправляет. Ответы и история в текст не включены.</p><textarea id="prompt14" rows="8" readonly>${esc(aiPrompt(t))}</textarea>${btn('id="copy14"','Скопировать вопрос','primary')}<p class="fine" id="copied" role="status"></p>${btn('data-cancelhistory','Вернуться к своей попытке','outline')}`)
    $('#copy14').onclick=async()=>{const x=$('#prompt14');x.select();let ok=false;try{await navigator.clipboard.writeText(x.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}$('#copied').textContent=ok?'Вопрос скопирован.':'Текст выделен. Скопируйте его сочетанием Ctrl+C.'}
   }else{box.tabIndex=-1;focus(box)}
   return
  }
  if(!('check'in d||'spoke'in d))return
  const text=f.value.trim(),aided=!!get('aid.'+key)
  let i=0
  const invalid=m=>{message.innerHTML='<b class="error14">'+esc(m)+'</b>';focus(f)}
  if(!t.model&&!text)return invalid('Сначала введите ответ. Пустое поле не считается попыткой.')
  if(t.kind==='write'&&!writtenCorrect(t,text)){
   const compact=text.replace(/[\s,·.\-–—]+/gu,'')
   if(!compact)return invalid('Добавьте сам ответ. Разделители не считаются попыткой.')
   const needed={e403:3,e404:3,e205:2,e206:2,e207:2,e208:4,e229:2,e234:2,e235:2,e238:2,e239:2}[k]
   if(needed){
    const num=/^[0-9]+$/.test(compact)
    const count=num?compact.length:[229,238,239].includes(+k.slice(1))?text.trim().split(/[\s,·.\-–—]+/u).filter(Boolean).length:Math.floor(compact.length/2)
    if(count<needed)return invalid('Ответ пока неполный. Нужно частей — '+needed+'. Закончите ряд и проверьте ещё раз.')
   }
   if(['e202','e237','e226'].includes(k)&&compact.length===1)return invalid('Нужно две буквы. Добавьте вторую и повторите проверку.')
  }
  if(t.opts){
   i=t.opts.findIndex(o=>textValue(o)===textValue(text))
   if(i<0&&!t.sensitive){
    const simplify=v=>textValue(v).toLocaleLowerCase('de').replace(/[.!?]+$/u,'')
    const match=t.opts.map((o,j)=>simplify(o)===simplify(text)?j:-1).filter(x=>x>=0)
    if(match.length===1)i=match[0]
   }
   if(i<0&&['e15','e26','e31','e33'].includes(k)){
    const seq=v=>textValue(v).toLowerCase().match(/^([mn][ai])(?:\s*[·\-–—]\s*|\s*)([mn][ai])$/u)?.slice(1).join('')
    const pair=seq(text)
    if(pair)i=t.opts.findIndex(o=>seq(o)===pair)
   }
   if(i<0)return invalid('Укажите один из вариантов целиком. Можно нажать на него.')
  }
  const ok=!t.model&&(t.kind==='write'?writtenCorrect(t,text):t.opts[i]===(unit?.right||t.opts[0]))
  const repeat=!!st.repeat||prior(k,n).length>0
  updateHistory({['step.'+k]:{n,repeat,done:true,i,help:false,aided,text},['draft.'+k]:f.value,
   ...eventRow(t.model?'spoken':'choice',k,n,{text,i,ok,aided,repeat,track:unit?.t||t.sound||''})})
 }
 stop();showTask(root,true)
}

