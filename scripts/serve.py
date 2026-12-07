"""A local/LAN preview that serves public game files only."""
import argparse, socket, posixpath
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit
ROOT = Path(__file__).resolve().parent.parent
PUBLIC = {'index.html', 'firebase-config.js', 'manifest.json', 'robots.txt'}
class PublicGame(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        parts = Path(path.lstrip('/')).parts
        safe = not any(p.startswith('.') or p == '..' for p in parts)
        name = parts[0] if parts else 'index.html'
        video = len(parts)==2 and name=='output' and (parts[1]=='chapter-1-solution.html' or parts[1].startswith('tukloo-chapter-1-solution') and Path(parts[1]).suffix in {'.mp4','.jpg','.srt','.txt'})
        allowed = video or name in {'js', 'css', 'assets'} or name in PUBLIC or (name.startswith('chapter-') and name.endswith('.html'))
        if not safe or not allowed or (ROOT / path.lstrip('/')).is_dir() and path != '/':
            self.send_error(404); return
        super().do_GET()
    def do_HEAD(self):
        self.do_GET()
    def log_message(self, *args): pass
if __name__ == '__main__':
    parser = argparse.ArgumentParser(); parser.add_argument('--port', type=int, default=4173); parser.add_argument('--bind', default='0.0.0.0'); args=parser.parse_args()
    def handler(*a, **kw): return PublicGame(*a, directory=str(ROOT), **kw)
    server=ThreadingHTTPServer((args.bind,args.port), handler)
    print(f'Tukloo: http://localhost:{args.port}', flush=True)
    try:
        sock=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); sock.connect(('192.0.2.1',80)); address=sock.getsockname()[0]; sock.close()
        print(f'Phone/iPad on the same Wi-Fi: http://{address}:{args.port}', flush=True)
    except OSError: pass
    server.serve_forever()
