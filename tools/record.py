"""Experiment: print what the recognizer reports for each word, in several voices. Usage: record.py browser part/parts"""
import base64, functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
site=tempfile.mkdtemp(); shutil.copytree(root+'/web',site,dirs_exist_ok=True); os.symlink(root+'/speech',site+'/speech')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=site)); threading.Thread(target=srv.serve_forever,daemon=True).start()
VOICES=[('es-419',130,50),('es',110,50),('es-419+f3',130,75),('es+f2',150,90)]
def wav(text,v):
    f=tempfile.mktemp('.wav'); subprocess.run(['espeak-ng','-v',v[0],'-s',str(v[1]),'-p',str(v[2]),'-w',f,text],check=True); return base64.b64encode(open(f,'rb').read()).decode()
RUN="""async([clip,words,shift])=>{
 window.M??=await (async()=>{await new Promise((o,n)=>{const s=document.createElement('script');s.src='speech/vosk.js';s.onload=o;s.onerror=n;document.head.append(s)});return Vosk.createModel(new URL('speech/es-0.42.tar.gz',location.href).href,-1)})();
 const c=window.C??=new OfflineAudioContext(1,48000,48000),b=await c.decodeAudioData(Uint8Array.from(atob(clip),x=>x.charCodeAt(0)).buffer),d=b.getChannelData(0);
 const lead=19200+shift,all=new Float32Array(lead+d.length+96000);for(let i=0;i<all.length;i++)all[i]=(Math.random()-.5)*.002;for(let i=0;i<d.length;i++)all[lead+i]+=d[i];
 const g=[...new Set(words.flatMap(w=>[w,w.split(' ').pop()])),'[unk]'],r=new M.KaldiRecognizer(48000,JSON.stringify(g)),out=[];r.setWords?.(true);
 let n=0,wake;const total=Math.floor(all.length/4096);
 const add=(k,t,conf)=>{const l=out.at(-1);if(l&&l[0]===k&&l[1]===t)l[2]++;else out.push([k,t,1,...(conf?[conf]:[])]);n++;wake?.()};
 r.on('partialresult',m=>add('p',m.result.partial||''));r.on('result',m=>add('r',m.result.text||'',m.result.result?.map(x=>+x.conf.toFixed(2))));
 for(let i=0;i<total;i++){const q=c.createBuffer(1,4096,48000);q.copyToChannel(all.subarray(i*4096,(i+1)*4096),0);r.acceptWaveform(q)}
 r.retrieveFinalResult();const end=Date.now()+20000;while(n<total+1&&Date.now()<end)await new Promise(o=>{wake=o;setTimeout(o,300)});r.remove();return out}"""
with sync_playwright() as p:
    kind=sys.argv[1]; b=p.chromium.launch(executable_path='/usr/bin/google-chrome') if kind=='chromium' else getattr(p,kind).launch()
    g=b.new_page(); g.set_default_timeout(120000); g.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); k,n=map(int,sys.argv[2].split('/'))
    for t in g.evaluate('TOPICS')[k-1::n]:
        words=[w[1] for w in t['words']]
        for w in words:
            for i,v in enumerate(VOICES): print('REC '+json.dumps([kind,t['id'],w,i,g.evaluate(RUN,[wav(w,v),words,i*1000])],ensure_ascii=False),flush=True)
    b.close()
