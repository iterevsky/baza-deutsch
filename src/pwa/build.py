"""Версия 1.4.2. python build.py папка_исходников_1.4.1 пустой_каталог
Генератор не читает историю и не публикует данные. Для нового выпуска обновите VERSION и подпись клиента."""
from pathlib import Path
import hashlib, json, sys, shutil, tempfile, subprocess
H=Path(__file__).resolve().parent
VERSION="1.4.2"
EXPECTED='7ffcbcfd1e3f04d8d50e3ffd9aa5e485d07a16200e777df769113f72af9f9cff'
sha=lambda data:hashlib.sha256(data).hexdigest()
def patch(s,a,b):
 if s.count(a)!=1:raise ValueError('Нужен ровно один фрагмент '+a)
 return s.replace(a,b)
def course(src):
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp)
  shutil.copytree(src,root/'Исходники')
  subprocess.run([sys.executable,'Исходники/Собрать.py'],cwd=root,check=True,capture_output=True)
  raw=(root/'Сборка.html').read_bytes()
  if sha(raw)!=EXPECTED:raise ValueError('Исходный учебник расходится с принятым 1.4.1')
  return raw.decode('utf8')
def shell(text):
 # Номер издания меняется. Имя пространства истории, формат и очередь записи сохранены.
 a="const edition=old?'1.2':j.course===version13?'1.3':j.course===version14?'1.4':'1.4.1'"
 text=patch(text,a,a[:-7]+"(j.edition==='1.4.1'?'1.4.1':'1.4.2')")
 for x in ['Издание 1.4.1','Начало A1 · 1.4.1','Немецкий · 1.4.1',"edition:'1.4.1'",'занятия_1.4.1_','историю версии 1.4.1','немецкого в версии 1.4.1']:
  text=patch(text,x,x.replace('1.4.1',VERSION))
 text=text.replace('1.2, 1.3, 1.4 и 1.4.1','1.2, 1.3, 1.4, 1.4.1 и 1.4.2').replace('1.2, 1.3, 1.4 или 1.4.1','1.2, 1.3, 1.4, 1.4.1 или 1.4.2')
 text=patch(text,'отдельно от прежних версий','в общем журнале с 1.4.1 по тому же адресу сайта')
 text=patch(text,'Для переноса из 1.4 скачайте копию в старой книге в разделе «Мой прогресс» и выберите её здесь.','Для переноса из локального файла на сайт откройте старую книгу. В «Мой прогресс» → «Копия и перенос» скачайте копию, затем выберите её здесь. Локальный файл и сайт не обмениваются записями автоматически.')
 text=patch(text,'Сохранятся другие курсы, прежняя версия, ранее скачанные копии и выбранная тема.','Если Вы пользовались 1.4.1 на этом сайте, у неё общий журнал с 1.4.2. Сохранятся другие курсы, ранее скачанные копии и выбранная тема.')
 text=patch(text,'Другие курсы и прежняя версия останутся без изменений.','Версия 1.4.1 на этом сайте использует тот же журнал. Другие курсы не изменятся.')
 text=patch(text,'Синтетическая речь · Работает без сети','Синтетическая речь · Начало A1')
 text=patch(text,'<meta name="theme-color" content="#f8f4ea">','''<meta name="theme-color" content="#103f36">
<meta name="description" content="БАЗА. DEUTSCH — немецкий язык с нуля. Введение и шесть занятий с озвучкой, начало A1.">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="БАЗА Deutsch">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="./icons/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="./icons/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon.png">''')
 text=patch(text,'БАЗА. Немецкий язык с нуля · Издание','БАЗА. DEUTSCH · Немецкий язык с нуля · Издание')
 icon='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/></svg>'
 entry='<button type="button" data-pwa142>'+icon+'<span class="action142">Установка и доступ без сети</span></button>'
 before='Ответьте тем же словом.</small></div></div>'
 text=patch(text,before,before[:-6]+'<div class="entry142">'+entry+'<span role="status" class="brief142"></span></div></div>')
 text=patch(text,'<p><b>Учиться</b> открывает',entry.replace('type="button"','type="button" class="help142"')+'<p><b>Учиться</b> открывает')
 text=patch(text,'<body>','<style>\n'+(H/'pwa.css').read_text('utf8')+'</style>\n<body>')
 return patch(text,'</body></html>','<script>\n'+(H/'client.js').read_text('utf8')+'</script></body></html>')
def build(src,out):
 if out.exists() and any(out.iterdir()):raise ValueError('Укажите пустую папку')
 out.mkdir(exist_ok=True,parents=True)
 resources=['manifest.webmanifest']+['icons/'+k+'.png' for k in ('192','512','maskable-512','apple-touch-icon','favicon-16','favicon-32')]
 files={p:(H/p).read_bytes() for p in resources}
 worker=(H/'worker.js').read_bytes()
 text=shell(course(src))
 fingerprint=sha(text.encode()+worker+json.dumps({k:sha(v) for k,v in files.items()}).encode())[:12]
 version=VERSION+'-'+fingerprint
 files={'index.html':patch(text,'%BUILD%',version).encode('utf8'),**files}
 checks={k:sha(v) for k,v in files.items()}
 files['sw.js']=('const VERSION='+json.dumps(version)+';\nconst FILES='+json.dumps(checks,separators=(',',':'))+';\n').encode()+worker
 for name,data in files.items():
  dest=out/name
  dest.parent.mkdir(exist_ok=True)
  dest.write_bytes(data)
 print(version,sha(files['index.html']),len(files),'файлов')
if __name__=='__main__':build(Path(sys.argv[1]),Path(sys.argv[2]))

