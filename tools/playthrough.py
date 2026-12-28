"""Plays through the app at phone size and saves screenshots. Usage: python3 tools/playthrough.py [screenshot folder]"""
import os, re, sys
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out=sys.argv[1] if len(sys.argv)>1 else 'screenshots'; os.makedirs(out,exist_ok=True); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=b.new_context(viewport={'width':384,'height':780},device_scale_factor=1.5,has_touch=True,is_mobile=True)
    g=c.new_page(); g.set_default_timeout(4000); g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and errs.append(m.text))
    g.goto('file://'+root+'/web/index.html'); g.wait_for_timeout(500)
    s=lambda n:g.screenshot(path=f'{out}/{n}.png')
    wid=lambda es:g.evaluate("e=>{for(const t of TOPICS)for(const w of t.words)if(w[1]===e)return w[0]}",es)
    s('home')
    def topic(i): g.locator('.topic').nth(i).click(); g.wait_for_timeout(200)
    def run(i,shot):
        topic(i)
        if shot: s('topic')
        g.locator('[data-k=meet]').click(force=True); g.wait_for_timeout(700)
        if shot: s('meet')
        for _ in range(6): g.click('#next')
        g.wait_for_timeout(900)
        if shot: s('done')
        g.click('#on')
        for q in range(6):
            t=wid(g.locator('#say b').inner_text())
            if q==2:
                g.locator(f'.ans:not([data-id={t}])').first.click(); g.wait_for_timeout(1700)
            if shot and q in(0,2,4): s(f'listen{q}')
            g.locator(f'.ans[data-id={t}]').click(force=True); g.wait_for_timeout(1850)
        assert g.locator('.done').count(),'listen end'
        g.click('#on'); g.wait_for_timeout(300)
        for r in range(2):
            ids=list(dict.fromkeys(g.locator('.mc').evaluate_all('x=>x.map(e=>e.dataset.id)')))
            if r==0:
                g.locator(f'.mc[data-id={ids[0]}][data-k=p]').click(); g.locator(f'.mc[data-id={ids[1]}][data-k=s]').click(); g.wait_for_timeout(300)
                if shot: s('match')
                g.wait_for_timeout(1700); assert g.locator('.mc.open').count()==0
            for x in ids:
                g.locator(f'.mc[data-id={x}][data-k=p]').click(); g.locator(f'.mc[data-id={x}][data-k=s]').click(); g.wait_for_timeout(100)
            g.wait_for_timeout(2000)
        assert g.locator('.done').count(),'match end'
        g.click('#on'); g.wait_for_timeout(900)
        if shot: s('pop')
        for q in range(6):
            t=wid(g.locator('#say b').inner_text())
            for k in range(2): g.locator(f'.bub[data-id={t}]:not(.pop)').first.dispatch_event('pointerdown')
            g.wait_for_timeout(1500)
        assert g.locator('.done').count(),'pop end'
        g.click('#on'); g.wait_for_timeout(300)
        for q in range(4):
            want=[w.strip('.,').lower() for w in g.evaluate(f'TOPICS[{i}].say[{q}][1]').split()]
            tap=lambda w: g.locator('.tile:not(.used)',has_text=re.compile(f'^{w}$')).first.click()
            if q==2:
                for w in reversed(want): tap(w)
                g.wait_for_timeout(1600); assert g.locator('.slot.full').count()<len(want),'wrong order must be handed back'
                if shot: s('build')
                want=[w for w,x in zip(want,g.locator('.slot').all_inner_texts()) if not x]
            for w in want: tap(w)
            g.wait_for_timeout(1000)
            if shot and q==0: s('build_done')
            g.wait_for_timeout(2500)
        assert g.locator('.done').count(),'build end'
        assert g.locator('#on').inner_text()=='More'; g.click('#on'); g.wait_for_timeout(200)
    run(0,True)
    s('home2')
    g.click('#album'); g.wait_for_timeout(300); s('album'); assert g.evaluate('loloBack()')
    topic(0); g.locator('[data-k=meet]').click(force=True); g.go_back(); assert g.locator('.menu').count(),'back goes to the topic'; g.go_back(); assert g.locator('.home').count(),'back goes home'
    g.click('#mix'); g.wait_for_timeout(200); assert g.locator('.ans').count()==2; g.evaluate('loloBack()')
    for i in (1,2,4): topic(i); g.locator('[data-k=pop]').click(force=True); g.wait_for_timeout(600); s(f'pop{i}'); g.evaluate('loloBack()');g.evaluate('loloBack()')
    g.click('#grown'); q=g.locator('.gate p').inner_text(); a,b2=map(int,re.findall(r'\d+',q)); g.locator('.opts button',has_text=re.compile(f'^{a*b2}$')).click(); g.wait_for_timeout(300); s('grown')
    assert g.evaluate('loloBack()') and not g.evaluate('loloBack()')
    st=g.evaluate("localStorage.getItem('lolo-v1')"); g.reload(); assert g.evaluate("localStorage.getItem('lolo-v1')")==st
    print(st[:200]); print(g.evaluate("document.documentElement.scrollWidth"))
    for w,h in((320,560),(800,1200)):
        g.set_viewport_size({'width':w,'height':h}); g.wait_for_timeout(200); s(f'home_{w}')
        topic(0); g.wait_for_timeout(200); s(f'topic_{w}'); g.locator('[data-k=meet]').click(force=True); g.wait_for_timeout(600); s(f'meet_{w}'); g.evaluate('loloBack()'); g.locator('[data-k=pop]').click(force=True); g.wait_for_timeout(300); s(f'pop_{w}'); g.evaluate('loloBack()'); g.evaluate('loloBack()')
    print('errors',errs); b.close(); assert not errs
