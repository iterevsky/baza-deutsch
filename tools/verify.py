"""Byte-for-byte reproduction and source asset checks. No network."""
from pathlib import Path
import tempfile,subprocess,sys,hashlib,json,re
root=Path(__file__).resolve().parents[1]
site=Path(sys.argv[1] if len(sys.argv)>1 else root).resolve()
sha=lambda b:hashlib.sha256(b).hexdigest()
def get(directory):
 return {p.relative_to(directory).as_posix():sha(p.read_bytes()) for p in directory.rglob('*') if p.is_file()}
with tempfile.TemporaryDirectory() as t:
 p=Path(t)/'build'
 subprocess.run([sys.executable,str(root/'tools/build.py'),str(p)],check=True)
 expected_paths=get(p)
 actual_public={str(n):sha((site/n).read_bytes()) for n in expected_paths}
 assert actual_public==expected_paths,'Build differs'
 for d in ['assets','styles','scripts','icons']:
  assert {x.relative_to(site).as_posix() for x in (site/d).rglob('*') if x.is_file()}=={n for n in expected_paths if n.startswith(d+'/')},d
sw=(site/'sw.js').read_text()
expected=json.loads(re.search(r'const FILES=(\{[^\n]*\});',sw)[1])
actual=actual_public
assert expected=={n:h for n,h in actual.items() if n not in {'sw.js','.nojekyll'}}
src=root/'src/course'
mapping=json.loads((src/'Имена_файлов.json').read_text())
reg=json.loads((src/'Реестр_аудио.json').read_text())
assert len(mapping)==len(reg)==256 and set(reg)==set(mapping)
for k,f in mapping.items():
 assert sha((src/'Звук'/f).read_bytes())==sha((site/'assets/audio'/f).read_bytes())==reg[k]['sha256']
for key,name in {'art':'Обложка.png','king':'Буквы.png','sage':'Камертон.png','rain':'Дождь.png','board':'Доска.png'}.items():assert (site/f'assets/images/{key}.png').read_bytes()==(src/name).read_bytes()
assert len(list((site/'assets/fonts').glob('*.ttf')))==4
assert (site/'index.html').stat().st_size<100000
print('PASS:',len(actual),'files,',len(expected),'SW hashes; 256 MP3 and 5 illustrations exact')
