"""Checks the days-played count: one star a day, and nothing lost after a gap. Usage: python3 tools/daystest.py [screenshot folder]"""
import datetime, os, sys
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out=sys.argv[1] if len(sys.argv)>1 else 'screenshots'; os.makedirs(out,exist_ok=True); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=b.new_page(viewport={'width':384,'height':780}); g.set_default_timeout(4000); g.on('pageerror',lambda e:errs.append(str(e)))
    day=lambda *d: (g.clock.set_fixed_time(datetime.datetime(*d,12)), g.goto('file://'+root+'/web/index.html'))
    def play():
        g.locator('.topic').first.click(); g.locator('[data-k=meet]').click(force=True)
        for _ in range(6): g.click('#next')
        g.locator('.done').wait_for(); t=g.locator('.day').all_inner_texts(); g.evaluate('loloBack()'); g.evaluate('loloBack()'); return t
    stars=lambda: g.locator('.week span svg').count(); label=lambda: g.locator('.week b').inner_text()
    g.add_init_script("localStorage.getItem('lolo-v1')||localStorage.setItem('lolo-v1',JSON.stringify({stars:{},words:{}}))") # saved by an older version
    day(2026,12,28); assert stars()==0; assert play()==['Your first day with Lolo!']; assert play()==[],'only once a day'; assert (stars(),label())==(1,'1 day with Lolo')
    day(2026,12,30); assert play()==['You have played on 2 days!']; assert stars()==2; g.screenshot(path=f'{out}/days.png')
    day(2027,1,3); play(); assert (stars(),label())==(3,'3 days with Lolo'),'Sunday belongs to the same week, across the new year'
    day(2027,2,15); assert (stars(),label())==(0,'3 days with Lolo'),'a gap must not reset the count'; play(); assert label()=='4 days with Lolo'
    g.set_viewport_size({'width':320,'height':560}); assert g.evaluate("document.querySelector('.home').scrollWidth")<=320; g.screenshot(path=f'{out}/days_320.png')
    b.close()
print('days test passed; errors',errs); assert not errs
