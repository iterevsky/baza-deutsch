/* Реплики и пять историй. Границы фрагментов указаны в реестре. */
const rows13={
 C:['Привет!','Доброе утро.','Привет!','Добрый день.','Добрый вечер.','Привет, мама!','Мама?','Да?','Ну как дела?','Хорошо, спасибо.','А у тебя?','Очень хорошо, спасибо.','Заходи.','Хорошо, что ты здесь.','Простите, что Вы сказали?','Ещё раз, пожалуйста.','Чуть медленнее, пожалуйста.','Большое спасибо.','С удовольствием. Здесь можно ответить так на благодарность.','Пока.','До встречи. Ещё увидимся сегодня.','До завтра!','Да, до завтра.','До свидания.'],
 E:['Добро пожаловать в мастерскую.','Дверь открыта.','Заходите же.','Слышите?','На улице дождь.','Внутри тепло.','На столе лежит книга.','Хотите её увидеть?','Вот первая страница.','Одно слово Вы уже знаете.','Мама?','Всего четыре буквы.','И два слога.','Прислушайтесь ещё раз.','Мама?','Теперь Ваша очередь.','Замечательно.','На сегодня хватит.','До завтра!','Уже предвкушаю нашу встречу.'],
 G:['Доброе утро! Как хорошо, что Вы здесь.','Как у Вас сегодня дела?','Хотите кофе или предпочитаете чай?','Вот Ваше место.','Сейчас начнём.','Взгляните в окно.','Видите маленький сад внизу?','На скамейке лежит красная книга.','А прямо посередине книги сидит кошка.','Она, конечно, не читает. Она спит.','Перерыв закончился.','Откройте, пожалуйста, книгу.','Рассмотрите первый рисунок.','Что Вы видите?','Дверь, окно и стол.','На сегодня всё.','Большое спасибо за участие.','У Вас завтра снова будет время?','Встречаемся в десять перед мастерской.','Хорошего Вам вечера!']
}
function voiceRow(group,a,b){
 const keys=Array.from({length:b-a+1},(_,i)=>group+String(i+a).padStart(2,'0'))
 return `<div class="phrases13">${keys.map((k,i)=>`<div>${s(k)}<div>${rows13[group][i+a-1]}</div></div>`).join('')}</div>${sounds([keys,'Повторить ряд с паузами'])}`
}
function conversation13(){
 return `<h2>Разговорник</h2><p>Выберите одну ситуацию. Закройте пояснения и произнесите по памяти слова одного собеседника. Включите ответ другого. Там, где услышите знакомое слово с новой интонацией, попробуйте воспроизвести оба варианта.</p>`+[
 ['Как поздороваться',1,5,'Скажите другу «Привет!». При первой встрече днём подойдёт Guten Tag. Сравните два варианта Hallo!'],
 ['Кого зовут?',6,8,'Сначала позовите, затем отзовитесь из другой комнаты.'],
 ['Как дела?',9,12,'Обратите внимание на паузу для встречного вопроса. Вы на «ты».'],
 ['Гость у двери',13,14,'Так приглашают знакомого, с которым на «ты». Для вежливой формы послушайте начало рассказа о мастерской.'],
 ['Переспросить и поблагодарить',15,19,'Если речь быстрая, попросите говорить медленнее. Затем поблагодарите.'],
 ['Попрощаться',20,24,'Вы увидитесь завтра? Выберите короткий обмен репликами. Как попрощаться с незнакомым человеком?']
 ].map(([t,a,b,h])=>aside(t,'<p>'+h+'</p>'+voiceRow('C',a,b))).join('')
}
function stories(){
 const data=[
 ['story','В мастерской','Сколько раз рассказчик произносит знакомое слово «мама»?','Дважды. На столе книга. После второго вопроса рассказчик передаёт слово Вам. Попробуйте вовремя произнести Mama.','E',1,20],
 ['scene1','Утро','Прислушайтесь к вопросу о напитках. Удалось ли узнать хотя бы слово, похожее на русское «кофе»?','Гостю предлагают '+de('Kaffee')+' — кофе или '+de('Tee')+' — чай. Включите третий вопрос ещё раз. Если хотите чай, скажите '+de('Tee, bitte.')+' — «Чай, пожалуйста».','G',1,5],
 ['scene2','Книга в саду','Послушайте сначала одно слово. Затем сосчитайте, сколько раз оно звучит в рассказе.</p>'+sounds(['word_B','Слово для поиска'])+'<p>Отмечайте каждое совпадение пальцем.','Дважды звучит '+de('Buch')+' — книга. А кто на ней устроился? Кошка. Она спит прямо на книге. Найдите в записи слово '+de('Katze')+' и послушайте его отдельно в алфавите под буквой K.','G',6,10],
 ['scene3','После перерыва','Вспомните второе слово знакомого переспроса Wie bitte? Хлопните один раз, когда услышите знакомое bitte. Что просят сделать, узнайте из разбора.','Во второй фразе '+de('Bitte schlagen Sie das Buch auf.')+' просят открыть книгу. На первом рисунке дверь, окно и стол. Услышали знакомое '+de('Tür')+'?','G',11,15],
 ['scene4','Планы на завтра','Вспомните, как прощались у мастерской до завтра. Слышите ли знакомое слово о завтрашнем дне?','Базье услышал знакомое слово в вопросе '+de('Haben Sie morgen wieder Zeit?')+' — «У Вас завтра снова будет время?» Вслушайтесь в два фрагмента следующей фразы. '+de('Um zehn')+' значит «в десять», а '+de('vor der Werkstatt')+' — «перед мастерской». Включите четвёртую реплику ещё раз. Когда услышите время, коснитесь стола один раз, когда место — дважды.','G',16,20]]
 return `<p class="lead">Пять коротких историй об одном дне. Для начала поймайте на слух хотя бы одну деталь.</p><p>Прочтите вопрос под заголовком. Включите «Слушать целиком» в нужной истории и ответьте по-русски. Затем откройте текст и выберите одну фразу для подражания. В паузе повторите её в голос, сохраняя ритм.</p>
 ${sounds([data.map(x=>x[0]),'Пять историй подряд'])}
 ${data.map(([track,t,q,r,g,a,b],i)=>`<section class="story13"><div class="tag">История 0${i+1} · ${Math.round(info[track].seconds)} с</div><h2>${t}</h2><p>${q}</p>${free14('story'+i,track,'Слушать целиком','<p>'+r+'</p>'+aside('По фразам с переводом',voiceRow(g,a,b)))}</section>`).join('')}
 <p>Для следующей встречи выберите одну фразу, которая Вам особенно понравилась. Завтра попробуйте произнести её ещё до того, как заглянете в текст.</p>${nav('listen','К разговорнику и фонотеке','primary')}`
}
/* Тренировки без записи в журнал. Ответы закрыты до конца воспроизведения. */
const families13=[
 ['Первый слог',[1,2],'Где встретились губы — до гласного или после?'],
 ['Губы или язык?',[1,2,3,4],'Для m встречаются губы, для n язык поднимается за верхние зубы.'],
 ['Два хлопка',[8,9],'Что произошло между хлопками? В одном ряду меняется начало, в другом оно повторяется.'],
 ['Какой гласный?',[5,6,1,3],'Сравните начало, затем определите, где слышен долгий [iː].'],
 ['Два слога',[11,12,13,14,15,16,18,19,20],'Скажите первый слог шёпотом и удержите его. Сравните только второй.'],
 ['Три слога',[21,22,23,24],'Сначала запомните крайние слоги. При втором прослушивании найдите середину.']
]
function drill(){
 return `<p>Здесь можно тренироваться сколько угодно. После первого занятия выбирайте первый ряд, после второго — первые три. После третьего попробуйте все сочетания. Точка посередине строки отделяет один слог от другого.</p><p class="fine">Тренировка не меняет Вашу историю. В каждом ряду записи перемешаны.</p>
 <div class="row" id="groups13">${families13.map(([t],i)=>btn('data-family="'+i+'"',t,'outline')).join('')}</div>
 <div id="lab13"></div>`
}
let trial13
function new13(index=0){
 const board=!!$('[data-board]')
 const extra=$('#lab13[data-warmup]')?'warmup':$('#lab13[data-pair6]')?'pair6':''
 const rows=extra?shuffled(extra==='warmup'?['mo','mu']:['testMitteMiete','testMieteMitte']).map(k=>({k})):board?['M','N'].flatMap(letter=>shuffled(['letters','together']).map(k=>({k,letter}))):shuffled(families13[index][1]).map(n=>({k:'r'+n}))
 trial13={board,extra,index,rows,n:0,score:0};show13()
}
function show13(){
 const root=$('#lab13'),t=trial13
 if(!root||!t)return
 stop()
 if(t.extra&&preview){root.innerHTML='<p class="fine">Для разминки выберите «Учиться отсюда».</p>';return}
 if(t.board&&preview){root.innerHTML='<p class="fine">Чтобы услышать просьбы в случайном порядке и ответить, выберите «Учиться отсюда».</p>';return}
 $$('[data-family]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.family)===t.index)))
 if(t.n>=t.rows.length){
  const outcome=t.extra==='warmup'?(t.score===t.rows.length?'Теперь послушайте пары. Если слоги по одному узнаются, а в паре меняются местами, отмечайте пальцем первый и второй слоги по очереди.':'Ещё раз сравните гласные по одному перед диктантом.'):t.extra==='pair6'?'На первой и второй записях слова шли в разном порядке. Следите за первым гласным каждого слова.':''
  root.innerHTML=`<div class="action"><h3 tabindex="-1">${t.extra?'Разминка закончена':'Ряд пройден'}</h3><p>Верных ответов с первой попытки — ${t.score} из ${t.rows.length}. ${t.extra?outcome+' Результат в журнал не записывается.':t.board?'Вы проверили, как поняли просьбу. Произношение оцените по образцу.':'Попробуйте ещё раз или выберите другой ряд.'}</p>${btn('data-fresh13','Перемешать и повторить','outline')}</div>`
  focus(root.querySelector('h3'));return
 }
 const u=t.rows[t.n],correct=t.board?(u.k==='letters'?'Назвать буквы':'Слить в слог'):info[u.k].label
 if(t.board) $('.chalk').textContent=u.letter+' I'
 const options=t.extra?shuffled(t.rows.map(r=>info[r.k].label)):t.board?['Назвать буквы','Слить в слог']:shuffled([correct,...shuffled(families13[t.index][1].filter(n=>'r'+n!==u.k)).slice(0,3).map(n=>info['r'+n].label)])
 Object.assign(t,{options,correct,heard:false,replied:false})
 root.innerHTML=`<div class="resultBox"><div class="tag">Проба ${t.n+1} из ${t.rows.length}</div>
 <h3>${t.extra==='warmup'?'Какой слог прозвучал?':t.extra==='pair6'?'В каком порядке прозвучали слова?':t.board?'Как прочитать <span lang="de">'+u.letter+' I</span>?':'Какой вариант прозвучал?'}</h3>
 ${s(u.k,t.board?'Слушать просьбу':'Слушать','drill.0')}
 <p class="fine" id="ready13" role="status">Дослушайте до конца.</p>
 <div hidden class="row options13"></div>
 <div class="check13" hidden><label>Ваш ответ<input class="drillInput" maxlength="50" autocomplete="off" spellcheck="false" disabled></label>
 ${btn('data-verify13 disabled','Проверить','primary')}</div><div id="response13" role="status"></div></div>`
}
function labHeard(track){
 const t=trial13
 if(!t||t.rows[t.n]?.k!==track||t.replied||!$('#ready13'))return
 if(!t.heard)$('.options13').innerHTML=t.options.map((v,i)=>btn('data-choice13="'+i+'"',v,'outline')).join('')
 t.heard=true;$('.options13').hidden=false
 $('.check13').hidden=false
 $$('[data-choice13],.check13 input,[data-verify13]').forEach(b=>b.disabled=false)
 $('#ready13').textContent=t.extra==='warmup'?'Впишите слог целиком или выберите его на карточке. Нажмите «Проверить».':t.extra==='pair6'?'Введите оба слова через пробел или выберите пару. Нажмите «Проверить».':t.board?'Скажите вслух. Введите действие или выберите кнопку и проверьте ответ.':'Введите услышанное или выберите кнопку, затем нажмите «Проверить». Слоги можно разделить пробелом.'
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('#main button')
 if(!b||b.disabled)return
 const d=b.dataset,t=trial13
 if('family'in d){new13(+d.family);focus($('#lab13 [data-play]'));return}
 if(!t||!$('#lab13'))return
 if('fresh13'in d||'next13'in d){
  if('fresh13'in d)new13(t.index)
  else{t.n++;show13()}
  const next=$('#lab13 [data-play]')
  if(next){focus(next);if(t.board)$('.pic13').scrollIntoView({block:'start'})}
  return
 }
 if('retry13'in d&&t.replied){show13();focus($('#lab13 [data-play]'));return}
 if(!t.heard||t.replied)return
 const f=$('.check13 input')
 if('choice13'in d){
  f.value=t.options[+d.choice13];f.dispatchEvent(new Event('input',{bubbles:true}));focus(f);return
 }
 if(!('verify13'in d))return
 const u=t.rows[t.n],answer=t.options.find(x=>normal13(x)===normal13(f.value))
 if(!answer){
  $('#response13').textContent='Укажите один вариант целиком. Можно нажать кнопку с нужной надписью.'
  focus(f);return
 }
 stop();t.replied=true
 const ok=t.correct===answer
 if(ok&&!u.attempted)t.score++
 u.attempted=true
 $$('[data-choice13],.check13 input,[data-verify13]').forEach(x=>x.disabled=true)
 $('#ready13').textContent='Ваш ответ — '+answer+'.'
 const sample=t.board?(u.k==='letters'?u.letter+'I':u.letter.toLowerCase()+'i'):u.k
 const tip=t.extra==='warmup'
  ? (u.k==='mo'?'После [m] слышен долгий [oː]. Сравните с [uː] в mu. У [oː] просвет между губами обычно шире.':'После [m] слышен долгий [uː]. Сравните с [oː] в mo. Для [uː] приподнимите заднюю часть языка и чуть сузьте просвет между губами.')
  :t.extra==='pair6'
  ? (u.k==='testMitteMiete'?'До [t] в первом слове слышен короткий [ɪ] — Mitte. Во втором до [t] звучит долгий [iː] — Miete.':'До [t] в первом слове слышен долгий [iː] — Miete. Во втором до [t] звучит короткий [ɪ] — Mitte.')
  :t.board?(u.k==='letters'?'В конце прозвучало einzeln. Названия букв звучат по очереди.':'Слово zusammen приглашает произнести один слог. Начните сразу с согласного.'):families13[t.index][2]
 $('#response13').innerHTML=`<div class="note"><b>${ok?'Верно.':'Пока неверно. Правильный ответ —'} ${t.correct}.</b><p>${tip}</p>${sounds([sample,'Образец · '+info[sample].label])}${ok?'':btn('data-retry13','Попробовать ещё раз','outline')}${btn('data-next13',t.n+1<t.rows.length?'Дальше →':'К результату','primary')}</div>`
 $('#response13').tabIndex=-1;focus($('#response13'))
})
function normal13(value){
 const v=textValue(value).toLowerCase()
 if(trial13.extra==='pair6')return v.replace(/\s*·\s*/g,' ').replace(/\s+/g,' ')
 if(trial13.extra==='warmup')return v
 return trial13.board?v:v.replace(/[ ·-]/g,'')
}
document.addEventListener('input',e=>{
 if(!e.target.matches('.check13 input'))return
 $$('[data-choice13]').forEach(b=>b.setAttribute('aria-pressed',String(normal13(b.textContent)===normal13(e.target.value))))
 $('#response13').textContent=''
})
document.addEventListener('keydown',e=>{
 if(e.target.matches('.check13 input')&&e.key==='Enter'&&!e.isComposing){e.preventDefault();$('[data-verify13]').click()}
})


/* Пример хранится только в разметке страницы. Записи из журнала не читаются. */
document.addEventListener('click',ev=>{
 const b=ev.target.closest('#mock13 [data-mock]')
 if(!b)return
 const a=b.dataset.mock
 const prompt=a==='ask'
 const accept=a==='replace'
 const snap=document.getElementById('mockText')
 snap.textContent=accept?'Камертон':'Камертон и дождь'
 document.getElementById('mockMsg').textContent=prompt?'Готовится замена заметки Базыча. Чтобы оставить дополнение про дождь, отмените её.':accept?'В примере остался только вчерашний текст. Перед заменой настоящей истории сохраните сегодняшнюю копию.':a==='cancel'?'Отмена сохранила дополнение про дождь.':'Попробуйте другой вариант.'
 const controls=document.getElementById('mockButtons')
 controls.innerHTML=prompt?'<button data-mock="cancel" class="outline">Отменить замену</button> <button data-mock="replace">Заменить в примере</button>':accept?'<button data-mock="again" class="outline">Вернуть пример к началу</button>':'<button data-mock="ask" class="outline">Примерить вчерашнюю копию</button>'
 controls.querySelector('button').focus({preventScroll:true})
})
function reply13(){
 const roles=[
 ['У двери','Знакомый увидел Вас. Ответьте в том же тоне.','C03',['C01'],'Улыбнитесь и скажите одно слово.'],
 ['Входите','Вас пригласили войти. Покажите, что Вы услышали и оценили приглашение.','C13',['C18'],'Поблагодарите за приглашение.'],
 ['Как дела?','У Вас всё хорошо. Поддержите разговор встречным вопросом.','C09',['C10','C11'],'Ответьте, поблагодарите и задайте ответный вопрос. Включите заключительную реплику собеседника.'],
 ['Слишком быстро','Представьте, что из-за шума Вы не разобрали слов. Попросите повторить.','C14',['C15','C16','C17'],'Достаточно любой одной из трёх просьб. Последнюю выбирают, когда хотелось бы, чтобы человек говорил помедленнее.'],
 ['Встречная просьба','Вы только что сказали «Заходи». Партнёр переспросил.','C15',['C13'],'Произнесите приглашение ещё раз, медленнее.'],
 ['Уже вечер','Вы договорились встретиться завтра. Подтвердите это на прощание.','C22',['C23'],'Можно также просто повторить услышанное.']
 ]
 return `<h2>Ваша реплика</h2><p>В шести разговорах Вам оставили место для ответа. Прочитайте ситуацию. Включите собеседника и ответьте ему вслух. Сравните свой вариант с одним из возможных ответов. Откройте разбор, когда дадите свой ответ.</p>${roles.map(([title,setup,k,ks,h],i)=>aside((i+1)+' · '+title,`<p>${setup}</p>${free14('role'+i,k,'Слушать собеседника',`<p>Вы услышали <b lang="de">${info[k].label}</b> — ${rows13.C[Number(k.slice(1))-1]}</p><p>${h}</p>${sounds(...ks)}${i===2?sounds(['C12','Ответ собеседника · Sehr gut, danke.']):''}`)}`)).join('')}`
}

