from playwright.sync_api import expect
from xml.etree import ElementTree as xml
from math import sin,pi

def run(p,narrow,snap,out):
    q=p.locator
    def click(id):q('#'+id).click()
    def frame(n):
        p.evaluate('scrollTo(0,0)')
        snap(n,{'art':'#drawing','style':'#presets','palette':'#colors','branch':'#branches','save':'#save','play':'#play'})
    expect(q('#snow > g')).to_have_count(6)
    expect(q('#undo')).to_be_disabled()
    frame('glacier')
    box=q('#pad').bounding_box()
    def move(t):
        p.mouse.move(box['x']+box['width']*(.54+t*.2),box['y']+box['height']*(.11+.12*t+.046*sin(t*pi*2)))
    move(0);p.mouse.down()
    for i in range(1,37):
        move(i/36)
        if i in (6,12,18,24,30) and not narrow:frame('ink'+str(i))
    p.mouse.up()
    expect(q('#snow path')).to_have_count(18)
    frame('drawn')
    click('undo');expect(q('#snow path')).to_have_count(12)
    p.keyboard.press('Control+Shift+z');expect(q('#snow path')).to_have_count(18)
    q('#branches').fill('4')
    expect(q('#branchesVal')).to_have_text('4')
    q('#lace').fill('95')
    frame('fine')
    click('form1')
    frame('plates')
    click('tone1')
    frame('violet')
    click('play');expect(q('#play')).to_contain_text('Show full')
    p.wait_for_function("document.querySelector('#play').innerText.includes('Watch')",timeout=8000)
    old=q('#snow').inner_html()
    p.reload();expect(q('#snow > g')).to_have_count(6)
    assert q('#snow').inner_html()==old
    with p.expect_download() as d:click('save')
    data=d.value.path().read_text(encoding='utf8')
    tree=xml.fromstring(data)
    assert tree[0].text=='Frostline crystal' and len(tree[1])==6
    assert len(tree[1][0])==3 and tree[1].attrib['stroke']=='#d4b0ff'
    (out/'crystal.svg').write_text(data,encoding='utf8')
    click('form2');click('tone3');click('shuffle')
    assert q('#number').text_content()!='#A7F9C2'
    frame('petals')
