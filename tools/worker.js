// Префикс ограничен одной книгой и одним путём. В кэше нет истории учащегося.
const ROOT=new URL(self.registration.scope)
const PREFIX='baza-deutsch:'+ROOT.pathname+':', NAME=PREFIX+VERSION
const url=key=>new URL(key,ROOT).href
const reason=e=>e?.name==='QuotaExceededError'?'space':['integrity','network','space','storage'].includes(e?.message)?e.message:'storage'
async function digest(data){
 const bytes=await crypto.subtle.digest('SHA-256',data)
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')
}
function mime(key){
 if(key==='index.html')return 'text/html; charset=utf-8'
 if(key==='manifest.webmanifest')return 'application/manifest+json; charset=utf-8'
 if(key.endsWith('.js'))return 'text/javascript; charset=utf-8'
 if(key.endsWith('.css'))return 'text/css; charset=utf-8'
 if(key.endsWith('.json'))return 'application/json; charset=utf-8'
 if(key.endsWith('.ttf'))return 'font/ttf'
 if(key.endsWith('.mp3'))return 'audio/mpeg'
 return 'image/png'
}
// Считываем тело один раз. Не копируем сжатие и длину сетевого ответа на уже распакованные данные.
async function checked(key,res){
 if(!res||res.redirected||res.status!==200)throw Error('network')
 const data=await res.arrayBuffer()
 if(await digest(data)!==FILES[key])throw Error('integrity')
 return new Response(data,{headers:{'Content-Type':mime(key),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
}
async function online(key){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000)
 try{
  const res=await fetch(url(key),{cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal})
  return await checked(key,res)
 }catch(e){throw Error(e.message==='integrity'?'integrity':'network')}finally{clearTimeout(timer)}
}
async function publish(type,extra={}){
 try{
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true})
  for(const c of tabs)if(c.url.startsWith(ROOT.href))c.postMessage({book:'de142',version:VERSION,type,...extra})
 }catch{}
}
async function write(cache,key,r){
 try{await cache.put(url(key),r)}catch(e){throw Error(reason(e))}
}
// Bounded batches: finish every started operation before cleanup on failure.
async function eachFile(action){
 const keys=Object.keys(FILES)
 for(let i=0;i<keys.length;i+=8){
  const results=await Promise.allSettled(keys.slice(i,i+8).map(action))
  const error=results.find(x=>x.status==='rejected')
  if(error)throw error.reason
 }
}
// Обновление собирается только под новым идентификатором. До успешной проверки всех файлов
// действующая версия не трогается. Отложенный работник вступит в силу после закрытия окон.
self.addEventListener('install',event=>event.waitUntil((async()=>{
 try{
  const cache=await caches.open(NAME)
  await eachFile(async key=>{
   await write(cache,key,await online(key))
   await checked(key,await cache.match(url(key)))
  })
  await publish('STAGED')
 }catch(e){
  await caches.delete(NAME).catch(()=>{})
  await publish('FAILED',{reason:reason(e)})
  throw e
 }
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 try{
  for(const key of await caches.keys()){
   if(key!==NAME&&key.startsWith(PREFIX)&&/^\d+\.\d+\.\d+-[a-f0-9]{12}$/.test(key.slice(PREFIX.length)))
    await caches.delete(key)
  }
 }catch{} // Сбой уборки не блокирует чтение.
 await publish('ACTIVE')
})()))
async function read(key,strict=false){
 let cache
 try{
  cache=await caches.open(NAME)
  const hit=await cache.match(url(key))
  if(hit)return await checked(key,hit)
 }catch(e){if(!cache&&strict)throw e}
 // Отсутствующий или испорченный объект восстанавливается только по хешу этой версии.
 const fresh=await online(key)
 try{
  if(!cache)throw Error('storage')
  await write(cache,key,fresh.clone())
  await checked(key,await cache.match(url(key)))
 }catch(e){
  if(strict)throw e
  await publish('FAILED',{reason:reason(e)})
 }
 return fresh
}
let inFlight
function checkAll(){
 if(!inFlight)inFlight=(async()=>{
  try{
   await eachFile(key=>read(key,true))
   return {ok:true,version:VERSION}
  }catch(e){return {ok:false,version:VERSION,reason:reason(e)}}
 })().finally(()=>{inFlight=null})
 return inFlight
}
self.addEventListener('message',event=>{
 if(event.data?.type==='CHECK'&&event.ports[0])event.waitUntil(checkAll().then(reply=>event.ports[0].postMessage(reply)))
})
function unavailable(){
 return new Response(`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Открыть учебник · БАЗА. DEUTSCH</title><style>body{background:#fcf8ee;color:#212a22;font:17px/1.6 system-ui;max-width:35rem;padding:8vh 6vw;margin:auto}h1{font:2rem Georgia;color:#165447}a{background:#165447;color:white;padding:12px 17px;display:inline-block;border-radius:.4rem}@media(prefers-color-scheme:dark){body{background:#13231f;color:#f8f1df}h1{color:#b2ddc7}}</style>
 <b>БАЗА · DEUTSCH</b><h1>Копия книги недоступна</h1><p>Подключитесь к интернету и повторите открытие. Если версия обновилась, закройте все окна учебника и запустите его снова.</p>
 <p>Если места мало, освободите его на устройстве. Не очищайте данные сайта — там хранится история занятий.</p>
 <a href="./">Повторить открытие</a></html>`,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})
}
async function audioRange(response,range){
 const match=/^bytes=(\d*)-(\d*)$/i.exec(range.trim())
 if(!match||(!match[1]&&!match[2]))return response
 const bytes=await response.arrayBuffer(),size=bytes.byteLength
 let start=0,end=size-1
 if(!match[1]){
  const suffix=Number(match[2])
  if(!Number.isSafeInteger(suffix)||suffix<=0)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
  start=Math.max(0,size-suffix)
 }else{
  start=Number(match[1])
  if(match[2])end=Math.min(end,Number(match[2]))
 }
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)
  return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes','Cache-Control':'no-store'}})
}
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return
 const key=u.pathname.slice(ROOT.pathname.length)||'index.html'
 if(!Object.hasOwn(FILES,key))return
 // Serve checked audio bytes, including Range requests used by media elements.
 event.respondWith(read(key).then(response=>key.endsWith('.mp3')&&r.headers.has('Range')
   ?audioRange(response,r.headers.get('Range')):response).catch(async e=>{
  await publish('FAILED',{reason:reason(e)})
  if(key==='index.html')return unavailable()
  return new Response(null,{status:503})
 }))
})
