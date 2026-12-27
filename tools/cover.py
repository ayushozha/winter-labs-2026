"""Render a 3:2 judging card from the Motion Studio composition, before compression."""
from pathlib import Path
import argparse, re, json, os
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('slug')
p.add_argument('--time',type=float)
p.add_argument('--matte',default='#03091c')
a=p.parse_args()
slug=a.slug
assert re.fullmatch('[a-z][a-z0-9-]+',slug) and re.fullmatch('#[a-fA-F0-9]{6}',a.matte)
root=Path(__file__).resolve().parents[1]
def render():
    dest=root/'private'/'entries'/(slug+'.png')
    dest.parent.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as tool:
        browser=tool.chromium.launch()
        page=browser.new_page(viewport={'width':1440,'height':960})
        page.goto((root/'motion'/slug/(slug+'.html')).as_uri()+'?render=1')
        page.evaluate('async t=>{await window.ready;await window.seek(t ?? window.MOTION.poster)}',a.time)
        page.add_style_tag(content='body,html{width:100%;height:100%;display:grid;place-items:center;background:'+a.matte+'}canvas{display:block;width:100%;height:auto}')
        page.screenshot(path=dest)
        browser.close()
    print(dest, dest.stat().st_size)
if __name__=='__main__':render()
