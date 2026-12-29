"""Checks the Speak button on the home screen, and that an open page switches to a new version by itself without cutting off a game.
The speech recognizer is a stand-in here; tools/speaktest.py uses the real one. Usage: python3 tools/updatetest.py [screenshot folder]"""
import http.server, os, re, shutil, sys, tempfile, threading
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out=sys.argv[1] if len(sys.argv)>1 else 'screenshots'; os.makedirs(out,exist_ok=True); errs=[]
site=tempfile.mkdtemp(); shutil.copytree(root+'/web',site,dirs_exist_ok=True); os.makedirs(site+'/speech')
open(site+'/speech/vosk.js','w').write("""window.Vosk={createModel:async()=>({KaldiRecognizer:class{constructor(){this.n=0;this.h={}}on(e,f){this.h[e]=f}
 acceptWaveform(){if(++this.n>6)this.h.partialresult({result:{partial:document.querySelector('#say b').textContent}})}retrieveFinalResult(){}remove(){}}})}""")
def version(v): open(site+'/version.js','w').write(f"const VERSION = '{v}';")
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a): super().__init__(*a,directory=site)
    def log_message(self,*a): pass
    def send_head(self): # this server compares file times in whole seconds, so two quick versions would look the same; GitHub compares content
        del self.headers['If-Modified-Since']; return super().send_head()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start(); url=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    def phone(w=412,h=839):
        g=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2).new_page(); g.set_default_timeout(8000); g.on('pageerror',lambda e:errs.append(str(e))); return g
    ready=lambda g: g.wait_for_function('navigator.serviceWorker.controller')
    is_version=lambda g,v: g.wait_for_function(f"typeof VERSION!=='undefined' && VERSION==='{v}' && document.querySelector('.home')")
    # Speaking, straight from the home screen
    version('test.1'); g=phone(); g.goto(url); g.screenshot(path=f'{out}/speak_home.png'); g.click('#speak'); g.screenshot(path=f'{out}/speak_ask.png'); g.click('#start')
    x,y=map(int,re.findall(r'\d+',g.locator('.gate p').inner_text())); g.locator('.opts button',has_text=re.compile(f'^{x*y}$')).click(); g.wait_for_selector('.mic:not(.wait)'); g.screenshot(path=f'{out}/speak_mic.png')
    for q in range(6):
        g.wait_for_function(f"parseFloat(document.querySelector('.progress i').style.width)>={q}*16"); g.locator('.mic:not(.yes)').click(force=True); g.wait_for_selector('.mic.yes'); g.wait_for_selector('.mic:not(.yes), .done')
    g.wait_for_selector('.done'); g.click('#again'); g.wait_for_selector('.mic'); g.click('[data-back]'); g.wait_for_selector('.home')
    # A new version while the home screen is open, then one in the middle of a game
    ready(g); version('test.2'); g.goto(url); is_version(g,'test.2')
    version('test.3'); g.goto(url); g.locator('.topic').first.click(); g.wait_for_timeout(2000); assert g.locator('.menu').count(),'a game must not be cut off'
    g.click('[data-back]'); is_version(g,'test.3'); assert g.evaluate("JSON.parse(localStorage.getItem('lolo-v1')).days.length")==1
    # A page from the first versions, which has no way to switch by itself
    version('2026.12.3'); js=open(site+'/app.js').read(); open(site+'/app.js','w').write(re.sub(r"  if \(navigator\.serviceWorker\.controller\).*\n",'',js)); assert open(site+'/app.js').read()!=js
    o=phone(); o.goto(url); ready(o); o.wait_for_timeout(500); open(site+'/app.js','w').write(js); version('test.4'); o.goto(url); is_version(o,'test.4')
    o.wait_for_timeout(1500); is_version(o,'test.4') # and it settles
    s=phone(320,560); s.goto(url); s.screenshot(path=f'{out}/speak_home_320.png'); cut=s.evaluate("[...document.querySelectorAll('.dock .big')].filter(e=>e.scrollWidth>e.clientWidth||e.getBoundingClientRect().right>innerWidth).map(e=>e.id)"); assert not cut,cut
    b.close()
print('update test passed; errors',errs); assert not errs
