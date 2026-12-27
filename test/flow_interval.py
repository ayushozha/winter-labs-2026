"""All key sequences in this test are simulated, never participant observations."""
from playwright.sync_api import expect
import csv, datetime

def run(p,narrow,snap,out):
    q=p.locator
    def hit(s):q('#'+s).click()
    def shoot(s,go=True):
        p.evaluate("scrollTo(0,0)")
        focus={'tube':'#screen','phase':'#phase','bulbs':'#lights'}
        if go:focus['go']='#go'
        snap(s,focus)
    expect(q('#digits')).to_have_text('482731605')
    shoot('sample')
    hit('method');expect(q('#message a')).to_have_count(2);hit('close')
    hit('go');expect(q('#method')).to_be_disabled()
    interrupted=q('#digits').text_content()
    layout=q('#digits').get_attribute('class')
    p.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden")
    expect(q('#phase')).to_contain_text('Paused')
    hit('go')
    assert q('#digits').text_content()!=interrupted
    expect(q('#digits')).to_have_class(layout)
    hit('reset');hit('close')
    expect(q('#phase')).to_contain_text('Paused')
    hit('reset');hit('confirm')
    if not narrow:
        hit('go')
        p.wait_for_timeout(3200)
        expect(q('#phase')).to_contain_text('Study')
        expect(q('#phase')).to_contain_text('Recall',timeout=1900)
        hit('reset');hit('confirm')
    p.add_init_script("""let stateForSample=717;Math.random=()=>((stateForSample=(1664525*stateForSample+1013904223)>>>0)/4294967296)""")
    p.clock.install(time=datetime.datetime(2026,12,27,12,0,0,tzinfo=datetime.timezone.utc))
    p.reload()
    p.clock.pause_at(datetime.datetime(2026,12,27,12,0,45,tzinfo=datetime.timezone.utc))
    shown=[];counts=[];modes=[];lengths=[]
    for i in range(8):
        hit('go')
        expect(q('#phase')).to_contain_text('Study')
        number=q('#digits').text_content()
        assert len(set(number))==9 and number not in shown
        shown.append(number)
        modes.append(q('#digits').get_attribute('class'))
        lengths.append(q('#digits').bounding_box()['width'])
        gaps=q('#digits span').evaluate_all('(ds)=>ds.slice(1).map((e,i)=>e.getBoundingClientRect().x-ds[i].getBoundingClientRect().right)')
        if modes[-1]=='spaced':assert gaps[2]>gaps[1]*2 and gaps[5]>gaps[4]*2
        else:assert max(gaps)-min(gaps)<.15
        if i in [0,1,4]:shoot('study'+str(i),False)
        p.clock.fast_forward(3999)
        expect(q('#digits')).to_have_text(number)
        p.clock.fast_forward(1)
        expect(q('#go')).to_be_disabled()
        expect(q('#digits')).to_have_text('_________')
        if i==0:
            shoot('empty')
            hit('key0');hit('key11')
        sample=''.join('?' if j in [[2,5],[4],[4,7],[1],[4],[6,7],[2,3,4],[4,5]][i] else c for j,c in enumerate(number))
        counts.append(9-sample.count('?'))
        for j,c in enumerate(sample):
            if narrow:hit('key'+str('1234567890?'.index(c)))
            else:p.keyboard.press(c)
            if not narrow and i==0 and j in [1,4,6]:shoot('key'+str(j))
        expect(q('#digits')).to_have_text(sample)
        if i==0:shoot('entered')
        if narrow:hit('go')
        else:p.keyboard.press('Enter')
        if i==0:shoot('ready')
    assert modes.count('spaced')==4 and max(lengths)-min(lengths)<.1
    assert len(set(modes[::2]))==2
    assert q('#review tbody tr').count()==8
    expect(q('#phase')).to_contain_text('Results')
    shoot('score')
    p.evaluate("document.getElementById('review').scrollIntoView()")
    snap('details',{'table':'table','review':'#review'})
    for index,mode in enumerate(['spaced','even']):
        expected=sum(n for n,layout in zip(counts,modes) if layout==mode)
        assert q('.graph strong').nth(index).text_content()==str(expected)+'/36'
    with p.expect_download() as download:hit('go')
    with open(download.value.path()) as f:rows=list(csv.DictReader(f))
    assert [int(r['correct']) for r in rows]==counts
    assert [r['target'] for r in rows]==shown
    assert all(int(r['elapsed_ms'])==4000 for r in rows)
    assert p.evaluate('localStorage.length')==0
    hit('again')
    expect(q('#review')).to_be_hidden()
    expect(q('#digits')).to_have_text('482731605')
    p.clock.resume()
