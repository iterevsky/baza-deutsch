"""Serve a static build at the exact GitHub Pages subpath."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit,unquote
import sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'build').resolve()
class Handler(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  rel=unquote(urlsplit(path).path)
  if rel.startswith('/baza-deutsch/'):
   return super().translate_path('/'+rel[len('/baza-deutsch/'):])
  return str(root/'__not_found__')
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=root,**kwargs)
 def do_GET(self):
  if self.path=='/':
   self.send_response(302);self.send_header('Location','/baza-deutsch/');self.end_headers();return
  super().do_GET()
print('http://127.0.0.1:4173/baza-deutsch/')
ThreadingHTTPServer(('127.0.0.1',4173),Handler).serve_forever()
