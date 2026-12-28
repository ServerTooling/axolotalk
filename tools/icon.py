"""Draws every app icon from the same Lolo drawing the games use. Usage: python3 tools/icon.py (from the project folder)"""
import os
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
web, res = root + '/web', root + '/android/res'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page()
    g.goto('file://' + web + '/index.html'); svg = g.locator('.sky .lolo').evaluate('e=>e.outerHTML')
    def shot(n, bg, w, rad, path):
        g.set_viewport_size({'width': n, 'height': n})
        g.set_content(f'<style>.lid{{display:none}}body{{margin:0;height:{n}px;display:grid;place-items:center;background:{bg};border-radius:{rad}px;overflow:hidden}}html{{background:transparent}}svg{{width:{w}px;margin-top:{n*.04}px}}</style>{svg}')
        g.screenshot(path=path, omit_background=True)
    shot(432, 'transparent', 262, 0, res + '/drawable-nodpi/ic_fore.png')
    shot(192, '#ffb21a', 170, 42, res + '/mipmap-xxxhdpi/ic_launcher.png')
    shot(192, '#ffb21a', 170, 42, web + '/icon-192.png')
    shot(512, '#ffb21a', 450, 112, web + '/icon-512.png')
    shot(512, '#ffb21a', 340, 0, web + '/icon-maskable.png')
    shot(180, '#ffb21a', 158, 0, web + '/icon-touch.png')
    shot(1024, '#ffb21a', 900, 224, root + '/desktop/build/icon.png')
    b.close()
