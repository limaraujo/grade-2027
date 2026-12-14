"""Servidor Python opcional para hospedar o build React, sem autenticação e sem banco."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import sys
import errno

ROOT = Path(__file__).resolve().parent / 'dist'
if not ROOT.is_dir():
    raise SystemExit('Build ausente. Execute: npm install && npm run build')
os.chdir(ROOT)

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        # A aplicação muda com frequência durante o desenvolvimento; sempre sirva o build atual.
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        super().end_headers()

    def do_GET(self):
        # Ignore conditional cache validators so the browser cannot reuse an old bundle.
        for header in ('If-Modified-Since', 'If-None-Match'):
            if header in self.headers:
                del self.headers[header]
        requested = self.path.split('?', 1)[0]
        if requested != '/' and not (ROOT / requested.lstrip('/')).is_file():
            self.path = '/index.html'
        return super().do_GET()

def iniciar(portas):
    for porta in portas:
        try:
            servidor = ThreadingHTTPServer(('127.0.0.1', porta), Handler)
        except OSError as erro:
            if erro.errno == errno.EADDRINUSE:
                continue
            raise
        with servidor:
            print(f'Abra http://127.0.0.1:{servidor.server_port}', flush=True)
            try:
                servidor.serve_forever()
            except KeyboardInterrupt:
                print('Servidor encerrado.', flush=True)
        return
    raise SystemExit('As portas 8000 a 8010 estão ocupadas. Use: python3 server.py 8011')

if __name__ == '__main__':
    if len(sys.argv) > 2 or (len(sys.argv) == 2 and not sys.argv[1].isdigit()):
        raise SystemExit('Uso: python3 server.py [porta]')
    iniciar([int(sys.argv[1])] if len(sys.argv) == 2 else range(8000, 8011))
