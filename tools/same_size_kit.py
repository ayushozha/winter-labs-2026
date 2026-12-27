"""Produce and test a portable kit that can be opened straight from an extracted folder."""
from pathlib import Path
from base64 import b64encode
from zipfile import ZipFile,ZIP_DEFLATED
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
import re

root=Path(__file__).resolve().parents[1]
src=root/'projects/same-size'
output=root/'private/entries/same-size.zip'
output.parent.mkdir(parents=True,exist_ok=True)
def read(name):
    return (src/name).read_text(encoding='utf8')

html=read('index.html')
css=read('style.css')
for font in (src/'assets').glob('*.woff2'):
    css=css.replace('assets/'+font.name,'data:font/woff2;base64,'+b64encode(font.read_bytes()).decode('ascii'))
script=re.sub(r'^export ','',read('math.mjs'),flags=re.M)+'\n'+read('lab.mjs').split('\n',1)[1]
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html=html.replace('<script type="module" src="lab.mjs"></script>','<script type="module">'+script+'</script>')
guide="""Same Size • One lesson in ten minutes

Extract the folder. Open Same Size.html in a current browser. No installation or internet connection needed.

1. Ask which strip represents one whole. Make sure the learner compares strips of the same length.
2. With 1/2 + 1/3, ask whether the answer could be smaller than the blue strip. Let the learner choose first.
3. Try four pieces per whole, then five. Where is the edge of the red strip? Try six equal pieces. Join the strips and pick the explanation that fits.
4. Draw a second copy on paper divided into twelve equal parts. Where does each color stop? Which numbers have changed?
5. Use Teacher notes to save or review the record. When opening the CSV, import the fraction columns as text so the spreadsheet won't change fractions to dates. Clear work with Restart before the next learner. Local files may not retain progress after the browser closes.

Discussion key
1/2 + 1/3 = 5/6. With twelfths, count 6 + 4 = 10 pieces.
1/4 + 1/2 = 3/4. Two quarters cover a half.
2/3 + 1/6 = 5/6. Each third covers two sixths.
1/4 + 2/5 = 13/20. Count 5 and 8 twentieths.
3/8 + 1/4 = 5/8. Two eighths cover a quarter.

Try a new sum on paper, such as 1/5 + 1/2. Ask the learner to justify their choice of equal pieces before adding. Tenths fit both. The result is 7/10.
"""
with ZipFile(output,'w',ZIP_DEFLATED) as z:
    z.writestr('Same Size.html',html)
    z.writestr('Teaching guide.txt',guide)
    z.writestr('Project.md',read('README.md'))
    for f in (src/'assets').glob('OFL-*.txt'):z.write(f,f.name)
with TemporaryDirectory() as folder,sync_playwright() as pw:
    with ZipFile(output) as z:z.extractall(folder)
    browser=pw.chromium.launch()
    page=browser.new_page(offline=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((Path(folder)/'Same Size.html').as_uri())
    def hit(name):page.locator('#'+name).click(timeout=4000)
    hit('guess0');hit('test')
    page.locator('#parts').fill('6')
    hit('together');hit('reason1');hit('next')
    expect(page.locator('#page')).to_have_text('Lesson 2 of 5')
    assert not errors,errors
    browser.close()
print('Portable lesson passed offline',output.stat().st_size)
