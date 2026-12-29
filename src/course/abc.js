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

