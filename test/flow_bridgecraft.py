import xml.etree.ElementTree as ET
from playwright.sync_api import expect


def run(p,narrow,snap,out):
    el = p.locator
    def click(q):
        el(q).click()
    def status(text):
        expect(el('#status')).to_have_text(text)
    def path():
        return el('#cut').get_attribute('d')
    def top():
        p.evaluate('scrollTo(0,0)')
        p.evaluate('document.fonts.ready')
    expect(p).to_have_title('Bridgecraft · Paper stencil studio')
    status('All 4 islands attached')
    default = path()
    assert len(default)>100
    snap('paper',{'sheet':'.paper','on':'#on','ink':'#ink','word':'#word','save':'#save','direction':'.direction'})
    click('#on')
    status('4 loose islands')
    expect(el('#auto')).to_be_disabled()
    loose = path()
    assert loose!=default and len(el('#loose').get_attribute('d'))>100
    top()
    snap('loose',{'sheet':'.paper','on':'#on','ink':'#ink','status':'#status'})
    click('#ink')
    status('4 loose islands lost in print')
    assert path() != loose
    top()
    snap('lost',{'sheet':'.paper','on':'#on','ink':'#ink'})
    click('#on')
    status('All 4 islands attached')
    assert path() == default
    top()
    snap('held',{'sheet':'.paper','on':'#on','stencil':'#stencil'})
    click('#stencil')
    click('#vertical')
    status('All 4 islands attached')
    vertical = path()
    top()
    snap('vertical',{'sheet':'.paper','vertical':'#vertical','horizontal':'#horizontal'})
    click('#horizontal')
    horizontal = path()
    assert vertical != horizontal
    top()
    snap('horizontal',{'sheet':'.paper','weight':'#weight','horizontal':'#horizontal'})
    el('#word').fill('Book 8')
    status('All 6 islands attached')
    expect(el('#word')).to_have_value('BOOK 8')
    top()
    snap('bookword',{'sheet':'.paper','word':'#word','widthInput':'#widthValue'})
    el('#widthValue').fill('150')
    el('#widthValue').press('Enter')
    expect(el('#measure')).to_have_text('150 mm')
    el('#weightValue').fill('2')
    el('#weightValue').press('Enter')
    expect(el('#weight')).to_have_value('2')
    top()
    snap('book',{'sheet':'.paper','word':'#word','paperWidth':'#widthValue','save':'#save','print':'#print'})
    with p.expect_download() as event:
        click('#save')
    file = event.value
    assert file.suggested_filename == 'bridgecraft-book-8-150mm.svg'
    tree = ET.parse(file.path()).getroot()
    assert tree.attrib['width']=='150mm' and tree.attrib['height']=='70.000mm'
    outline = tree.find('{http://www.w3.org/2000/svg}path')
    assert outline.attrib['d']==path() and outline.attrib['fill-rule']=='evenodd'
    p.emulate_media(media='print')
    expect(el('header')).to_be_hidden()
    assert abs(el('#printed').bounding_box()['width']-150*96/25.4)<.1
    assert abs(el('#check').bounding_box()['width']-50*96/25.4)<.1
    if not narrow:
        snap('proof',{'scale':'#check','print':'#printed'})
    p.emulate_media(media='screen')
    el('#font').select_option('Inter')
    status('All 6 islands attached')
    assert path() != outline.attrib['d']
    for text, label in [('O','1 island attached'),('HI','No islands to attach'),('888888888','All 18 islands attached')]:
        el('#word').fill(text)
        status(label)
    el('#word').fill('?$')
    status('Enter letters or numbers to begin.')
    expect(el('#save')).to_be_disabled()
    expect(el('#print')).to_be_disabled()
    click('#reset')
    status('All 4 islands attached')
    assert path()==default
    expect(el('#measure')).to_have_text('160 mm')
    click('#help')
    expect(el('#guide')).to_be_visible()
    click('#guide button')
    expect(el('#guide')).to_be_hidden()
