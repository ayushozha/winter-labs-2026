"""Bundle the playable page and its assets in an offline Windows ZIP."""
import base64
from pathlib import Path
import sys
from zipfile import ZipFile, ZIP_DEFLATED

source=Path(__file__).resolve().parents[1]
target=Path(sys.argv[1]) if len(sys.argv)==2 else Path('afterglow-lens-windows.zip')
page=(source/'index.html').read_text(encoding='utf8')
css=(source/'lens.css').read_text(encoding='utf8')
page=page.replace('<link rel="stylesheet" href="lens.css">','<style>'+css+'</style>')
scripts=[]
for name in ('exposure.js','festival.js','camera.js'):
    tag='<script defer src="'+name+'"></script>'
    assert page.count(tag)==1
    page=page.replace(tag,'')
    js=(source/name).read_text(encoding='utf8')
    assert '</script' not in js
    scripts.append('<script>'+js+'</script>')
page=page.replace('</body>',''.join(scripts)+'</body>')
for asset,mime in [('assets/river.png','image/png'),('assets/source-serif-4-latin-wght-italic.woff2','font/woff2')]:
    assert asset in page
    data=base64.b64encode((source/asset).read_bytes()).decode('ascii')
    page=page.replace(asset,'data:'+mime+';base64,'+data)
assert 'assets/' not in page
notes="""Afterglow Lens for Windows

Extract the full ZIP, then double-click Afterglow Lens.html. It opens in
a desktop browser such as Microsoft Edge or Chrome. The game runs offline.
No server, installer, extension or special browser settings are needed.

Drag the finder to aim. Space takes a shot. Arrow keys nudge the camera.
Keep three photos to save a local PNG. Press ? for more help.

This is a browser game. It contains moving light and firework effects.
Half-speed mode is available in Help. The sound button mutes shutter noise.

OpenAI Codex created the new game, code, visuals, effects, copy and tests.
OpenAI ImageGen supplied the festival background. Source Serif 4 is included
under the SIL Open Font License in OFL-source-serif-4.txt.
"""
with ZipFile(target,'x',compression=ZIP_DEFLATED) as archive:
    archive.writestr('Afterglow Lens.html',page.encode('utf8'))
    archive.writestr('Read me.txt',notes.encode('utf8'))
    archive.write(source/'assets/OFL-source-serif-4.txt','OFL-source-serif-4.txt')
print(target)
