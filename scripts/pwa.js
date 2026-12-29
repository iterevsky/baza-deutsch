
// Оболочка использует существующий диалог помощи. Состояние ученика ей не принадлежит.
;(()=>{
const BUILD142="1.4.2-cd7071c9de5d";
const file=location.protocol==='file:'
const support=!file&&window.isSecureContext&&'serviceWorker' in navigator&&'caches' in window
const sw=support?navigator.serviceWorker:null
const standalone=matchMedia('(display-mode: standalone)')
const installed=()=>standalone.matches||navigator.standalone===true||added
let added=false,ready=false,checking=false,currentIssue='',updateIssue='',waiting=false,staging=false,registration=null,activeCheck=null
let prompt=null,installMsg=''
let lastCaller=null
const root=new URL('./',location.href)
const route=new URL('sw.js',root)
const onDevice=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'ios':/Android/.test(navigator.userAgent)?'android':'desktop'
const msg142={
 space:'Не хватает места. Освободите место на устройстве, не удаляя данные сайта. Затем повторите проверку.',
 network:'Проверьте подключение и повторите попытку. Если сайт обновляется, подождите несколько минут.',
 integrity:'Копия не совпала с выпуском. Дождитесь окончания публикации и повторите проверку.',
 storage:'Браузер не смог сохранить файлы. Проверьте доступ к хранилищу и свободное место, затем повторите проверку.'
}
const homeText=()=>file?'Установка с сайта':!support?'Как установить':currentIssue?'Проверить доступ без сети':waiting?'Доступна новая версия':updateIssue?'Проверить обновление':installed()?'Доступ без сети':prompt&&ready?'Установить приложение':'Установка и доступ без сети'
function statusText(){
 if(file)return 'Открыт локальный комплект. Для полной проверки и установки откройте учебник через локальный сервер или опубликованный HTTPS-сайт.'
 if(!support)return 'В этом окне браузер не даёт подготовить автономную копию. Попробуйте открыть сайт по HTTPS в обычном окне поддерживаемого браузера.'
 if(checking)return 'Сверяем файлы книги и озвучку. Оставьте это окно открытым.'
 if(!ready)return currentIssue?'Доступ без сети пока не подтверждён. '+msg142[currentIssue]:'Сохраняем книгу и 256 записей для работы без сети. Дождитесь окончания проверки.'
 if(waiting)return 'Новая версия загружена. Завершите работу, закройте все окна и вкладки этой книги и откройте её снова. История останется в этом браузере.'
 if(staging)return 'Книга доступна без сети. Загружается обновление. Можно продолжать занятие.'
 if(updateIssue)return 'Сохранённая книга доступна без сети. Обновление не выполнено. '+msg142[updateIssue]
 return 'Готово без сети. Сохранены введение, шесть занятий и все 256 записей.'
}
function paint(){
 for(const t of document.querySelectorAll('[data-pwa142] .action142'))t.textContent=homeText()
 for(const s of document.querySelectorAll('.brief142')){
  s.textContent=file?'Локальная книга':!support?'Требуется HTTPS или другой браузер':checking?'Идёт проверка':currentIssue?'Копия не готова':waiting?'Закройте все окна книги':ready?'Готово без сети':'Сохраняем книгу…'
  s.classList.toggle('issue142',!!currentIssue)
 }
 const live=$('#pwaStatus142')
 if(!live)return
 const text=statusText()
 if(live.textContent!==text)live.textContent=text
 live.parentElement.classList.toggle('issue142',!!(currentIssue||updateIssue))
 const check=$('#pwaCheck142')
 if(check){check.disabled=checking;check.textContent=checking?'Проверяем…':currentIssue||updateIssue?'Повторить проверку':'Проверить копию и обновления'}
 const install=$('#pwaInstall142')
 install.hidden=!prompt||installed()||!ready||checking
 $('#pwaInstallMsg142').textContent=installMsg||(installed()?'Вы открыли приложение или уже подтвердили установку.':'')
}
function panel(){
 const os=onDevice()
 const detail=(key,title,content)=>'<'+'details '+(os===key?'open':'')+'><summary>'+title+'</summary><p>'+content+'</p></details>'
 showPopup('Установка и доступ без сети',`<section class="panel142">
 <div class="mark142">${file?'':'<img alt="" src="./icons/192.png" width="52" height="52">'}<div><b>БАЗА. DEUTSCH</b><small>Книга первая · Начало A1 · 1.4.2</small></div></div>
 <div class="state142"><p id="pwaStatus142" role="status" aria-live="polite"></p>
 ${support?'<button class="outline" id="pwaCheck142">Проверить копию и обновления</button>':''}</div>
 <button hidden class="primary" id="pwaInstall142">Установить приложение</button><p class="fine" id="pwaInstallMsg142" role="status"></p>
 <h3>Как установить</h3>
 <p class="fine">В первый раз откройте сайт с интернетом. Дождитесь сообщения «Готово без сети». Если кнопки установки нет, воспользуйтесь меню браузера.</p>
 ${detail('desktop','Windows · Chrome и Edge','В Chrome нажмите значок установки в адресной строке. Можно также открыть меню ⋮ → «Транслировать, сохранить, поделиться» → «Установить страницу как приложение». В Edge откройте меню ⋯ → «Приложения» и выберите установку сайта. Подтвердите действие.')}
 ${detail('android','Android · Chrome','Откройте меню ⋮ у адресной строки. Выберите «Установить и создать ярлык» или «Добавить на главный экран», затем «Установить». Если доступен только ярлык, он может открываться во вкладке.')}
 ${detail('ios','iPhone и iPad · Safari','В Safari выберите «Поделиться» → «На экран „Домой“». При наличии включите «Открыть как веб-приложение» и нажмите «Добавить». Не нашли команду? Внизу списка откройте «Редактировать действия». Запустите книгу с нового значка с интернетом и ещё раз проверьте готовность.')}
 <p class="fine">Названия команд зависят от версии браузера. Значок сам по себе не гарантирует доступ без сети. Перед поездкой откройте книгу со значка, проверьте статус, отключите интернет и попробуйте прослушать пример.</p>
 <h3>Как перенести занятия</h3>
 <p>В старой книге выберите «Мой прогресс» → «Копия и перенос» → «Скачать копию». В новом приложении в том же разделе выберите «Восстановить из файла». Сверьте число записей. Импорт заменит текущую историю. Если уже занимались здесь, сначала скачайте и её.</p>
 <p class="fine">Локальный файл и сайт хранят данные раздельно. На некоторых устройствах приложение со значка и вкладка тоже могут иметь разные хранилища. Сохраняйте копии перед переносом и удалением приложения. Проверка файлов книги не удаляет журнал.</p>
 <button class="outline" id="pwaHistory142">Копия и перенос</button>
 <p class="fine">Для автономной книги требуется около 23 МБ. Для обновления понадобится место для второй копии. Если места мало, сохраните журнал и освободите место без очистки данных сайта. Ссылки на внешние источники требуют сети.</p>
 </section>`)
 paint()
 $('#pwaInstall142').onclick=async()=>{
  if(!prompt||installed())return
  const p=prompt;prompt=null
  try{
   await p.prompt()
   const choice=await p.userChoice
   installMsg=choice.outcome==='accepted'?'Запрос принят браузером. Проверьте запуск со значка.':'Установку отменили. Учиться можно в браузере.'
  }catch{installMsg='Браузер не открыл запрос. Воспользуйтесь инструкцией ниже.'}
  paint()
  if($('#pwaInstallMsg142')){$('#pwaInstallMsg142').tabIndex=-1;$('#pwaInstallMsg142').focus()}
 }
 $('#pwaHistory142').onclick=async()=>{
  await flushHistory()
  go('diary')
  if(current==='diary'){$('#backupTitle').focus();$('#backupTitle').scrollIntoView({block:'start'})}
 }
 if($('#pwaCheck142'))$('#pwaCheck142').onclick=()=>check(true)
 $('#close').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-pwa142]')
 if(button){lastCaller=button;panel()}
})
popup.addEventListener('close',()=>{if(lastCaller?.isConnected&&current==='home')lastCaller.focus({preventScroll:true});lastCaller=null})
window.addEventListener('beforeinstallprompt',e=>{
 if(!support||installed())return
 e.preventDefault();prompt=e;paint()
})
window.addEventListener('appinstalled',()=>{added=true;prompt=null;installMsg='Браузер подтвердил установку. Откройте книгу со значка.';paint()})
standalone.addEventListener?.('change',paint)
function theme142(){
 document.querySelector('meta[name=theme-color]').content=document.documentElement.dataset.theme==='dark'?'#13231f':'#103f36'
}
theme142()
new MutationObserver(theme142).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
const changes=mutations=>{if(mutations.some(m=>m.target===main||m.target===$('#inside')))paint()}
const observer=new MutationObserver(changes)
observer.observe(main,{childList:true})
observer.observe($('#inside'),{childList:true})
paint()
if(!support)return
function probe(worker){
 return new Promise(resolve=>{
  const channel=new MessageChannel()
  function finish(reply){clearTimeout(timer);channel.port1.close();resolve(reply)}
  const timer=setTimeout(()=>finish({ok:false,reason:'network'}),110000)
  channel.port1.onmessage=e=>finish(e.data)
  try{worker.postMessage({type:'CHECK'},[channel.port2])}catch{finish({ok:false,reason:'storage'})}
 })
}
const tracked=new WeakSet()
function watch(worker){
 if(!worker||tracked.has(worker))return
 tracked.add(worker)
 const sync=()=>{
  const s=worker.state
  staging=s==='installing'
  if(s==='installed'&&registration.active&&registration.active!==worker){waiting=true;staging=false;updateIssue=''}
  if(s==='redundant'&&registration.active!==worker&&!registration.waiting){
   if(!ready)currentIssue=currentIssue||'network'
   else updateIssue=updateIssue||'network'
  }
  if(s==='activated'){waiting=false;staging=false;updateIssue='';void check(false)}
  paint()
 }
 worker.addEventListener('statechange',sync);sync()
}
async function connect(){
 const reg=await sw.register(route.href,{scope:root.href,updateViaCache:'none'})
 if(registration!==reg){
  registration=reg
  reg.addEventListener('updatefound',()=>{updateIssue='';watch(reg.installing)})
 }
 waiting=!!reg.waiting&&!!reg.active
 watch(reg.installing)
 if(reg.active?.state==='activating')watch(reg.active)
 return reg
}
async function check(manual){
 if(activeCheck)return activeCheck
 checking=true;paint()
 activeCheck=(async()=>{
  try{
   let reg=registration
   if(!reg||(!reg.active&&!reg.installing&&!reg.waiting))reg=await connect()
   if(reg.active?.state==='activated'){
    const worker=reg.active,reply=await probe(worker)
    ready=!!reply.ok;currentIssue=ready?'':reply.reason||'storage'
    waiting=!!reg.waiting
    if(manual&&navigator.onLine&&!reg.installing&&!reg.waiting){
     updateIssue=''
     try{await reg.update();watch(reg.installing)}catch{updateIssue='network'}
    }
   }else if(!reg.installing&&!reg.waiting&&!reg.active){currentIssue=currentIssue||'network'}
  }catch(e){
   const code=e.name==='SecurityError'?'storage':'network'
   if(!ready)currentIssue=currentIssue||code
   else updateIssue=code
  }finally{
   checking=false;paint()
  }
 })()
 try{await activeCheck}finally{activeCheck=null}
}
sw.addEventListener('message',e=>{
 if(e.data?.book!=='de142'||e.source?.scriptURL!==route.href)return
 if(e.data.type==='FAILED'){
  const reason=msg142[e.data.reason]?e.data.reason:'storage'
  if(e.data.version!==BUILD142&&ready)updateIssue=reason
  else {ready=false;currentIssue=reason}
  paint()
 }
 if(e.data.type==='ACTIVE')setTimeout(()=>check(false),50)
})
sw.addEventListener('controllerchange',()=>setTimeout(()=>check(false),100))
window.addEventListener('online',()=>{if(!ready||updateIssue)check(true)})
window.addEventListener('pageshow',e=>{if(e.persisted)check(false)})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&current==='home')check(false)})
void check(false)
})()
