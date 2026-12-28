"""Reads every story to the end at two phone sizes and saves screenshots. Usage: python3 tools/storytest.py [screenshot folder]"""
import os, sys
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out=sys.argv[1] if len(sys.argv)>1 else 'screenshots'; os.makedirs(out,exist_ok=True); errs=[]
CUT="()=>[...document.querySelectorAll('.tell,.ans,.set-scene,.row .big')].filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.height<40}).map(e=>e.className)"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,h in((384,780),(320,560)):
        g=b.new_page(viewport={'width':w,'height':h}); g.set_default_timeout(4000); g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and errs.append(m.text))
        g.goto('file://'+root+'/web/index.html'); stories=g.evaluate('STORIES')
        ids=set(g.evaluate('Object.keys(ART)'))|{'lolo'}
        for i,st in enumerate(stories):
            g.locator('.tale').nth(i).click()
            for k,pg in enumerate(st['pages']):
                used=[pg['a'],*pg['not']] if isinstance(pg,dict) else pg[0]
                assert set(used)<=ids,('no picture',used)
                g.locator('.tell b',has_text=pg['q'] if isinstance(pg,dict) else pg[1]).wait_for()
                g.wait_for_timeout(550 if i==0 or k==0 else 30); cut=g.evaluate(CUT)
                if cut: errs.append((w,st['id'],k,cut))
                if i in(0,5) or k==2 or k==8: g.screenshot(path=f'{out}/story_{w}_{i}_{k}.png')
                if isinstance(pg,dict):
                    if i==0: # a wrong answer is named, then the right one is pointed out
                        g.locator(f".ans[data-id={pg['not'][0]}]").click(); g.wait_for_timeout(1700); assert g.locator('.ans.hint').get_attribute('data-id')==pg['a']
                    g.locator(f".ans[data-id={pg['a']}]").click(force=True)
                else: g.click('#next')
            g.locator('.done').wait_for(); g.evaluate('loloBack()')
        assert g.locator('.tale .stars[aria-label=finished]').count()==len(stories),'every story should have its star'
        g.reload(); assert g.evaluate("Object.keys(JSON.parse(localStorage.getItem('lolo-v1')).stories).length")==len(stories)
        g.locator('.tale').first.scroll_into_view_if_needed(); g.screenshot(path=f'{out}/story_home_{w}.png'); g.close()
    b.close()
print(len(stories),'stories read; problems',errs); assert not errs
