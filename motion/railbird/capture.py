"""Capture the actual game controls for the Railbird film. No server or network needed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, hashlib, shutil, sys

base=Path(__file__).resolve().parents[2]
game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else base/'projects/railbird'
dest=base/'projects/railbird/assets'
dest.mkdir(parents=True,exist_ok=True)
shutil.copyfile(game/'crossing.png',dest/'crossing.png')
shots={}
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    p=browser.new_page(viewport={'width':1584,'height':1430},device_scale_factor=1.4,reduced_motion="reduce")
    errs=[]
    p.on('pageerror',lambda err:errs.append(str(err)))
    p.goto((game/'index.html').as_uri())
    p.evaluate("document.querySelector('img').decode()")
    def snap(n,action=None):
        if action is not None:
            b=p.locator('.ride').nth(action) if isinstance(action,int) else p.locator(action)
            target=b.bounding_box()
            loc=p.locator('main').bounding_box()
            xy=[round(target[k]+target[d]*.5-loc[k]) for k,d in [('x','width'),('y','height')]]
            b.click()
            p.mouse.move(0,0)
            p.wait_for_timeout(210)
        else:xy=None
        bb=p.locator('main').bounding_box()
        p.locator('main').screenshot(path=str(dest/(n+'.png')),animations='disabled')
        shots[n]=[xy,round(bb['height']),p.locator('h1').inner_text(),p.locator('#hint').inner_text()]
        print(n,shots[n])
    snap('start')
    for r,seq in enumerate([[1,0,0,0,1],[0,2,0,1],[2,0,1,1]]):
        if r:snap('run'+str(r),'#next')
        for j,a in enumerate(seq):snap(chr(97+r)+str(j),a)
        assert p.locator('#next').is_visible()
    assert p.locator('#next').inner_text().startswith('All three')
    assert shots['a3'][2]=='Try a swap'
    assert not errs
    browser.close()
meta={'sources':{s:hashlib.sha256((game/s).read_bytes()).hexdigest() for s in ['index.html','crossing.png']},'shots':shots}
Path(__file__).with_name('captures.js').write_text('const proof='+json.dumps(meta,ensure_ascii=False,indent=1)+';\n',encoding='utf8')
