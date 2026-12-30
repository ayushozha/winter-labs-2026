"""Check real controls, queue outcomes, timetable switching and local I/O."""
from playwright.sync_api import expect
import csv,json

def run(p,narrow,snap,out):
    get=p.locator
    def click(s):
        q=get(s)
        q.tap() if narrow else q.click()
    def text(s,value):
        expect(get(s)).to_have_text(str(value))
    def frame(name):
        p.evaluate("window.scrollTo(0,0)")
        snap(name,{'street':'.street','board':'.board','bars':'#bars','chosen':'.col[aria-pressed=true]','summary':'.result','compare':'#compare','save':'#save','departures':'#tripLine','select':'#scenario'})
    def edit(s,num):
        get(s).fill(str(num))
        get(s).press('Enter')
    expect(get('#bars button')).to_have_count(11)
    expect(get('#log tr')).to_have_count(11)
    def at_stop():
        for name,v in [('now','9:15'),('ready',24),('take',16),('remain',8),('total','57 riders')]:
            text('#'+name,v)
        expect(get('#crowd use')).to_have_count(8)
    at_stop()
    expect(get('#report')).to_contain_text('425')
    assert p.evaluate("document.fonts.ready.then(()=>document.fonts.check('20px Archivo'))")
    frame('morning')
    click('#explain')
    expect(get('dialog')).to_be_visible()
    click('dialog button')
    click('#bars [data-slot="2"]')
    text('#ready',9)
    text('#take',0)
    frame('before')
    click('#next')
    at_stop()
    click('#tripLine button:last-child')
    text('#remain',0)
    text('#now','9:50')
    frame('regular')
    click('#compare')
    text('#tag','84 schedules')
    expect(get('.delta')).to_contain_text('40%')
    assert [x.inner_text() for x in get('#report strong').all()]==['57 / 57','0','255','15 min']
    frame('comparison')
    click('#compare')
    text('#tag','Suggested')
    assert get('#tripLine button').all_text_contents()==['9:15','9:20','9:30','9:50']
    click('#tripLine [data-slot="4"]')
    text('#take',12)
    frame('suggested')
    with p.expect_download() as grab:click('#save')
    doc=grab.value.path().read_bytes()
    assert json.loads(doc)=={'version':1,'plan':[3,4,6,10],'capacity':16,'arrivals':[2,3,4,15,4,2,14,3,7,2,1]}
    get('#scenario').select_option('late')
    text('#now','9:40')
    text('#total','58 riders')
    expect(get('#report')).to_contain_text('18')
    frame('exam')
    click('#compare')
    assert get('#report strong').all_text_contents()[-1]=='20 min'
    expect(get('.delta')).to_contain_text('18 more riders')
    frame('tradeoff')
    click('#compare')
    assert get('#tripLine button').all_text_contents()==['9:30','9:40','9:45','9:50']
    with p.expect_download() as grab:click('#csv')
    rows=list(csv.reader(grab.value.path().read_text(encoding='utf-8').splitlines()))
    assert len(rows)==12 and rows[-1][6:8]==['0','58']
    frame('saved')
    def upload(content):
        get('#upload').set_input_files(dict(name='local.json',mimeType='application/json',buffer=content))
    upload(b'{"version":1,"arrivals":[42]}')
    expect(get('#notice')).to_contain_text('eleven')
    text('#total','58 riders')
    upload(doc)
    expect(get('#notice')).to_contain_text('Opened')
    at_stop()
    text('#tag','Suggested')
    click('#compare')
    click('#compare')
    text('#tag','Regular')
    edit('#arrival',2)
    text('#total','44 riders')
    edit('#capacity',3)
    expect(get('#capacity')).to_have_value('16')
    edit('#capacity',4)
    edit('#trips',2)
    expect(get('#tripLine button')).to_have_count(2)
    click('#compare')
    text('#tag','9 schedules')
    click('#reset')
    at_stop()
    click('#tripLine button:last-child')
    click('#play')
    expect(get('#verb')).to_have_text('Pause')
    expect(get('#now')).to_have_text('9:05',timeout=8000)
    click('#play')
    text('#verb','Play')
    get('#time').press('End')
    text('#now','9:50')
    click('#reset')
    at_stop()
    if not narrow:
        for w in [320,360,379,390,414,524,690,695,768,899,901,1000,1024,1100,1220,1350,1584]:
            p.set_viewport_size({'width':w,'height':992})
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), w
            assert p.evaluate("""()=>{const box=q=>document.querySelector(q).getBoundingClientRect()
            return box('h1').right<=box('nav').left+1&&(innerWidth>690||(box('.clock').right<=box('dl').left+1&&box('.route').right<=box('.boardLine').left+1))}"""),w
        edit('#trips',8)
        click('#compare')
        for w in [320,390,728,901,960,1100,1584]:
            p.set_viewport_size({'width':w,'height':992})
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), w
        click('#reset')
