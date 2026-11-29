"""Ascension HQ: local-only JSON state server (standard library only)."""
import http.client
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import logging
from logging.handlers import RotatingFileHandler
import os
from pathlib import Path
import socket
import sys
import tempfile
import threading
import time
import webbrowser

HOST = '127.0.0.1'
PORT = 48731
LIMIT = 16 * 1024 * 1024
MARK = 'AscensionHQ/1'
HOSTING_LOG_BYTES = 64 * 1024
STATIC = {
    '/': ('index.html', 'text/html; charset=utf-8'),
    '/index.html': ('index.html', 'text/html; charset=utf-8'),
    '/academy.js': ('academy.js', 'text/javascript; charset=utf-8'),
    '/manifest.webmanifest': ('manifest.webmanifest', 'application/manifest+json'),
    '/sw.js': ('sw.js', 'text/javascript; charset=utf-8'),
    '/hq-icon-192.png': ('hq-icon-192.png', 'image/png'),
    '/hq-icon-512.png': ('hq-icon-512.png', 'image/png'),
}


def encode(value):
    return json.dumps(value, separators=(',', ':'), allow_nan=False).encode('ascii')


def valid(obj):
    return (isinstance(obj, dict) and set(obj) == {'rev', 'state'} and type(obj['rev']) is int
            and obj['rev'] >= 0 and (obj['state'] is None or isinstance(obj['state'], dict)))


def atomic(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        tmp = Path(f.name)
    try:
        with tmp.open('wb') as f:
            f.write(data); f.flush(); os.fsync(f.fileno())
        retry_windows_share(os.replace, tmp, path)
    finally:
        retry_windows_share(tmp.unlink, missing_ok=True)


def retry_windows_share(action, *args, **kwargs):
    for attempt in range(8):
        try:
            return action(*args, **kwargs)
        except PermissionError as error:
            if getattr(error, 'winerror', None) not in (5, 32, 33) or attempt == 7:
                raise
            time.sleep(0.05 * (attempt + 1))


class Store:
    def __init__(self, root):
        self.path = root / '.hq-data' / 'state.json'
        self.lock = threading.Lock()

    def load(self):
        try:
            data = self.path.read_bytes()
        except FileNotFoundError:
            if any(self.path.parent.glob('backup-*.json')):
                raise OSError('missing primary')
            return {'state': None, 'rev': 0}
        current = json.loads(data)
        if not valid(current): raise ValueError('invalid primary')
        return current

    def save(self, obj):
        with self.lock:
            current = self.load()
            n = current['rev']
            if n != obj['rev']: return 409, {'rev': n}
            new = encode({'rev': n+1, 'state':obj['state']})
            directory = self.path.parent
            directory.mkdir(exist_ok=True)
            # Back up the previous commit before replacing the primary.
            if self.path.exists():
                atomic(directory / f'backup-{n:020d}.json', encode(current))
                for old in sorted(directory.glob('backup-[0-9]*.json'))[:-5]: old.unlink()
            atomic(self.path, new)
            return 200, {'rev':n+1}


class Server(ThreadingHTTPServer):
    allow_reuse_address = False
    def server_bind(self):
        if os.name == 'nt': self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()

    def handle_error(self, request, client_address):
        self.hosting_log.warning('request_failed')


class HostingLog(RotatingFileHandler):
    def handleError(self, record):
        pass  # Diagnostics must not interrupt saves or dump exception details.


class Handler(BaseHTTPRequestHandler):
    timeout = 10
    def log_message(self, *args): pass  # No state, headers, or query strings in logs.

    def reply(self, status, body, mime='application/json'):
        if not isinstance(body, bytes): body = encode(body)
        self.send_response(status)
        for k,v in [('Content-Type',mime), ('Content-Length',str(len(body))), ('Cache-Control','no-store'),
                    ('X-Content-Type-Options','nosniff'), ('Cross-Origin-Resource-Policy','same-origin'),
                    ('X-Frame-Options','DENY'), ('X-HQ-Server',MARK)]: self.send_header(k,v)
        self.end_headers(); self.wfile.write(body)

    def allowed(self):
        host = f'{HOST}:{self.server.server_port}'
        origin = self.headers.get_all('Origin', [])
        return (self.headers.get_all('Host') == [host] and (origin == ['http://'+host] or
                (not origin and self.command == 'GET')) and all(x in ('same-origin','none') for x in self.headers.get_all('Sec-Fetch-Site', [])))

    def do_GET(self):
        if not self.allowed(): return self.reply(403, {'error':'origin denied'})
        path = self.path.partition('?')[0]
        try:
            if path == '/api/health':
                return self.reply(200, {'status': 'ok'})
            if path == '/api/state':
                with self.server.store.lock: data = encode(self.server.store.load())
                return self.reply(200, data)
            if path in STATIC:
                name, mime = STATIC[path]; file = self.server.root / name
                if file.resolve() == file and file.is_file(): return self.reply(200, file.read_bytes(), mime)
            return self.reply(404, {'error':'not found'})
        except (OSError, ValueError, RecursionError):
            self.server.hosting_log.warning('state_read_failed' if path == '/api/state' else 'asset_read_failed')
            self.reply(500, {'error':'unable to read local data'})

    def do_POST(self):
        if not self.allowed(): return self.reply(403, {'error':'origin denied'})
        if self.path != '/api/state': return self.reply(404, {'error':'not found'})
        if self.headers.get_content_type() != 'application/json': return self.reply(415, {'error':'expected JSON'})
        try:
            sizes = self.headers.get_all('Content-Length', [])
            if len(sizes)!=1 or not sizes[0].isascii() or not sizes[0].isdigit() or 'Transfer-Encoding' in self.headers: raise ValueError()
            size = int(sizes[0])
            if size > LIMIT: return self.reply(413, {'error':'request too large'})
            raw = self.rfile.read(size)
            if len(raw)!=size: raise ValueError()
            obj = json.loads(raw.decode('utf-8'))
            if not valid(obj): raise ValueError()
            encode(obj)  # Reject non-finite numbers before touching disk.
        except (ValueError, RecursionError, TimeoutError): return self.reply(400, {'error':'invalid request'})
        try: result = self.server.store.save(obj)
        except (OSError, ValueError, RecursionError):
            self.server.hosting_log.warning('state_write_failed')
            result = 500, {'error':'store unavailable; original retained'}
        self.reply(*result)


def serve(root, port=PORT, browser=False):
    with Server((HOST,port), Handler) as s:
        s.root = root.resolve(); s.store = Store(s.root)
        s.hosting_log = logging.Logger('ascension-hq')  # Not attached to root handlers.
        log_handler = logging.NullHandler()
        try:
            directory = s.store.path.parent
            directory.mkdir(mode=0o700, exist_ok=True)
            log_handler = HostingLog(directory / 'hosting.log', maxBytes=HOSTING_LOG_BYTES,
                                     backupCount=2, encoding='utf-8', delay=True)
            formatter = logging.Formatter('%(asctime)sZ %(levelname)s %(message)s', '%Y-%m-%dT%H:%M:%S')
            formatter.converter = time.gmtime
            log_handler.setFormatter(formatter)
        except OSError:
            pass  # A failed log setup is not a reason to take the service offline.
        s.hosting_log.addHandler(log_handler)
        try:
            s.hosting_log.info('server_started')
            url = f'http://{HOST}:{s.server_port}/'
            if sys.stdout is not None:  # pythonw.exe runs without a console.
                print(url, flush=True)
            if browser: webbrowser.open(url)
            s.serve_forever()
        finally:
            s.hosting_log.removeHandler(log_handler)
            log_handler.close()


if __name__ == '__main__':
    launch = '--open' in sys.argv
    try: serve(Path(__file__).parent, browser=launch)
    except OSError:
        if not launch: raise
        c = http.client.HTTPConnection(HOST,PORT,timeout=2)
        try:
            c.request('GET','/api/health'); r = c.getresponse()
            if r.getheader('X-HQ-Server') != MARK: raise SystemExit('Port occupied by another service.')
        finally: c.close()
        webbrowser.open(f'http://{HOST}:{PORT}/')
    except KeyboardInterrupt: pass
