from pathlib import Path
import os,sys,json,hashlib
from playwright.sync_api import sync_playwright
from local_site import serve
def sha(data):return hashlib.sha256(data).hexdigest()
site=Path(sys.argv[1]).resolve()
with serve(site) as srv,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 c=b.new_context();p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(srv.url)
 p.wait_for_function("document.querySelector('.brief142')?.textContent==='Готово без сети'",timeout=90000)
 srv.unplugged=True;c.set_offline(True)
 res=p.reload()
 assert res.from_service_worker
 p.wait_for_function("document.querySelector('.brief142')?.textContent==='Готово без сети'",timeout=90000)
 keys=p.evaluate('Object.values(mp3)')
 u=keys[0];data=(site/u).read_bytes()
 vals=p.evaluate("""async u=>{const out=[];for(const range of ['bytes=0-99','bytes=-50','bytes=999999999-','bytes=0-']){const r=await fetch(u,{headers:{Range:range}});out.push([r.status,r.headers.get('content-range'),Array.from(new Uint8Array(await r.arrayBuffer()))])}return out}""",u)
 assert vals[0]==[206,f'bytes 0-99/{len(data)}',list(data[:100])]
 assert vals[1]==[206,f'bytes {len(data)-50}-{len(data)-1}/{len(data)}',list(data[-50:])]
 assert vals[2][0]==416 and vals[3][0]==206 and bytes(vals[3][2])==data
 p.locator('.homeSound .listen').first.click();p.wait_for_function('pl?.ended===true',timeout=30000)
 # Every audio file streamed from the worker, while network/server are unavailable.
 result=p.evaluate("""async()=>{const out={};for(const [k,u] of Object.entries(mp3)){const r=await fetch(u);if(!r.ok)throw Error(k);const b=await r.arrayBuffer();out[k]=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')}return out}""")
 assert result==p.evaluate('Object.fromEntries(Object.entries(info).map(([k,x])=>[k,x.sha256]))')
 assert not errors,errors
 print('PASS: 4 Range cases; 256/256 offline MP3 hashes; actual HTML audio ended; Chromium',b.version)
 b.close()
