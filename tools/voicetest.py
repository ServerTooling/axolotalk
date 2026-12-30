"""Checks that no spoken line is cut off when the app moves on, using a pretend voice that starts late, as Android voices do,
and a phone that goes quiet for a moment after the microphone closes.
Usage: python3 tools/voicetest.py [chromium, firefox or webkit]"""
import http.server, os, re, shutil, sys, tempfile, threading
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); errs=[]
site=tempfile.mkdtemp(); shutil.copytree(root+'/web',site,dirs_exist_ok=True); os.makedirs(site+'/speech')
open(site+'/speech/vosk.js','w').write("""window.Vosk={createModel:async()=>({KaldiRecognizer:class{constructor(){this.n=0;this.h={}}on(e,f){this.h[e]=f}
 acceptWaveform(){if(++this.n>4&&!window.deaf)this.h.partialresult({result:{partial:document.querySelector('#say b').textContent}})}retrieveFinalResult(){}remove(){}}})}""")
VOICE="""window.lines=[]; let q=[],now=null; const DELAY=800;
 class U{constructor(t){this.text=t;this.rate=1}}; window.SpeechSynthesisUtterance=U;
 const fire=(u,e)=>setTimeout(()=>u['on'+e]?.({type:e}),0);
 const run=()=>{ if(now||!q.length)return; const u=now=q.shift(),l=lines.find(x=>x.u===u);
  u.t=setTimeout(()=>{ l.state='speaking'; fire(u,'start'); u.t=setTimeout(()=>{ l.state=l.lost?'start lost':'finished'; now=null; fire(u,'end'); run(); },(300+u.text.length*75)/u.rate); },DELAY); };
 Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'es-MX'},{lang:'en-US'}],get speaking(){return !!now},get pending(){return !!q.length},
  speak(u){ lines.push({u,text:u.text,state:'waiting',lost:performance.now()<(window.quietUntil||0)}); q.push(u); run(); },
  cancel(){ for(const u of [now,...q]) if(u){ clearTimeout(u.t); lines.find(x=>x.u===u).state='cut off'; fire(u,'error'); } now=null; q=[]; }}});"""
MIC="window.quietUntil=0;window.callMode=false;MediaDevices.prototype.getUserMedia=async({audio:a})=>{if(['echoCancellation','noiseSuppression','autoGainControl'].some(k=>a[k]!==false))callMode=true;const c=new AudioContext(),d=c.createMediaStreamDestination(),o=c.createOscillator();o.connect(d);o.start();const t=d.stream.getTracks()[0],stop=t.stop.bind(t);t.stop=()=>{stop();quietUntil=performance.now()+1150};return d.stream};"
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a): super().__init__(*a,directory=site)
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    kind=sys.argv[1] if len(sys.argv)>1 else 'chromium'
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome') if kind=='chromium' else getattr(p,kind).launch()
    def page():
        g=b.new_context(viewport={'width':412,'height':839}).new_page(); g.set_default_timeout(12000); g.on('pageerror',lambda e:errs.append(str(e))); g.add_init_script(VOICE); g.add_init_script(MIC)
        g.add_init_script("localStorage.setItem('lolo-v1',JSON.stringify({opt:{hints:false,talk:true}}))"); g.goto(f'http://127.0.0.1:{srv.server_port}/'); return g
    # Each check answers one question right, then waits for the next one and looks at the lines said in between.
    def lines_after(g,act,moved):
        g.wait_for_function("lines.length && lines.at(-1).state==='finished'"); g.evaluate('lines.length=0'); act(); g.wait_for_function(moved)
        said=g.evaluate("lines.map(l=>[l.text,l.state])"); return said[:-1] # the last line belongs to the next question
    def check(name,said,want):
        ok=[t for t,s in said if s=='finished']; print(f'{name}: {said}')
        if want not in ok or any(s in('cut off','start lost') for _,s in said): errs.append(f'{name}: cut off')
    ids="(()=>{const e=document.querySelector('#say b').textContent;for(const t of TOPICS)for(const w of t.words)if(w[1]===e)return w[0]})()"
    bar=lambda n: f"parseFloat(document.querySelector('.progress i').style.width)>{n}"
    def start(k): g=page(); g.locator('.topic').first.click(); g.locator(f'[data-k={k}]').click(force=True); return g
    g=start('talk'); g.wait_for_selector('.mic:not(.wait)'); w=g.locator('#say b').inner_text()
    check('Speak, right',lines_after(g,lambda: g.locator('.mic').click(force=True),f"document.querySelector('#say b').textContent!=={w!r} && lines.length>1"),'¡Muy bien!')
    g.evaluate('window.deaf=true'); g.wait_for_function("lines.at(-1).state==='finished'"); g.evaluate('lines.length=0'); w=g.locator('#say b').inner_text(); g.locator('.mic').click(force=True); g.wait_for_function("lines.length && lines.at(-1).state!=='waiting' && lines.at(-1).state!=='speaking'",timeout=15000)
    if g.evaluate('callMode'): errs.append('the microphone puts Android in phone call mode')
    check('Speak, try again',g.evaluate("lines.map(l=>[l.text,l.state])"),w)
    g=start('listen'); g.wait_for_selector('.ans'); i,w=g.evaluate(ids),g.locator('#say b').inner_text()
    check('Listen',lines_after(g,lambda: g.locator(f'.ans[data-id={i}]').click(force=True),f"document.querySelector('#say b').textContent!=={w!r} && lines.length>1"),w)
    w=g.locator('#say b').inner_text(); g.wait_for_function("lines.at(-1).state==='finished'"); i=g.evaluate(ids); no=g.locator(f'.ans:not([data-id={i}])').first; name=g.evaluate("i=>TOPICS[0].words.find(w=>w[0]===i)[1]",no.get_attribute('data-id'))
    check('Listen, wrong',lines_after(g,lambda: no.click(force=True),"!!document.querySelector('.ans.hint') && lines.length>1"),name)
    g=start('match'); x=g.locator('.mc').first.get_attribute('data-id'); g.evaluate("lines.push({text:'',state:'finished'})")
    ids3=list(dict.fromkeys(g.locator('.mc').evaluate_all('e=>e.map(x=>x.dataset.id)')))
    for x in ids3[:2]: g.locator(f'.mc[data-id={x}][data-k=p]').click(); g.locator(f'.mc[data-id={x}][data-k=s]').click(); g.wait_for_function("lines.at(-1).state==='finished'")
    x=ids3[2]; check('Match',lines_after(g,lambda: (g.locator(f'.mc[data-id={x}][data-k=p]').click(),g.locator(f'.mc[data-id={x}][data-k=s]').click()),"!document.querySelector('.mc.done')")+[['next round','finished']],'next round')
    g=start('pop'); g.wait_for_selector('.bub'); i,w=g.evaluate(ids),g.locator('#say b').inner_text()
    check('Pop',lines_after(g,lambda: [g.locator(f'.bub[data-id={i}]:not(.pop)').first.dispatch_event('pointerdown') for _ in range(2)],f"document.querySelector('#say b').textContent!=={w!r} && lines.length>1"),w)
    g=start('build'); es=g.evaluate('TOPICS[0].say[0][1]'); words=[x.strip('.,¡!¿?').lower() for x in es.split()]
    def build():
        for x in words: g.locator('.tile:not(.used)',has_text=re.compile(f'^{x}$')).first.click(); g.wait_for_function("lines.at(-1).state==='finished'") if x!=words[-1] else None
    said=lines_after(g,build,"document.querySelectorAll('.slot.full').length===0 && lines.length>4"); check('Build',said,es)
    g=page(); g.locator('.tale').first.click(); st=g.evaluate('STORIES[0]'); k=next(n for n,x in enumerate(st['pages']) if isinstance(x,dict)); [g.click('#next') for _ in range(k)]; a=st['pages'][k]['a']; w=g.evaluate(f"TOPICS.flatMap(t=>t.words).find(w=>w[0]==='{a}')[1]")
    check('Story question',lines_after(g,lambda: g.locator(f'.ans[data-id={a}]').click(force=True),"!!document.querySelector('.set-scene') && lines.length>1"),w)
    b.close()
print(kind,'voice test','failed' if errs else 'passed',errs); assert not errs
