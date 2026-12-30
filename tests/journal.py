"""Сверка 1.4.1 с PWA, перенос через интерфейс, смена версии на одном адресе, удаление только Cache Storage.
python journal.py ../1.4.1/index.html ../site
Испытания выполняются только на временном сайте и отдельных профилях. Нужны Playwright и Chromium.
"""
import os, json, argparse, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_site import serve, digest, BASE_HASH

ASSETS=r"""async()=>{
 const h=async a=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',a))].map(x=>x.toString(16).padStart(2,'0')).join('')
 const getBytes=async x=>await (await fetch(x)).arrayBuffer()
 const images=await Promise.all(['art','king','sage','rain','board'].map(k=>getBytes(document.getElementById(k).content.querySelector('img').src).then(h)))
 const css=[...document.querySelectorAll('style')].map(o=>({base:location.href,text:o.textContent}))
 for(const link of document.querySelectorAll('link[rel=stylesheet]'))css.push({base:link.href,text:await (await fetch(link.href)).text()})
 const urls=css.flatMap(o=>[...o.text.matchAll(/url\(['"]?([^)'"]+(?:ttf|base64,[A-Za-z0-9+/=]+))['"]?\)/g)].map(m=>new URL(m[1],o.base).href))
 const fonts=await Promise.all(urls.map(x=>getBytes(x).then(h)))
 const sound={}
 for(const [k,data] of Object.entries(mp3)){
  sound[k]=await h(await getBytes(data.startsWith('./')?data:'data:audio/mpeg;base64,'+data))
  if(sound[k]!==info[k].sha256)throw Error('Неверный хэш аудио '+k)
 }
 return {images,fonts,sound}
}"""

def same_content(a,b):
    objects='JSON.stringify({pages,tasks,shelves,books,recallBodies,recallMap,info})'
    before=json.loads(a.evaluate(objects))
    after=json.loads(b.evaluate(objects))
    for k,n in {'pages':47,'tasks':87,'shelves':3,'books':7,'recallBodies':6,'recallMap':12,'info':256}.items():
        assert len(before[k])==len(after[k])==n,k
    # Учебные формулировки изменились. Проверяем все связи с сохранённым журналом.
    for k in ['recallMap','info']:assert before[k]==after[k],k
    assert [(p['id'],p['ix'],p['l']) for p in before['pages']]==[(p['id'],p['ix'],p['l']) for p in after['pages']]
    for k,x in before['tasks'].items():
        y=after['tasks'][k]
        for f in ['key','page','kind','sensitive','answers','opts','units','sound','sample','bank','listenFirst','model']:
            if k=='e26' and f=='opts':
                assert y[f]==x[f]+['na · ni','ma · mi']
            elif f=='model' and x.get('kind')=='reflect':
                assert x.get(f) and y.get(f)
            else:assert x.get(f)==y.get(f),(k,f)
    for k,x in before['shelves'].items():
        for f in ['keys','goal']:assert x[f]==after['shelves'][k][f],(k,f)
    x,y=a.evaluate(ASSETS),b.evaluate(ASSETS)
    assert x==y and len(x['sound'])==len(set(x['sound'].values()))==256
    assert len(set(x['images']))==5 and len(x['fonts'])>0
    print('Совпали привязки журнала, ключи и стимулы 47 страниц, 87 заданий (12 отложенных), трёх конструкторов, разделов, повторений и звукового реестра.')
    print('Совпали 256 из 256 SHA-256 MP3 и хэши байтов пяти иллюстраций и шрифтов ('+str(len(x['fonts']))+').')
    print('Сводный SHA-256 JSON исходных объектов 1.4.1',hashlib.sha256(json.dumps(before,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest())

def settle(p):
    p.evaluate("flushHistory()")

def go(p,where):
    p.evaluate("async id=>{await go(id);await flushHistory()}",where)
    assert p.evaluate('current')==where,where

def export(p):
    go(p,'diary')
    with p.expect_download() as dl:p.click('#export')
    return dl.value.path().read_bytes()

def put(p,content):
    p.set_input_files('#import',{'name':'history.json','mimeType':'application/json','buffer':content})
    p.wait_for_selector('#popup[open]')

def accept(p,raw):
    put(p,raw)
    p.check('#replaceCopy')
    p.click('#merge')
    settle(p)
    p.wait_for_function("document.querySelector('#popTitle').innerText==='Копия восстановлена'")
    p.click('#close')

def seed(p):
    assert not p.evaluate('keys().length')
    go(p,'p45')
    p.fill('[data-test=e208] input','mu nu')
    settle(p)
    p.click('[data-test=e208] [data-help]')
    settle(p)
    go(p,'p15')
    p.fill('#reflection','Заметка контрольного профиля')
    settle(p)
    p.click('#skin')
    settle(p)
    go(p,'p40')
    p.fill('[data-test=e201] input','ni')
    p.click('[data-test=e201] [data-check]')
    settle(p)
    assert p.locator('[data-test=e201] .wrong14').count()
    p.click('[data-test=e201] [data-retry]')
    settle(p)
    p.fill('[data-test=e201] input','mi')
    p.click('[data-test=e201] [data-check]')
    settle(p)
    p.evaluate('scrollTo(0,380)')
    raw=export(p)
    rows=json.loads(raw)['data']
    assert rows==p.evaluate('loadHistory()')
    assert rows['note1']=='Заметка контрольного профиля' and rows['theme']=='dark'
    assert rows['aid.e208.0'] and rows['draft.e208']=='mu nu' and rows['step.e201']['repeat']
    assert rows['mark']=='p40' and abs(rows['place.p40']['y']-380)<4
    return raw,rows

def snapshot(p):
    settle(p)
    assert p.evaluate('ram===null')
    return p.evaluate('loadHistory()')

def verify(p,rows):
    assert snapshot(p)==rows
    assert p.evaluate("document.documentElement.dataset.theme==='dark'")
    assert p.evaluate("prior('e201',0).map(e=>[e.text,e.ok,e.repeat])")==[['ni',False,False],['mi',True,True]]
    assert p.evaluate("logItems().filter(x=>x.key==='e208'&&x.type==='hint').length") == 1

def controlled(p):
    p.evaluate("Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,no)=>setTimeout(()=>no(Error('нет активного SW')),45000))])")
    p.wait_for_function("navigator.serviceWorker.controller!==null")
    r=p.reload()
    assert r and r.from_service_worker and p.evaluate('!!navigator.serviceWorker.controller')

def open_page(ctx):
    p=ctx.new_page()
    p.set_default_timeout(22000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    return p

def new_context(b):
    return b.new_context(viewport={'width':390,'height':844},color_scheme='light',locale='ru-RU')

HOLD="""async () => {
 const db=await coordinator(), tx=db.transaction('queue','readwrite')
 const store=tx.objectStore('queue'),start=performance.now()
 window.releaseWriter=false
 return new Promise((ready,fail)=>{
   function keep(){
    const r=store.get('test')
    r.onerror=fail
    r.onsuccess=()=>{
     ready()
     if(!window.releaseWriter&&performance.now()-start<10000)keep()
    }
   }
   keep()
 })
}"""

def older_tab(old,pwa):
    # На одном адресе остался прежний документ. Конкурирующие действия принудительно
    # пересекаются по времени, так как до второго действия общая очередь не освобождается.
    assert old.evaluate('window.__firstDocument===true')
    pair=[(old,'p41','e202','Uo'),(pwa,'p43','e204','nu')]
    for view,key,_,_ in pair:go(view,key)
    for submit in [False,True]:
        old.evaluate(HOLD)
        try:
            for view,_,exercise,answer in pair:
                root=view.locator('[data-test='+exercise+']')
                if submit: root.locator('[data-check]').click()
                else: root.locator('input').press_sequentially(answer)
            for view,*_ in pair:
                assert view.evaluate('work.length')>=(1 if submit else 2)
        finally:
            old.evaluate('window.releaseWriter=true')
        for view,*_ in pair:settle(view)
    for view,*_ in pair:
        assert not view.locator('[data-conflict]').count()
        assert view.reload().from_service_worker
        assert not view.evaluate('window.__firstDocument')
        snap=snapshot(view)
        assert snap['draft.e202']=='Uo' and snap['draft.e204']=='nu'
        for _,_,exercise,answer in pair:
            first=[v for k,v in snap.items() if k.startswith('ev.') and v['key']==exercise]
            assert len(first)==1 and first[0]['ok'] and not first[0]['repeat'] and first[0]['text']==answer
            assert snap['step.'+exercise]['done'] and snap['step.'+exercise]['text']==answer
        assert snap['note1']=='Заметка контрольного профиля' and snap['aid.e208.0']
        assert view.evaluate("prior('e201',0).map(e=>[e.text,e.ok,e.repeat])")==[['ni',False,False],['mi',True,True]]
    print('Оставленная вкладка сайта 1.4.1 и PWA. Два посимвольных ввода и две проверки под удержанной очередью IDB. Обе первые попытки и прежняя история сохранены после обновления обеих вкладок.')

def test(book,site):
    assert digest(book)==BASE_HASH
    print('Прежний HTML',digest(book))
    expected=digest(site/'index.html')
    print('Новый HTML',expected)
    with sync_playwright() as pw,serve(site,book) as srv:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        print('Chromium',b.version,'· 127.0.0.1, /baza-deutsch/, 390 × 844. Изолированные профили. Офлайн через Playwright с параллельной блокировкой ответа сервера.')
        c=new_context(b)
        p=open_page(c)
        r=p.goto(srv.url)
        assert r.headers['x-test-source']==BASE_HASH
        raw,rows=seed(p)
        other=open_page(c)
        assert other.goto(srv.url).headers['x-test-source']==BASE_HASH
        other.evaluate('window.__firstDocument=true')
        verify(other,rows)
        srv.previous=None
        r=p.reload()
        assert r.headers['x-test-source']==expected and r.url==srv.url
        verify(p,rows)
        controlled(p)
        verify(p,rows)
        assert json.loads(export(p))['data']==rows
        print('Сайт 1.4.1 → PWA, тот же адрес и профиль, без импорта.',len(rows),'записей совпали при загрузке, после перехода под управление SW и в экспорте.')
        srv.unplugged=True
        c.set_offline(True)
        p.close()
        p=open_page(c)
        r=p.goto(srv.url)
        assert r.ok and r.from_service_worker
        verify(p,rows)
        c.set_offline(False)
        srv.unplugged=False
        print('Закрытие вкладки, новая вкладка без сети. Ответ пришёл от сервис-воркера. Журнал совпал.')
        # Очистка начинается только после ответа CHECK. Иначе фоновая проверка сама откроет кэш.
        p.wait_for_function("document.querySelector('.brief142')?.textContent==='Готово без сети'",timeout=90000)
        # Удаляем только Cache Storage из одноразового origin, не очищаем локальные данные и IDB.
        cleared=p.evaluate("""async()=>{const before=await caches.keys();for(const n of before)await caches.delete(n);return {count:before.length,left:await caches.keys()}}""")
        assert cleared['count']>=1 and not cleared['left'],cleared
        verify(p,rows)
        p.reload()
        verify(p,rows)
        assert json.loads(export(p))['data']==rows
        print('Очищен только Cache Storage в тестовом профиле. Хранилищ удалено',cleared['count'],'осталось 0. Журнал совпал до и после сетевой перезагрузки и в выгрузке.')
        older_tab(other,p)
        c.close()

        cf=new_context(b)
        cf.set_offline(True)
        source=open_page(cf)
        source.goto(book.as_uri())
        raw,rows=seed(source)
        cw=new_context(b)
        target=open_page(cw)
        target.goto(srv.url)
        controlled(target)
        same_content(source,target)
        assert not snapshot(target)
        target.locator('main [data-pwa142]').first.click()
        target.wait_for_function("document.querySelector('#pwaStatus142')?.innerText.includes('Готово без сети')")
        target.click('#pwaHistory142')
        target.wait_for_function("current==='diary' && document.activeElement.id==='backupTitle'")
        assert not snapshot(target)
        print('Панель установки → Копия и перенос. Статус готовности подтверждён, фокус у блока резервной копии. Изменений журнала до импорта нет.')
        accept(target,raw)
        verify(target,rows)
        srv.unplugged=True
        cw.set_offline(True)
        assert target.reload().from_service_worker
        verify(target,rows)
        target.click('.cover .primary')
        settle(target)
        target.wait_for_function("current==='p40'&&Math.abs(scrollY-380)<4")
        go(target,'p45')
        assert target.input_value('[data-test=e208] input')=='mu nu'
        assert target.locator('[data-test=e208] .hint14 b').is_visible()
        target.fill('[data-test=e208] input','mu nu no mo')
        target.click('[data-test=e208] [data-check]')
        settle(target)
        assert target.evaluate("get('step.e208').done&&get('step.e208').aided")
        raw2=export(target)
        update=json.loads(raw2)
        new=update['data']
        assert new==snapshot(target) and new['note1']==rows['note1'] and new['theme']==rows['theme']
        assert snapshot(source)==rows
        print('Из локального HTML 1.4.1 в чистый профиль сайта через JSON.',len(rows),'записей совпали, включая ошибку, повтор, помощь, черновик, позицию, заметку и тему. После ответа с помощью выгружено',len(new),'записей. Прежняя книга не изменилась.')
        for broken in [raw2[:120],json.dumps({**update,'data':{**new,'note1':'подмена'}}).encode()]:
            put(target,broken)
            assert target.inner_text('#popTitle')=='Копия не подходит'
            target.click('#close')
            assert snapshot(target)==new
        assert target.reload().from_service_worker
        assert snapshot(target)==new
        go(target,'diary')
        put(target,raw)
        target.click('[data-cancelhistory]')
        assert snapshot(target)==new
        print('Обрыв JSON, подмена заметки, отмена корректного импорта. В каждом случае новая история сохранена.')
        srv.unplugged=False
        cw.close()
        cf.close()

        fresh=new_context(b)
        t=open_page(fresh)
        t.goto(srv.url)
        controlled(t)
        assert snapshot(t)=={}
        go(t,'diary')
        accept(t,raw2)
        srv.unplugged=True
        fresh.set_offline(True)
        assert t.reload().from_service_worker
        assert snapshot(t)==new
        assert json.loads(export(t))['data']==new
        print('Повторный перенос экспорта PWA (маркер версии '+update['edition']+') в чистый профиль и открытие офлайн. Полное совпадение выгрузок.')
        fresh.close()
        b.close()
    assert not errors,errors
    print('PASS · необработанных ошибок страницы нет.')

if __name__=='__main__':
    errors=[]
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('old_html',type=Path)
    cli.add_argument('site',type=Path)
    opts=cli.parse_args()
    test(opts.old_html.resolve(),opts.site.resolve())

