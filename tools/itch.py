"""Build a browser-playable ZIP and replay the production checks against its extracted contents."""
import argparse, importlib,sys,threading, tempfile
from functools import partial
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'test'))
class Quiet(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.mjs':'text/javascript'}
    def log_message(self,*args):pass

def check(slug):
    src=ROOT/'dist'/slug
    assert src.parent.resolve()==ROOT/'dist' and (src/'index.html').is_file()
    dst=ROOT/'private'/'entries'/(slug+'-itch.zip')
    dst.parent.mkdir(parents=True,exist_ok=True)
    with ZipFile(dst,'w',ZIP_DEFLATED) as z:
        for f in sorted(src.rglob('*')):
            if f.is_file() and f.name not in ('watch.html','poster.jpg','captions.vtt'):
                z.write(f,f.relative_to(src).as_posix())
    with tempfile.TemporaryDirectory() as tmp:
        with ZipFile(dst) as z:
            assert z.testzip() is None and 'index.html' in z.namelist()
            z.extractall(tmp)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=tmp))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for narrow in [False,True]:
                ctx=browser.new_context(viewport={'width':375,'height':812} if narrow else {'width':960,'height':600},
                                        has_touch=narrow,reduced_motion='reduce')
                page=ctx.new_page()
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('response',lambda r:errors.append(r.status) if r.status>=400 else None)
                page.on('request',lambda r:errors.append('external resource') if not r.url.startswith('http://127.0.0.1:') else None)
                page.set_default_timeout(8000)
                assert page.goto('http://127.0.0.1:'+str(server.server_port)+'/').ok
                def snap(name,focus=None):
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
                importlib.import_module('flow_'+slug.replace('-','_')).run(page,narrow,snap,Path(tmp))
                assert not errors,errors
                ctx.close()
                print('PASS standalone',slug,'mobile' if narrow else 'desktop',flush=True)
            browser.close()
        server.shutdown()
    print(dst.name,dst.stat().st_size,'bytes')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('slug')
    check(parser.parse_args().slug)
