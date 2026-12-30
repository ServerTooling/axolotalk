"""Plays the speaking game with a computer voice in place of the microphone, using the real speech recognizer.
Needs espeak-ng and speech/es-0.42.tar.gz (tools/get-speech-model.sh). Usage: python3 tools/speaktest.py [screenshot folder] [chromium, firefox or webkit] [part, such as 1/3]"""
import base64, functools, http.server, os, re, subprocess, sys, tempfile, threading, shutil
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out=sys.argv[1] if len(sys.argv)>1 else 'screenshots'; os.makedirs(out,exist_ok=True)
site=tempfile.mkdtemp(); shutil.copytree(root+'/web',site,dirs_exist_ok=True); os.symlink(root+'/speech',site+'/speech')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=site)); threading.Thread(target=srv.serve_forever,daemon=True).start()
def wav(text):
    f=tempfile.mktemp('.wav'); subprocess.run(['espeak-ng','-v','es-419','-s','130','-w',f,text],check=True); return base64.b64encode(open(f,'rb').read()).decode()
FAKE_MIC="""window.clip=null; MediaDevices.prototype.getUserMedia=async()=>{const c=new AudioContext(),d=c.createMediaStreamDestination();
 const b=await c.decodeAudioData(Uint8Array.from(atob(clip),x=>x.charCodeAt(0)).buffer),s=c.createBufferSource(); s.buffer=b; const v=c.createGain(); v.gain.value=.15; s.connect(v).connect(d); // quiet, because the app turns off the browser's volume boost
  s.start(c.currentTime+.4); return d.stream};"""
# Said first word, asked for second: pairs that the recognizer mixes up in its first guesses
TRICKY={'el helado':'el agua','la sandía':'las uvas','tres':'dos','leer':'nadar','la nube':'el viento','la nieve':'la nube'}
logs=[]; errs=[]; right=[]; missed=[]; fooled=[]; wrongs=0
with sync_playwright() as p:
    kind=sys.argv[2] if len(sys.argv)>2 else 'chromium' # webkit is the engine inside Safari
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome') if kind=='chromium' else getattr(p,kind).launch()
    g=b.new_context(viewport={'width':384,'height':780}).new_page(); g.add_init_script(FAKE_MIC); g.set_default_timeout(8000)
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:logs.append(m.text))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); part,parts=map(int,sys.argv[3].split('/')) if len(sys.argv)>3 else (1,1); T=list(enumerate(g.evaluate('TOPICS')))[part-1::parts]
    for i,(at,t) in enumerate(T):
        g.locator('.topic').nth(at).click(); g.locator('[data-k=talk]').click(force=True)
        if i==0:
            g.screenshot(path=f'{out}/speak_setup.png'); g.click('#start')
            x,y=map(int,re.findall(r'\d+',g.locator('.gate p').inner_text())); g.locator('.opts button',has_text=re.compile(f'^{x*y}$')).click()
            g.wait_for_timeout(300); g.screenshot(path=f'{out}/speak_wait.png'); g.wait_for_selector('.mic',timeout=120000)
        for q in range(6):
            es=g.locator('#say b').inner_text(); at=g.evaluate("document.querySelector('.progress i').style.width")
            moved=lambda: g.wait_for_function('w=>document.querySelector(".done")||document.querySelector(".progress i").style.width!==w',arg=at) # Lolo finishes talking first
            def say(text):
                g.wait_for_selector('.mic:not(.wait)',timeout=60000)
                g.evaluate('c=>{clip=c}',wav(text)); g.locator('.mic').click(force=True)
                if q==0 and i==0 and text==es: g.wait_for_timeout(700); g.screenshot(path=f'{out}/speak.png')
                g.wait_for_selector('.mic:not(.on), .gate',timeout=15000)
                if g.locator('.gate').count(): sys.exit('Speaking stopped: '+str(logs[-5:]))
                return g.locator('.mic.yes').count()>0
            if es in TRICKY or i<3 and q<2: # a different word must not count
                other=TRICKY.get(es) or next(w[1] for w in t['words'] if w[1]!=es); wrongs+=1
                if say(other): fooled.append(f'{other} for {es}'); moved(); continue
            if say(es): right.append(es); moved()
            else:
                missed.append(es)
                if not g.locator('#skip').count(): say(es)
                if g.locator('.mic.yes').count(): moved()
                else: g.click('#skip'); moved()
        g.wait_for_selector('.done'); g.evaluate('loloBack()'); g.evaluate('loloBack()')
    b.close()
n=len(right)+len(missed); print(f'Right word accepted: {len(right)} of {n}. Missed: {missed}'); print(f'Wrong word accepted: {len(fooled)} of {wrongs}. {fooled}'); print('errors',errs)
assert not errs and len(right)>=.6*n and not fooled
