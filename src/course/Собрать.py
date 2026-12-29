"""Сборка автономного учебника. Достаточно Python 3.8 или новее."""
import json
from base64 import b64encode
from pathlib import Path

here = Path(__file__).resolve().parent

def read(name):
    return (here / name).read_text(encoding="utf-8")

def encode(name):
    return b64encode((here / name).read_bytes()).decode("ascii")

index = json.loads(read("Реестр_аудио.json"))
files = json.loads(read("Имена_файлов.json"))
assert set(index) == set(files), "Сверьте список аудиофайлов с реестром"
sounds = {k: encode("Звук/" + files[k]) for k in index}
html = read("template.html")
items = dict(CSS=read("Шрифты.css")+read("style.css")+read("mouth.css")+read("abc.css")+read("history.css")+read("release.css")+read("book14.css"),
             APP="\n".join(read(k) for k in ["abc.js","extras.js","app.js","practice.js","reader.js"]), CONTENT=read("content.js")+"\n"+read("lessons.js"), MOUTH=read("mouth.js"),
             EXTRA=read("sprache.js"), REFS=read("refs.html"), ART=encode("Обложка.png"),
             KING=encode("Буквы.png"), SAGE=encode("Камертон.png"),
             RAIN=encode("Дождь.png"), BOARD=encode("Доска.png"),
             INFO=json.dumps(index,ensure_ascii=False), MP3=json.dumps(sounds))
for key, value in items.items():
    label = "%"+key+"%"
    assert html.count(label)==1, label
    html = html.replace(label, value)
out = here.parent / "Сборка.html"
out.write_bytes(html.encode("utf-8"))
print(out.name, len(index))

