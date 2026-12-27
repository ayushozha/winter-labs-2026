from playwright.sync_api import expect
from xml.etree import ElementTree as xml
import re

def run(p,narrow,snap,out):
    q=p.locator
    def hit(n):q('#'+n).click()
    def shoot(name):
        p.evaluate('scrollTo(0,0)')
        snap(name,{'model':'#tray','slider':'#fold','wall':'#height','w':'#width','status':'#result','print':'#print','sheet':'#flat','scale':'#scale'})
    expect(q('#result')).to_have_text('Fits on one sheet')
    expect(q('#label')).to_have_text('Net 236 × 168 mm')
    shoot('start')
    q('#width').fill('180')
    q('#height').fill('35')
    shoot('size')
    for i in ([0,100] if narrow else [0,15,30,45,60,75,90,100]):
        q('#fold').fill(str(i))
        if not narrow:shoot('fold'+str(i))
    box=q('#tray').bounding_box()
    x=box['x']+.34*box['width'];y=box['y']+.4*box['height']
    p.mouse.move(x,y);p.mouse.down()
    for n in range(1,7):
        p.mouse.move(x+n*28,y+n*4)
        if not narrow:shoot('turn'+str(n))
    p.mouse.up()
    q('#width').fill('310')
    expect(q('#save')).to_be_disabled()
    expect(q('#print')).to_be_disabled()
    shoot('large')
    hit('scale')
    expect(q('#print')).to_be_enabled()
    shoot('scaled')
    hit('flat')
    expect(q('#paperView svg')).to_be_visible()
    shoot('sheet')
    with p.expect_download() as d:hit('save')
    tree=xml.fromstring(d.value.path().read_text(encoding='utf8'))
    assert tree.get('width')=='297mm' and tree.get('height')=='210mm'
    if not narrow:
        p.evaluate('window.print=()=>{window.requested=true}')
        hit('print');assert p.evaluate('window.requested')
        p.emulate_media(media='print')
        expect(q('header')).to_be_hidden()
        expect(q('#printable svg')).to_be_visible()
        if p.context.browser.browser_type.name=='chromium':
            pdf=p.pdf(path=out/'tray.pdf',prefer_css_page_size=True,print_background=True)
            assert len(re.findall(rb'/Type\s*/Page\b',pdf))==1
            box=re.search(rb'/MediaBox\s*\[0 0 ([0-9.]+) ([0-9.]+)',pdf)
            assert box and abs(float(box[1])*25.4/72-297)<.5 and abs(float(box[2])*25.4/72-210)<.5
        p.emulate_media(media='screen')
    hit('model')
    q('#colors button').nth(2).click()
    q('#tray').press('ArrowLeft')
    shoot('sage')
    hit('help');expect(q('#guide')).to_contain_text('50 mm')
    q('#guide button').click()
    q('#paper').select_option('A5');q('#width').fill('')
    expect(q('#result')).to_have_text('Check the size')
    hit('reset');expect(q('#width')).to_have_value('172')
