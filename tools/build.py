#!/usr/bin/env python3
"""Deterministic static PWA build. No dependencies outside Python standard library.
Accepted 1.4.2 is retained as the logical course/backup format.
"""
from pathlib import Path
import base64, hashlib, importlib.util, json, re, shutil, sys
ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'src/course'
PWA=ROOT/'src/pwa'
sha=lambda b:hashlib.sha256(b).hexdigest()
spec=importlib.util.spec_from_file_location('accepted_builder',PWA/'build.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
def one(s,a,b):
    if s.count(a)!=1:raise ValueError('Unexpected source structure: '+a[:60])
    return s.replace(a,b)
def output(out):
    out=Path(out).resolve()
    if out.exists() and any(out.iterdir()):raise ValueError(f'Build target must be empty: {out}')
    out.mkdir(parents=True,exist_ok=True)
    files={}
    # Build exact source 1.4.1 and apply previously accepted PWA wrapper in memory.
    text=module.shell(module.course(SOURCE))
    images={'art':'Обложка.png','king':'Буквы.png','sage':'Камертон.png','rain':'Дождь.png','board':'Доска.png'}
    for key,src in images.items():
        data=(SOURCE/src).read_bytes();path=f'assets/images/{key}.png'
        before=f'data:image/png;base64,{base64.b64encode(data).decode()}'
        text=one(text,before,'./'+path);files[path]=data
    css=list(re.finditer(r'<style>(.*?)</style>',text,re.S))
    assert len(css)==2
    for name,match in zip(['book','pwa'],css):
        content=match[1]
        if name=='book':
            fonts={}
            def font(m):
                b=base64.b64decode(m[1]);filename=f'assets/fonts/{sha(b)[:16]}.ttf';fonts[filename]=b
                return '../'+filename
            content=re.sub(r'data:font/ttf;base64,([A-Za-z0-9+/=]+)',font,content)
            assert len(fonts)==4
            files.update(fonts)
        path=f'styles/{name}.css';files[path]=content.encode()
        text=one(text,match[0],f'<link rel="stylesheet" href="./{path}">')
    scripts=list(re.finditer(r'<script>(.*?)</script>',text,re.S));assert len(scripts)==6
    keys=['audio-data','mouth','sprache','lessons','app','pwa']
    registry=json.loads((SOURCE/'Реестр_аудио.json').read_text())
    mapping=json.loads((SOURCE/'Имена_файлов.json').read_text())
    assert set(registry)==set(mapping) and len(registry)==256
    urls={}
    for name,filename in mapping.items():
        b=(SOURCE/'Звук'/filename).read_bytes()
        assert sha(b)==registry[name]['sha256'],name
        path='assets/audio/'+filename;urls[name]='./'+path;files[path]=b
    for key,match in zip(keys,scripts):
        js=match[1]
        if key=='audio-data':
            # Same registry and keys, but reference real MP3 resources rather than base64.
            js='const info='+json.dumps(registry,ensure_ascii=False)+', mp3='+json.dumps(urls)+';'
        if key=='app':
            js=one(js,"new Audio('data:audio/mpeg;base64,'+mp3[key])","new Audio(mp3[key])")
        if key=='pwa':
            js=one(js,'Книга занимает около 30 МБ.','Для автономной книги требуется около 23 МБ.')
            js=one(js,'Открыт файл на устройстве. Он работает без сети. Для установки откройте опубликованный сайт по HTTPS.','Открыт локальный комплект. Для полной проверки и установки откройте учебник через локальный сервер или опубликованный HTTPS-сайт.')
        path=f'scripts/{key}.js';files[path]=js.encode()
        text=one(text,match[0],f'<script src="./{path}"></script>')
    for p in ['manifest.webmanifest']+['icons/'+q.name for q in sorted((PWA/'icons').glob('*.png'))]:
        files[p]=(PWA/p).read_bytes()
    files['index.html']=text.encode()
    worker=(ROOT/'tools/worker.js').read_bytes()
    fingerprint=sha(worker+b'\0'+json.dumps({k:sha(v) for k,v in sorted(files.items())},sort_keys=True).encode())[:12]
    version='1.4.2-'+fingerprint
    files['scripts/pwa.js']=files['scripts/pwa.js'].replace(b'%BUILD%',version.encode())
    assert b'%BUILD%' not in files['scripts/pwa.js']
    info={'courseVersion':'1.4.2','package':'modular','build':version,'sourceZipSha256':'8aa3fd7e2bb6b448a641e8ca8a4c9b7de3b01669111c8f900d2f827da8a1af6c','resources':len(files)+1}
    files['release.json']=(json.dumps(info,ensure_ascii=False,indent=2)+'\n').encode()
    files['sw.js']=('const VERSION='+json.dumps(version)+';\nconst FILES='+json.dumps({k:sha(v) for k,v in sorted(files.items())},separators=(',',':'))+';\n').encode()+worker
    files['.nojekyll']=b''
    for path,b in sorted(files.items()):
        p=out/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b)
    print(version,len(files),'files',sum(map(len,files.values())),'bytes')
if __name__=='__main__':
    output(sys.argv[1] if len(sys.argv)>1 else ROOT/'build')
