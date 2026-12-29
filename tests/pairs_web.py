"""Регрессионная проверка DE14-01 на сайте с активным SW. Только изолированные профили.
python pairs_web.py ../site --output pairs --count 30
Чётные опыты отключают Web Locks во второй вкладке. Можно задать CHROMIUM.
Сохраняйте local_site.py рядом с программой.
"""
from local_site import serve
import argparse, asyncio, hashlib, json, os, statistics
from pathlib import Path
from playwright.async_api import async_playwright

TASK=['e201','e202']
ANS=['mi','Uo']
PAGE=['p40','p41']
MONITOR="""(()=>{
 window.__test141={conflicts:0,times:[]};
 const add=e=>__test141.times.push(Math.round((performance.timeOrigin+e.timeStamp)*10)/10);
 document.addEventListener('input',e=>{if(e.target.matches('[data-input]'))add(e)},true);
 document.addEventListener('click',e=>{if(e.target.closest('[data-check]'))add(e)},true);
 new MutationObserver(rows=>{
  for(const row of rows)for(const x of row.addedNodes)
   if(x.nodeType===1&&(x.matches('[data-conflict]')||x.querySelector('[data-conflict]')))__test141.conflicts++;
 }).observe(document,{childList:true,subtree:true})
})()"""
SNAP="""i=>{
 const ids=['e201','e202'], own=document.querySelector('[data-test='+ids[i]+']');
 return {draft:ids.map(k=>get('draft.'+k)), step:ids.map(k=>get('step.'+k)),
  events:logItems().filter(e=>ids.includes(e.key)),
  input:own?.querySelector('[data-input]')?.value??null,
  success:own?.querySelector('.result.yes')?.innerText??null,
  times:__test141.times,conflicts:__test141.conflicts+document.querySelectorAll('[data-conflict]').length,
  locks:typeof navigator.locks?.request==='function'};
}"""

def validate(rows,submitted,reloaded,errors):
    label=('submit' if submitted else 'fill')+('/reload' if reloaded else '')
    for i,r in enumerate(rows):
        key=label+'/'+TASK[i]
        def need(ok,what):
            if not ok: errors.append(key+'/'+what)
        need(not r['conflicts'],'conflict')
        need(len(r['times'])==(0 if reloaded else 1),'dispatch')
        if not submitted:
            need(r['draft']==ANS,'draft')
            need(r['input']==ANS[i],'field')
            need(r['step']==[None,None] and not r['events'],'unexpected step or event')
            continue
        need(r['input'] is None and r['success'] and ANS[i] in r['success'],'result')
        need(len(r['events'])==2,'event count')
        for j,k in enumerate(TASK):
            s=r['step'][j] or {}
            ev=[x for x in r['events'] if x['key']==k]
            need(s.get('text')==ANS[j] and s.get('done') is True and s.get('repeat') is False
                 and s.get('aided') is False and s.get('n')==0,'step '+k)
            first=dict(type='choice',key=k,n=0,page=PAGE[j],text=ANS[j],ok=True,repeat=False,aided=False)
            need(len(ev)==1 and all(ev[0].get(f)==v for f,v in first.items()),'first event '+k)
    if submitted and (rows[0]['step']!=rows[1]['step'] or rows[0]['events']!=rows[1]['events']):
        errors.append(label+'/tabs differ')

async def trial(browser,opts,num):
    c=await browser.new_context(viewport={'width':390,'height':844},locale='ru-RU')
    errors=[]
    row={'pair':num,'errors':errors}
    try:
        c.set_default_timeout(45000)
        await c.add_init_script(MONITOR)
        pages=await asyncio.gather(c.new_page(),c.new_page())
        if num%2==0:
            await pages[1].add_init_script('delete Navigator.prototype.locks')
        row['locks']=[True,bool(num%2)]
        for p in pages: p.on('pageerror',lambda e: errors.append('JS '+str(e)))
        async def both(fn):
            return await asyncio.gather(*(fn(p,i) for i,p in enumerate(pages)))
        async def settle():
            # Дожидаемся уже запущенных операций, не вмешиваясь в запись истории.
            await both(lambda p,i:p.evaluate("async()=>{if(typeof flushHistory==='function')await flushHistory()}"))
        sessions=await both(lambda p,i:c.new_cdp_session(p))
        async def force_offline(sess):
            await sess.send('Network.enable')
            await sess.send('Network.emulateNetworkConditions',dict(offline=True,latency=0,downloadThroughput=0,uploadThroughput=0,connectionType='none'))
        async def open_pages(first=False):
            if first:
                resp=await both(lambda p,i:p.goto(opts.url))
                assert all(x.ok and x.headers.get('x-test-source')==opts.digest for x in resp), 'неожиданный HTML первой загрузки' 
                await both(lambda p,i:p.evaluate("Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,no)=>setTimeout(()=>no(Error('нет активного SW')),45000))])"))
                await c.set_offline(True)
                await asyncio.gather(*(force_offline(s) for s in sessions))
            else:
                resp=await both(lambda p,i:p.reload())
                assert all(x.ok and x.from_service_worker for x in resp),'открытие не из SW'
                await asyncio.gather(*(force_offline(s) for s in sessions))
                flags=await both(lambda p,i:p.evaluate('[!navigator.onLine, !!navigator.serviceWorker.controller, ram===null]'))
                assert all(all(x) for x in flags), 'ожидался офлайн с активным SW и постоянным журналом '+repr(flags)
                row['offline_sw_reloads']=row.get('offline_sw_reloads',0)+len(resp)
            for i,p in enumerate(pages):
                await p.wait_for_selector('.cover .primary',state='attached')
                await p.evaluate('id=>go(id)',PAGE[i])
                await p.wait_for_selector('[data-test='+TASK[i]+']')
            await settle()
        def elem(p,i,attr):return p.locator('[data-test='+TASK[i]+'] [data-'+attr+']')
        await open_pages(True)
        initial=await both(lambda p,i:p.evaluate(SNAP,i))
        assert all(not any(r['draft']+r['step']) and not r['events'] for r in initial),'profile is not clean'
        assert [r['locks'] for r in initial]==row['locks'],'unexpected Web Locks mode'
        for submitted,name in [(False,'fill'),(True,'submit')]:
            if submitted:
                await both(lambda p,i:elem(p,i,'check').scroll_into_view_if_needed())
                await both(lambda p,i:elem(p,i,'check').click())
            else:
                await both(lambda p,i:elem(p,i,'input').focus())
                await both(lambda p,i:elem(p,i,'input').fill(ANS[i]))
            # Пауза после пары, никогда между двумя действиями.
            await settle()
            await asyncio.sleep(.35)
            before=await both(lambda p,i:p.evaluate(SNAP,i))
            await open_pages()
            after=await both(lambda p,i:p.evaluate(SNAP,i))
            validate(before,submitted,False,errors)
            validate(after,submitted,True,errors)
            if submitted and any(x[k]!=y[k] for x,y in zip(before,after) for k in ['events','step']):
                errors.append('submit/changed after reload')
            if errors:row['observed']={'before':before,'after':after}
            times=[r['times'] for r in before]
            row[name]=dict(delta_ms=round(abs(times[0][0]-times[1][0]),1) if all(times) else None,
                conflicts=sum(r['conflicts'] for r in before+after),ok=not errors,
                fields=[r['input'] for r in after] if not submitted else [bool(r['success']) for r in after],
                saved=[r['draft'] if not submitted else [s and s.get('text') for s in r['step']] for r in after])
            if submitted:row[name]['events']=[r['events'] for r in after]
            if errors:break
        if not errors:
            await both(lambda p,i:p.evaluate("async()=>{await go('diary');await flushHistory()}"))
            backups=[]
            for p in pages:
                async with p.expect_download() as dl: await p.click('#export')
                data=json.loads((await (await dl.value).path()).read_bytes())['data']
                backups.append({k:v for k,v in data.items() if k.startswith(('ev.','draft.','step.'))})
            assert backups[0]==backups[1], 'различие выгруженных ответов'
            ev=sorted([v for k,v in backups[0].items() if k.startswith('ev.')],key=lambda x:x['key'])
            assert len(ev)==2 and ev==sorted(after[0]['events'],key=lambda x:x['key']), 'события выгрузки'
            assert [backups[0]['draft.'+k] for k in TASK]==ANS and [backups[0]['step.'+k] for k in TASK]==after[0]['step'], 'тексты выгрузки'
            row['export_equal']=True
            row['export_sha256']=[hashlib.sha256(json.dumps(d,sort_keys=True).encode()).hexdigest() for d in backups]
    except Exception as exc:
        errors.append(str(exc)[:850])
    finally:
        await c.close()
    return row

async def main(args):
    out={'sha256':hashlib.sha256((args.site/'index.html').read_bytes()).hexdigest(),
         'expected':dict(zip(TASK,ANS)),'pairs':[]}
    args.digest=out['sha256']
    async with async_playwright() as engine:
        b=await engine.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        out['chromium']=b.version
        stream=asyncio.Semaphore(args.jobs)
        async def case(i):
            async with stream:
                r=await trial(b,args,i)
                out['pairs'].append(r)
                out['pairs'].sort(key=lambda x:x['pair'])
                args.output.with_suffix('.json').write_text(json.dumps(out,ensure_ascii=False,indent=1),'utf-8')
                print(i,r['errors'][:2] or 'OK',flush=True)
        await asyncio.gather(*(case(i) for i in range(1,args.count+1)))
        await b.close()
    summary=[f"Chromium {out['chromium']} · SHA-256 {out['sha256']}",
        f"{args.count} чистых профилей. Две вкладки. e201 → mi, e202 → Uo.",
        'Сверка обеих вкладок до и после двух перезагрузок. После ошибки ввода пара проверок не запускается.']
    summary.append(f"Из них {args.count//2} профилей с Web Locks только в первой вкладке. Остальные — стандартные.")
    summary.append(f"Загрузок через SW без сети {sum(r.get('offline_sw_reloads',0) for r in out['pairs'])} из {4*args.count}. Совпало текстов, результатов и событий в выгрузках обеих вкладок {sum(bool(r.get('export_equal')) for r in out['pairs'])} из {args.count} пар.")
    for key in ['fill','submit']:
        runs=[r[key] for r in out['pairs'] if key in r]
        gaps=[r['delta_ms'] for r in runs if r['delta_ms'] is not None]
        delay=f"Медиана разницы времени событий {statistics.median(gaps):.1f} мс." if gaps else ''
        summary.append(f"{key} · пар без ошибок {sum(x['ok'] for x in runs)} из {len(runs)}. "
                       f"Пар с конфликтами {sum(bool(x['conflicts']) for x in runs)}. "+delay)
    bad=[r['pair'] for r in out['pairs'] if r['errors'] or not all(k in r for k in ['fill','submit'])]
    summary.append('FAIL · пары '+str(bad) if bad else 'PASS · Потерь, лишних событий и ложных конфликтов не обнаружено.')
    result='\n'.join(summary)+'\n'
    args.output.with_suffix('.txt').write_text(result,'utf-8')
    print(result)
    return int(bool(bad))

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('site',type=Path)
    cli.add_argument('--output',type=Path,default=Path('pairs'))
    cli.add_argument('--count',type=int,default=30)
    cli.add_argument('--jobs',type=int,default=1)
    a=cli.parse_args()
    if a.count<1:cli.error('count должен быть больше нуля')
    if a.jobs<1:cli.error('jobs должен быть больше нуля')
    with serve(a.site) as srv:
        a.url=srv.url
        raise SystemExit(asyncio.run(main(a)))
