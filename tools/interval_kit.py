"""Produce and test a portable kit that can be opened straight from an extracted folder."""
from pathlib import Path
from base64 import b64encode
from zipfile import ZipFile,ZIP_DEFLATED
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
import re

root=Path(__file__).resolve().parents[1]
src=root/'projects/interval'
output=root/'private/entries/interval.zip'
output.parent.mkdir(parents=True,exist_ok=True)
def read(name):
    return (src/name).read_text(encoding='utf8')

html=read('index.html')
css=read('instrument.css')
for font in (src/'assets').glob('*.woff2'):
    css=css.replace('assets/'+font.name,'data:font/woff2;base64,'+b64encode(font.read_bytes()).decode('ascii'))
script=re.sub(r'^export ','',read('engine.mjs'),flags=re.M)+'\n'+read('lab.mjs').split('\n',1)[1]
html=html.replace('<link rel="stylesheet" href="instrument.css">','<style>'+css+'</style>')
html=html.replace('<script type="module" src="lab.mjs"></script>','<script type="module">'+script+'</script>')
guide="""Interval • Session worksheet

Extract the folder, then open Interval.html in a current browser. No installation or connection needed. Method opens the protocol and references.

Before you start
Do you expect a difference in the number of correct positions between grouped and evenly spaced lines? What is your prediction?
___________________________________________________________________
Which positions do you expect to be hardest? Why?
___________________________________________________________________

Run the exercise
Keep the same screen, zoom and viewing distance. Study each line without writing it down. Type or tap one answer per position, using ? for an unknown digit. Backspace edits the current response. Take as long as you like to enter your responses after each four-second display.
The program replaces interrupted lines. Reopening or refreshing clears the session.

Check the evidence
1. Grouped hits ____ /36   Even hits ____ /36   Difference (grouped minus even) ____
2. Add the eight row totals by layout. Do they agree with your counts?
3. Look at column 5. How many grouped lines have a hit there? How many even lines?
4. Mark your best and worst positions. Could practice, tiredness, or a particular list explain the difference?
5. Did you invent your own groups? If so, how could a follow-up exercise account for that?
6. If you want to keep your own record, save the CSV. Import target and response as text to keep leading zeros.

One short run is a demonstration. Do not grade, diagnose or classify anyone by the result. No participant information is sent anywhere. The included project note lists the reference articles and describes the software tests.
"""
with ZipFile(output,'w',ZIP_DEFLATED) as z:
    z.writestr('Interval.html',html)
    z.writestr('Teaching guide.txt',guide)
    z.writestr('Project.md',read('README.md'))
    for f in (src/'assets').glob('OFL-*.txt'):z.write(f,f.name)
with TemporaryDirectory() as folder,sync_playwright() as pw:
    with ZipFile(output) as z:z.extractall(folder)
    browser=pw.chromium.launch()
    page=browser.new_page(offline=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((Path(folder)/'Interval.html').as_uri())
    def hit(name):page.locator('#'+name).click(timeout=4000)
    hit('go')
    expect(page.locator('#phase')).to_contain_text('Recall',timeout=6500)
    for i in range(9):page.keyboard.press(str(i))
    hit('go')
    expect(page.locator('#phase')).to_contain_text('Ready')
    assert not errors,errors
    browser.close()
print('Portable lesson passed offline',output.stat().st_size)
