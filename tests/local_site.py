"""Временный HTTP-сайт на loopback. Одному адресу сначала можно назначить прежнюю книгу."""
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from contextlib import contextmanager
from urllib.parse import urlsplit, unquote
from hashlib import sha256
import mimetypes, shutil

ROOT = '/baza-deutsch/'
BASE_HASH = '7ffcbcfd1e3f04d8d50e3ffd9aa5e485d07a16200e777df769113f72af9f9cff'
def digest(path):
    return sha256(path.read_bytes()).hexdigest()

class Site(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.server.unplugged:
            return self.send_error(503)
        link = unquote(urlsplit(self.path).path)
        if not link.startswith(ROOT):
            return self.send_error(404)
        name = link[len(ROOT):] or 'index.html'
        base = self.server.directory
        f = (base/name).resolve()
        if base not in f.parents or not f.is_file():
            return self.send_error(404)
        if self.server.previous is not None:
            if name != 'index.html':
                return self.send_error(404)
            f = self.server.previous
        self.send_response(200)
        mime = {'.webmanifest':'application/manifest+json', '.js':'text/javascript', '.html':'text/html; charset=utf-8'}.get(f.suffix)
        self.send_header('Content-Type', mime or mimetypes.guess_type(name)[0] or 'application/octet-stream')
        if name=='index.html':
            self.send_header('X-Test-Source',self.server.hashes[f])
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(f.stat().st_size))
        self.end_headers()
        try:
            with f.open('rb') as src: shutil.copyfileobj(src,self.wfile,256*1024)
        except (ConnectionResetError,BrokenPipeError):
            pass
    def log_message(self,*args):
        pass

@contextmanager
def serve(directory,previous=None):
    directory = Path(directory).resolve()
    assert (directory/'index.html').is_file(), directory
    with ThreadingHTTPServer(('127.0.0.1',0), Site) as server:
        server.directory = directory
        server.previous = previous
        server.unplugged = False
        server.hashes={directory/'index.html':digest(directory/'index.html')}
        if previous: server.hashes[previous]=digest(previous)
        server.url = 'http://127.0.0.1:%d%s'%(server.server_port,ROOT)
        server.worker = Thread(target=server.serve_forever,daemon=True)
        server.worker.start()
        try:
            yield server
        finally:
            server.shutdown()
            server.worker.join()

