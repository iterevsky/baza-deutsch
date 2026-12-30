#!/usr/bin/env python3
"""Deterministic static PWA build. No dependencies outside Python standard library.
Direct assembly from independent chapter, reader and PWA modules.
"""
from pathlib import Path
import base64, hashlib, json, re, sys
ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'src/course'
PWA=ROOT/'src/pwa'
sha=lambda b:hashlib.sha256(b).hexdigest()
def output(out):
    out=Path(out).resolve()
    if out.exists() and any(out.iterdir()):raise ValueError(f'Build target must be empty: {out}')
    out.mkdir(parents=True,exist_ok=True)
    files={}

    read=lambda name:(SOURCE/name).read_text(encoding='utf-8')
    text=read('template.html')
    assert text.count('%REFS%')==1
    text=text.replace('%REFS%',read('refs.html'))
    images={'art':'Обложка.png','king':'Буквы.png','sage':'Камертон.png','rain':'Дождь.png','board':'Доска.png'}
    for key,src in images.items():
        files[f'assets/images/{key}.png']=(SOURCE/src).read_bytes()
    def font(m):
        b=base64.b64decode(m[1]);filename=f'assets/fonts/{sha(b)[:16]}.ttf'
        files[filename]=b
        return '../'+filename
    css=''.join(read(n+'.css') for n in ('Шрифты','style','mouth','abc','history','release','book14'))
    files['styles/book.css']=re.sub(r'data:font/ttf;base64,([A-Za-z0-9+/=]+)',font,css).encode()
    assert sum(x.startswith('assets/fonts/') for x in files)==4
    files['styles/pwa.css']=(PWA/'pwa.css').read_bytes()
    for name,parts in {'mouth':['mouth'],'sprache':['sprache'],'lessons':['content','lessons'],'app':['abc','extras','app','practice','reader']}.items():
        files['scripts/'+name+'.js']='\n'.join(read(part+'.js') for part in parts).encode()
    files['scripts/pwa.js']=(PWA/'client.js').read_bytes()
    assert files['scripts/pwa.js'].count(b'%BUILD%')==1
    registry=json.loads(read('Реестр_аудио.json'))
    mapping=json.loads(read('Имена_файлов.json'))
    assert set(registry)==set(mapping) and len(registry)==256
    urls={}
    for name,filename in mapping.items():
        b=(SOURCE/'Звук'/filename).read_bytes()
        assert sha(b)==registry[name]['sha256'],name
        path='assets/audio/'+filename;urls[name]='./'+path;files[path]=b
    files['scripts/audio-data.js']=('const info='+json.dumps(registry,ensure_ascii=False)+', mp3='+json.dumps(urls)+';').encode()
    for p in ['manifest.webmanifest']+['icons/'+q.name for q in sorted((PWA/'icons').glob('*.png'))]:
        files[p]=(PWA/p).read_bytes()
    files['index.html']=text.encode()
    worker=(ROOT/'tools/worker.js').read_bytes()
    fingerprint=sha(worker+b'\0'+json.dumps({k:sha(v) for k,v in sorted(files.items())},sort_keys=True).encode())[:12]
    version='1.4.3-'+fingerprint
    files['scripts/pwa.js']=files['scripts/pwa.js'].replace(b'%BUILD%',version.encode())
    assert b'%BUILD%' not in files['scripts/pwa.js']
    info={'courseVersion':'1.4.3','package':'modular','build':version,'baseCommit':'af5f374543c8fe3a4ce65382a0509cd38a6a9f9b','resources':len(files)+1}
    files['release.json']=(json.dumps(info,ensure_ascii=False,indent=2)+'\n').encode()
    files['sw.js']=('const VERSION='+json.dumps(version)+';\nconst FILES='+json.dumps({k:sha(v) for k,v in sorted(files.items())},separators=(',',':'))+';\n').encode()+worker
    files['.nojekyll']=b''
    for path,b in sorted(files.items()):
        p=out/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b)
    print(version,len(files),'files',sum(map(len,files.values())),'bytes')
if __name__=='__main__':
    output(sys.argv[1] if len(sys.argv)>1 else ROOT/'build')
