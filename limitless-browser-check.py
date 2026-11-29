from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import json, os, subprocess, tempfile, threading
folder=Path(__file__).parent
fixture=dict(tasks=[dict(id=1,name='Write the outline',step='Draft three bullets',area='Academy',xp=40,pin=True,done=False)],stats={},notes={},wardrobe=[],reward='A book',target=100,photoHidden=True)
probe='''<script>setTimeout(()=>{try{const q=s=>document.querySelector(s);q('#play-today').click();q('[data-play-start="1"]').click();q('#play-evidence').value='Three bullets';q('#play-finish').click();if(xp()!==40||tally()[0]!==1||!q('#play-result').textContent.includes('+40 XP')||!q('#play-result').textContent.includes('Three bullets')||!s.limitless.evidence[1])throw Error('completion feedback');go('HQ');if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow');document.body.dataset.limitless='pass'}catch(e){document.body.dataset.limitless=String(e)}},750)</script>'''
class H(BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def reply(self,b,t):
  self.send_response(200);self.send_header('Content-Type',t);self.end_headers();self.wfile.write(b.encode())
 def do_GET(self):
  if self.path=='/api/state':return self.reply(json.dumps(dict(state=fixture,rev=1)),'application/json')
  if self.path=='/academy.js':return self.reply('','application/javascript')
  checks=probe
  if os.environ.get('HQ_TEST_JARVIS'):
   checks+= '''<script>setTimeout(()=>{try{go('JARVIS');const q=id=>document.getElementById(id);q('jarvis-question').value='Next move';jarvisMakeBrief();if(q('jarvis-export').value.includes('HQ context:'))throw Error('default overshare');q('jarvis-include').checked=true;jarvisMakeBrief();if(!q('jarvis-export').value.includes('earnedXP'))throw Error('missing opt-in context');document.body.dataset.jarvis='pass'}catch(e){document.body.dataset.jarvis=String(e)}},1250)</script>'''
  return self.reply((folder/os.environ.get('HQ_TEST_HTML','index.html')).read_text(encoding='utf8').replace('</body>',checks+'</body>'),'text/html;charset=utf-8')
 def do_POST(self):
  H.last=json.loads(self.rfile.read(int(self.headers['Content-Length'])))['state'];self.reply('{"rev":2}','application/json')
if __name__=='__main__':
 server=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=server.serve_forever,daemon=True).start()
 try:
  for width in (390,1280):
   H.last=None
   with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
    result=subprocess.run([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless','--disable-gpu','--no-first-run','--user-data-dir='+d,'--window-size='+str(width)+',850','--virtual-time-budget=4500','--dump-dom',f'http://127.0.0.1:{server.server_port}/'],capture_output=True,timeout=45)
    import re
    report=re.findall(b'<body data-limitless="[^"]+"',result.stdout)
    print(width,report)
    assert b'<body data-limitless="pass"' in result.stdout
    if os.environ.get('HQ_TEST_JARVIS'): assert b'data-jarvis="pass"' in result.stdout
    assert H.last['limitless']['evidence']['1']['note']=='Three bullets'
 finally:server.shutdown()
