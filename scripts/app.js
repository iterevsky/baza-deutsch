/* Звучащий справочник. Ключи abc_* и word_* совпадают с реестром. */
;(function () {
'use strict'
// Символ, пример, перевод, имя буквы, чтение выделенной части, комментарий.
const entries = [
 ['A','Apfel','яблоко','aː','a','В имени буквы гласный долгий. В начале слова он короткий. Сравните с первым гласным в Äpfel — «яблоки».'],
 ['B','Buch','книга','beː','b','Мягко сомкните губы и откройте их прямо к гласному слова. Отдельный гласный из названия B сюда не переходит.'],
 ['C','Café','кафе','t͡seː','k','В Café начальный звук похож на «к», а в заимствованном City — «центр города» — на «с». Знак над é в Café пришёл вместе с французским словом.'],
 ['D','Danke!','спасибо','deː','d','В начале слова язык касается места у верхних зубов и отходит. Дальше сразу звучит «а». В середине фразы Вы можете увидеть это слово со строчной буквы — danke.'],
 ['E','Elefant','слон','eː','e','Первый гласный короче имени буквы E. Сильнее всего голос выделяет последний слог. Медленно повторите слово и прислушайтесь к обоим e.'],
 ['F','Fisch','рыба','ɛf','f','Название буквы заканчивается шумом воздуха у нижней губы и верхних зубов. С этого шума начинается слово. В конце три буквы sch передают один звук, похожий на «ш».'],
 ['G','Garten','сад','ɡeː','ɡ','Начало напоминает первый звук русского слова «газ». Не добавляйте между ним и следующим гласным окончание названия G.'],
 ['H','Haus','дом','haː','h','Начните с лёгкого выдоха через открытый рот. Избегайте грубого трения в горле. Сравните с Uhr — «часы», где у h нет отдельного звука.'],
 ['I','Insel','остров','iː','ɪ','В имени I слышен долгий гласный. В начале Insel гласный короче, а язык располагается немного ниже. Длина и само звучание изменились вместе.'],
 ['J','Jahr','год','jɔt','j','В начале слышен звук, похожий на русский «й». У согласного j здесь такое же начало, как у названия буквы J. Сравните со словом Yoga.'],
 ['K','Katze','кошка','kaː','k','Уловите выход воздуха после начального согласного. Для сравнения скажите только название K, затем первые мгновения слова.'],
 ['L','Licht','свет','ɛl','l','Название L заканчивается там, где начинается слово. Кончик языка прикасается к бугорку за верхними зубами, воздух проходит по бокам языка.'],
 ['M','Mama','мама','ɛm','m','Для имени M сначала приоткрывают рот, затем смыкают губы. В начале слова губы уже сомкнуты. В середине слова они встретятся ещё раз.'],
 ['N','Nase','нос','ɛn','n','Преграду создаёт кончик языка за верхними зубами. Губы можно оставить открытыми. Сравните первый звук с началом Mama.'],
 ['O','Ohr','ухо','oː','oː','Округлите губы и ровно удержите гласный. Буква h после o указывает на долготу. Отдельного выдоха, как в Haus, здесь нет.'],
 ['P','Pause','перерыв','peː','p','Сомкните губы. Для первого звука раскройте их с коротким выдохом. Сравните начало с Buch — «книга».'],
 ['Q','Quelle','источник','kuː','kv','Читайте выделенные Qu вместе. Сначала слышится звук, похожий на «к», за ним — на «в». Гласный из имени Q здесь не нужен.'],
 ['R','Regen','дождь','ɛʁ','ʁ','Прислушайтесь к началу. В немецком встречаются разные произношения r. Можно услышать и звук, образованный в глубине рта, и вибрацию кончика языка. Запись в скобках показывает один из вариантов.'],
 ['S','Sonne','солнце','ɛs','z','Название буквы заканчивается глухим шумом. В начале Sonne в Германии часто слышится звонкий звук, близкий русскому «з». Сравните с буквой Z в Zeit.'],
 ['T','Tisch','стол','teː','t','Сравните начало с Danke! У T после движения языка можно почувствовать короткий выдох. В конце слова sch читается как один звук.'],
 ['U','Uhr','часы','uː','uː','Губы округлены. Как в Ohr — «ухо», после гласного написана h. Она указывает на долготу гласного.'],
 ['V','Vater','отец','faʊ̯','f','Начало напоминает «ф», как в Fisch. В других словах, например в Virus — «вирус», буква v может передавать звук, близкий русскому «в».'],
 ['W','Wasser','вода','veː','v','Верхние зубы слегка касаются нижней губы. Начало звучит примерно как «в». Сравните с Vater, где начальный звук глухой.'],
 ['X','Xylophon','ксилофон','ɪks','ks','Послушайте конец названия X. В начале слова произнесите «кс» слитно, без гласного перед ним. Написание Xylofon тоже верно.'],
 ['Y','Yoga','йога','ˈʏpsilɔn','j','Название буквы — Ypsilon. В Yoga она звучит примерно как «й», а в Typ — «тип» — обозначает долгий гласный, как ü в Tür.'],
 ['Z','Zeit','время','t͡sɛt','t͡s','Начало звучит примерно как русское «ц». Произнесите его одним движением. В этом слове ei передаёт плавный переход от «а» к короткому «й».'],
 ['Ä','Äpfel','яблоки','ɛː','ɛ','В имени буквы гласный можно услышать долгим, в слове он короткий. Сравните Apfel — «яблоко» и Äpfel — «яблоки». Две точки здесь меняют и звучание, и число предметов.'],
 ['Ö','Öl','масло','øː','øː','Попробуйте произнести название E. Удерживая язык в этом положении, округлите губы. Сравните получившийся звук с первым звуком в Öl.'],
 ['Ü','Tür','дверь','yː','yː','Найдите ü в середине слова. Произнесите долгое «и», затем округлите губы, сохраняя положение языка. Послушайте, удалось ли приблизиться к гласному в Tür.'],
 ['ẞ','Straße','улица','ɛsˈt͡sɛt','s','Букву ß называют Eszett. В Straße после долгого гласного слышен глухой звук, близкий к «с». Если всё слово написано заглавными буквами, возможны STRAẞE и STRASSE.']
].map(([letter,word,ru,name,sound,hint],i)=>{
 const id=i<26?letter:['AE','OE','UE','SS'][i-26]
 const k='abc_'+id, w='word_'+id
 const glyph=letter+' '+letter.toLowerCase()
 const at=letter==='Ü'?1:letter==='ẞ'?4:0, count=letter==='Q'?2:1
 const marked=word.slice(0,at)+'<strong>'+word.slice(at,at+count)+'</strong>'+word.slice(at+count)
 return {letter,glyph,word,ru,name,sound,hint,k,w,at,count,marked,i}
})
const lookup=new Map(entries.flatMap(a=>[[a.letter,a],[a.letter.toLowerCase(),a]]))
const DE=t=>'<span lang="de">'+t+'</span>'
const available=k=>Object.hasOwn(info,k)&&!!mp3[k]
const present=ks=>(Array.isArray(ks)?ks:[ks]).every(available)
const play=(ks,label)=>present(ks)?s(ks,label):''
const nameButton=a=>play(a.k,'Имя буквы')
const wordButton=a=>play(a.w,'Слово целиком')
function key(a) {
 const pair=DE(a.glyph)
 const attrs='data-abc-letter="'+a.i+'" aria-label="Буква '+a.letter+'. Открыть пример'+(available(a.k)?' и послушать имя':'')+'" aria-controls="abcCards" aria-pressed="'+(a.letter==='M')+'" tabindex="'+(a.letter==='M'?0:-1)+'"'
 return available(a.k)?s(a.k,pair).replace('<button ','<button '+attrs+' '):'<button type="button" '+attrs+'>'+pair+'</button>'
}
function card(a) {
 const linked={A:'Ä',Ä:'A',C:'K',F:'V',H:'U',J:'Y',L:'M',M:'N',N:'M',O:'Ö',Ö:'O',P:'B',S:'Z',T:'D',U:'Ü',Ü:'U',V:'W',W:'V',Y:'J',Z:'S'}
 const b=lookup.get(linked[a.letter])
 const compare=b?play([a.w,b.w],DE(a.word+' · '+b.word)):''
 return `<section class="abcCard" data-abc-card="${a.i}" ${a.letter!=='M'?'hidden':''}>
 <div class="abcHead"><span class="abcLetter" lang="de">${a.glyph}</span>
 <div><span class="abcWord" lang="de">${a.marked}</span> <span class="abcRu">— ${a.ru}</span></div></div>
 <div class="abcPlay">${nameButton(a)}${wordButton(a)}${play([a.k,a.w],"Имя и слово")}</div>
 <p>${a.hint}</p>
 <p class="abcIPA" hidden>Имя буквы <b>[${a.name}]</b> · В выделенной части слова <b>[${a.sound}]</b></p>
 ${compare?'<div class="abcPlay"><small>Сравните на слух</small>'+compare+'</div>':''}</section>`
}
const groups=[[0,6],[6,12],[12,18],[18,24],[24,26],[26,30]]
function groupLine([start,end]){
 const row=entries.slice(start,end)
 return `<div class="abcGroup"><span lang="de">${row.map(a=>a.letter).join(' · ')}</span>
 <div class="abcPlay">${play(row.map(a=>a.k),'Буквы')}${play(row.flatMap(a=>[a.k,a.w]),'С примерами')}</div></div>`
}
function composer(){
 return `<details class="abcCompose"><summary>Как продиктовать слово по буквам</summary>
 <p>Сначала назовите четыре буквы в ${DE('Mama')}. Включите запись и сравните со словом целиком.</p>
 <div class="abcPlay">${play(['M','A','M','A'].map(l=>lookup.get(l).k),'По буквам')}${play(lookup.get('M').w,DE('Mama'))}</div>
 <label for="abcInput"><b>Попробуйте своё слово</b></label>
 <p class="fine" id="abcLimit">До 16 немецких букв подряд. Можно печатать на латинице или воспользоваться кнопками. Текст исчезнет при выходе из справочника.</p>
 <input type="text" id="abcInput" aria-describedby="abcLimit" lang="de" placeholder="Mama" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
 <div class="abcPad" role="group" aria-label="Клавиши для набора букв" lang="de">${[...'abcdefghijklmnopqrstuvwxyzäöüßÄÖÜẞ'].map(l=>'<button type="button" data-abc-type="'+l+'">'+l+'</button>').join('')}</div>
 <div class="abcPlay"><button type="button" class="outline" data-abc-back>Стереть букву</button><button type="button" data-abc-clear>Очистить поле</button></div>
 <p class="fine" id="abcFeedback" role="status">Наберите слово. Прозвучат имена букв с паузами.</p>
 <div class="abcOwn">${s('abc_M', 'Назвать по буквам').replace('<button ','<button disabled ')}</div>
 </details>`
}
function updateInput(root){
 const field=root.querySelector('#abcInput')
 const str=field.value.normalize('NFC'), ls=Array.from(str)
 const list=ls.map(g=>lookup.get(g)?.k)
 const error=ls.length>16?'В строке больше 16 букв. Сократите её для прослушивания.':
  ls.length===0?'Наберите слово. Прозвучат имена букв с паузами.':
  list.includes(undefined)?'Проверьте знак на месте '+(list.indexOf(undefined)+1)+'. Здесь подходят только буквы с панели. Русские и латинские знаки могут выглядеть одинаково.':
  !present(list)?'Для одной из этих букв пока нет записи.':''
 const b=root.querySelector('.abcOwn [data-play]')
 audioMap[b.dataset.play].track=error?'abc_M':list
 b.disabled=!!error
 root.querySelector('#abcFeedback').textContent=error||ls.join(' · ')
}
function adjustInput(root,b){
 const f=root.querySelector('#abcInput')
 const start=f.selectionStart,end=f.selectionEnd,op=b.dataset.abcType
 if(b.hasAttribute('data-abc-clear'))f.value=''
 else if(op)f.setRangeText(op,start,end,'end')
 else if(end!==start||start>0)f.setRangeText('',start===end?start-Array.from(f.value.slice(0,start)).pop().length:start,end,'end')
 updateInput(root)
}

const quizStates=new WeakMap()
const quizLetters=wide=>entries.filter(a=>(wide||'MANI'.includes(a.letter))&&available(a.k))
function quiz(){
 if(quizLetters(false).length<2)return ''
 return `<div class="abcQuiz">
 <h2>Узнайте букву по имени</h2>
 <p>Назовите букву про себя, затем введите её или выберите кнопку и нажмите «Проверить». Это тренировка, ответы не попадают в журнал.</p>
 <label class="abcCheckbox"><input type="checkbox" id="abcAll">Весь алфавит вместо M, A, N, I</label>
 <div class="abcRound">${newRound(false)}</div>
 </div>`
}
function newRound(wide,last){
 const pool=quizLetters(wide)
 const a=shuffled(pool.filter(x=>x!==last))[0]
 const eligible=pool.filter(b=>a!==b&&!['EÄ','ÄE'].includes(a.letter+b.letter))
 const opts=shuffled([a,...shuffled(eligible).slice(0,2)])
 return `<div class="abcPlay">${s(a.k,'Слушать букву','abc.0')}<button type="button" data-abc-another>Другая буква →</button></div>
 <p class="fine abcHeard" aria-live="polite">Дослушайте запись до конца.</p>
 <div class="abcAnswers" hidden role="group" aria-label="Выберите подходящую букву">${opts.map(u=>'<button type="button" class="outline" lang="de" disabled data-abc-option="'+u.i+'">'+u.glyph+'</button>').join('')}</div>
 <div class="abcCheck" hidden><label>Ваша буква<input class="drillInput" maxlength="8" lang="de" autocomplete="off" spellcheck="false" disabled></label>
 <button class="primary" data-abc-check disabled>Проверить</button></div>
 <div class="abcReply" aria-live="polite"></div>`
}
function correctOf(q){
 const b=q.querySelector('.abcRound .abcPlay [data-play]')
 return entries.find(x=>x.k===audioMap[b.dataset.play].track)
}
function nextRound(q,focus){
 const wide=q.querySelector('#abcAll').checked, slot=q.querySelector('.abcRound')
 const previous=correctOf(q)
 // Освобождаем динамические кнопки прежней попытки.
 slot.querySelectorAll('[data-play]').forEach(b=>delete audioMap[b.dataset.play])
 slot.innerHTML=newRound(wide,previous)
 quizStates.delete(q)
 if(focus)slot.querySelector('button').focus()
}
window.abcHeard=function (track) {
 const q=document.querySelector('#deAlphabet .abcQuiz')
 if(!q||track!==correctOf(q).k||quizStates.get(q)==='solved')return
 quizStates.set(q,'heard')
 q.querySelector('.abcAnswers').hidden=false;q.querySelector('.abcHeard').textContent='Введите букву или выберите кнопку и нажмите «Проверить».'
 q.querySelector('.abcCheck').hidden=false
 q.querySelectorAll('[data-abc-option],.drillInput,[data-abc-check]').forEach(b=>b.disabled=false)
}
function answer(q,b){
 if(quizStates.get(q)!=='heard')return
 stop()
 const field=q.querySelector('.drillInput'),chosen=lookup.get(field.value.normalize('NFC').trim()),right=correctOf(q)
 if(!chosen||!q.querySelector('[data-abc-option="'+chosen.i+'"]')){
  q.querySelector('.abcReply').textContent='Введите одну из предложенных букв или нажмите на её кнопку.'
  focus(field);return
 }
 const match=right===chosen, feedback=q.querySelector('.abcReply')
 feedback.querySelectorAll('[data-play]').forEach(n=>delete audioMap[n.dataset.play])
 q.querySelector('.abcHeard').textContent=match?'Буква узнана.':'Послушайте ещё раз, затем повторите выбор.'
 if(match){
  quizStates.set(q,'solved')
  feedback.innerHTML=`<p><b>Верно.</b> Это ${DE(right.glyph)}. Сравните имя буквы со словом ${DE(right.word)} — ${right.ru}.</p>
  <div class="abcPlay">${play([right.k,right.w],'Имя и слово')}<button type="button" class="outline" data-abc-another>Продолжить →</button></div>`
 }else{
  quizStates.set(q,'compare')
  const marker=right.letter+chosen.letter
  const reason=['MN','NM'].includes(marker)?'Слушайте конец имени. Если Вы произнесёте его вслед за голосом, для M сомкнутся губы, а для N поднимется кончик языка.':
   ['VW','WV'].includes(marker)?'В названии V слышен переход от «а» к «у», название W заканчивается звуком, похожим на долгий «э».':
    'Включите по очереди свой вариант и задание. Сравните начало и конец двух имён.'
  feedback.innerHTML=`<p><b>Пока неверно. Вы выбрали ${DE(chosen.letter)}.</b> ${reason}</p>
   <div class="abcPlay">${play(chosen.k,'Ваш вариант')}${s(right.k,'Задание ещё раз','abc.0')}</div>`
 }
 feedback.tabIndex=-1
 feedback.focus({preventScroll:true})
 if(feedback.getBoundingClientRect().bottom>innerHeight-115)feedback.scrollIntoView({block:'center'})
 q.querySelectorAll('[data-abc-option],.drillInput,[data-abc-check]').forEach(n=>n.disabled=true)
}
function select(root,b) {
 root.querySelectorAll('[data-abc-letter]').forEach(n=>{
  n.setAttribute('aria-pressed',String(n===b))
  n.tabIndex=n===b?0:-1
 })
 root.querySelectorAll('[data-abc-card]').forEach(card=>card.hidden=card.dataset.abcCard!==b.dataset.abcLetter)
 const a=entries[+b.dataset.abcLetter]
 root.querySelector('#abcNote').textContent=a.glyph+'. Слово '+a.word+' — '+a.ru+'.'
}
function sources(){
 const link=(n,label)=>'<a target="_blank" rel="noopener noreferrer" href="https://grammis.ids-mannheim.de/'+n+'">'+label+'</a>'
 return `<details><summary>По каким источникам проверить чтение</summary>
 <p>В справочнике Института немецкого языка (IDS) можно ${link('fragen/3060','услышать названия букв A–Z')} и сопоставить ${link('rechtschreibung/6144','строчные и заглавные формы')}. Для ссылок нужен интернет. Все примеры выше открываются в самой книге.</p>
 <p>В официальных правилах см. таблицы ${link('rechtschreibung/6145','гласных')} и ${link('rechtschreibung/6150','согласных')}. У заимствований есть особенности. Сравните ${link('rechtschreibung/6151','C в City и Y в Yoga')} с ${link('rechtschreibung/6147','y в Typ')}. Написания ${DE('Straße, STRASSE, STRAẞE')} объясняет ${link('rechtschreibung/6180','§ 25')}.</p>
 </details>`
}
window.alphabet=function (){
 const noNames=entries.filter(a=>!available(a.k))
 const noWords=entries.filter(a=>!available(a.w))
 return `<div id="deAlphabet">
 <p>В немецком письме есть 26 букв от A до Z, ещё три буквы с двумя точками — ${DE('Ä, Ö, Ü')} — и особая буква ${DE('ß')}. Точки обозначают умлаут. Слово ${DE('Apfel')} означает «яблоко», а ${DE('Äpfel')} — «яблоки».</p>
 <p>Нажмите на букву, чтобы услышать её имя. Под таблицей появится пример. В первых трёх занятиях мы подробно изучим <b>M, A, N, I</b>.</p>
 ${noNames.length||noWords.length?'<p class="fine">'+(noNames.length?'В этой сборке без записи имени — '+noNames.map(a=>a.letter).join(', ')+'. ':'')+(noWords.length?'Без записи слова — '+noWords.map(a=>a.word).join(', ')+'.':'')+'</p>':''}
 <div class="abcGrid" role="group" aria-label="Буквы. Стрелки перемещают фокус, клавиша Ввод включает запись.">${entries.map(key).join('')}</div>
 <p class="abcTip fine">Слева заглавная, справа строчная. С клавиатуры выбирайте стрелками, слушайте клавишей Enter.</p>
 <span id="abcNote" class="sr" role="status"></span>
 <div id="abcCards">${entries.map(card).join('')}</div>
 <label class="abcCheckbox"><input type="checkbox" id="abcTranscription">Показать запись звучания</label>
 <p class="fine" id="abcExplain" hidden>В квадратных скобках записывают звуки. Например, [ɛm] обозначает имя буквы M, а [m] — первый звук в Mama. Знак ː после гласного означает долготу. Знак ˈ перед слогом показывает, что на него падает ударение. Здесь дан один ориентир для каждого примера. Запоминать эти знаки сразу не нужно.</p>
 <details><summary>Алфавит по рядам с паузами</summary>
 <p>Кнопка «Буквы» включает названия по порядку. «С примерами» чередует каждое название с целым словом. Между ними есть время для Вашего голоса.</p>
 ${groups.map(groupLine).join('')}
 <div class="abcPlay">${play(entries.map(a=>a.k),'Все буквы подряд')}${play(entries.flatMap(a=>[a.k,a.w]),'Все 30 пар подряд')}</div>
 </details>
 ${composer()}
 ${quiz()}
 ${sources()}
 </div>`
}
// Карточки создаются для одного открытия. После ухода выбрасываем их
// одноразовые идентификаторы и набранную посетителем последовательность.
const paper=document.querySelector('#main')
if(paper)new MutationObserver(records=>{
 for(const rec of records)for(const node of rec.removedNodes){
  if(node.nodeType!==1||node.isConnected)continue
  const root=node.id==='deAlphabet'?node:node.querySelector('#deAlphabet')
  if(root)root.querySelectorAll('[data-play]').forEach(b=>delete audioMap[b.dataset.play])
 }
}).observe(paper,{childList:true})
document.addEventListener('click',e=>{
 const b=e.target.closest('button'),root=b?.closest('#deAlphabet')
 if(!root||b.disabled)return
 const q=b.closest('.abcQuiz')
 if(b.hasAttribute('data-abc-letter'))select(root,b)
 if(b.matches('[data-abc-type],[data-abc-back],[data-abc-clear]')){
  stop();adjustInput(root,b)
 }
 if(b.hasAttribute('data-abc-another')){stop();nextRound(q,true)}
 if(b.hasAttribute('data-abc-option')){
  const f=q.querySelector('.drillInput')
  f.value=entries[+b.dataset.abcOption].letter
  f.dispatchEvent(new Event('input',{bubbles:true}));focus(f)
 }
 if(b.hasAttribute('data-abc-check'))answer(q,b)
})
document.addEventListener('change',e=>{
 const root=e.target.closest('#deAlphabet')
 if(!root)return
 if(e.target.id==='abcTranscription')root.querySelectorAll('.abcIPA,#abcExplain').forEach(n=>n.hidden=!e.target.checked)
 if(e.target.id==='abcAll'){stop();nextRound(root.querySelector('.abcQuiz'),false)}
})
document.addEventListener('input',e=>{
 if(e.target.matches('.abcCheck .drillInput')){
  const q=e.target.closest('.abcQuiz'),v=e.target.value.trim().normalize('NFC')
  q.querySelectorAll('[data-abc-option]').forEach(b=>b.setAttribute('aria-pressed',String(lookup.get(v)===entries[+b.dataset.abcOption])))
  q.querySelector('.abcReply').textContent=''
 }
 if(e.target.id==='abcInput'){stop();updateInput(e.target.closest('#deAlphabet'))}
})
document.addEventListener('keydown',e=>{
 const root=e.target.closest('#deAlphabet')
 if(!root||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.target.matches('.abcCheck .drillInput')&&e.key==='Enter'&&!e.isComposing){e.preventDefault();root.querySelector('[data-abc-check]').click();return}
 if(e.target.id==='abcInput'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();root.querySelector('.abcOwn [data-play]').click();return}
 const k=e.target.closest('[data-abc-letter]')
 if(!k)return
 const buttons=[...root.querySelectorAll('[data-abc-letter]')]
 const columns=getComputedStyle(root.querySelector('.abcGrid')).gridTemplateColumns.split(' ').length
 const i=buttons.indexOf(k)
 const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-columns,ArrowDown:i+columns,Home:0,End:buttons.length-1}[e.key]
 if(next===undefined)return
 e.preventDefault()
 if(buttons[next]){buttons.forEach(b=>b.tabIndex=b===buttons[next]?0:-1);buttons[next].focus()}
})
})()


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

