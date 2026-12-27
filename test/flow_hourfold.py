from playwright.sync_api import expect
from zipfile import ZipFile
import json,io


def run(p,narrow,snap,out):
    el=p.locator
    def click(q):
        el(q).click()
    def get(q):
        with p.expect_download() as info:click(q)
        return info.value.path().read_bytes()
    expect(el('#heading')).to_have_text('One time, two instants.')
    expect(el('#ends strong')).to_have_text(['05:30','06:30'])
    expect(el('#save')).to_be_disabled()
    p.evaluate("document.fonts.ready")
    snap("fold",{'form':'#inputs','split':'#fork','choices':'#choices','later':'#time1','save':'#save','pack':'#packTab','spring':'#ny-spring','half':'#lord-howe'})
    click('#time1')
    expect(el('#save')).to_be_enabled()
    result=json.loads(get('#save'))
    assert result['choice']=='later' and result['selected']['instant']=='2026-11-01T06:30Z'
    assert result['candidates'][0]['offsetMinutes']==-240
    p.evaluate('window.scrollTo(0,0)')
    snap('later',{'decision':'#note','choice':'#time1'})
    click('#ny-spring')
    expect(el('#save')).to_be_disabled()
    expect(el('#range')).to_contain_text('03:00')
    snap('gap',{'jump':'#jump','problem':'#missing'})
    click('#jump')
    expect(el('#time')).to_have_value('03:00')
    assert json.loads(get('#save'))['selected']['instant']=='2026-03-08T07:00Z'
    click('#lord-howe')
    expect(el('#brief')).to_have_text('30 minutes apart')
    expect(el('#ends strong')).to_have_text(['14:45','15:15'])
    snap("half")
    click('#apia')
    expect(el('#brief')).to_have_text('1440 minutes skipped')
    click('#jump')
    expect(el('#date')).to_have_value('2011-12-31')
    click('#kathmandu')
    expect(el('#ends strong')).to_have_text('03:15')
    el('#zone').select_option('Asia/Kolkata')
    expect(el('#save')).to_be_disabled()
    click('#inspect')
    expect(el('#ends strong')).to_have_text('03:30')
    click('#new-york')
    click('#guideLink')
    expect(el('#topic')).to_contain_text('two valid instants')
    snap('pack',{'body':'#card','verify':'#verify','cite':'#cite','dl':'#download','query':'#question'})
    el('#search').fill('repeated time')
    expect(el('#topics button')).to_have_count(1)
    snap('query')
    click('#verify')
    expect(el('#output')).to_contain_text('record-and-replay')
    snap('check',{'proof':'#proof','output':'#output'})
    record=json.loads(get('#saveProof'))
    assert record['ok'] and record['decision']=='allow'
    click('#close')
    click('#cite')
    expect(el('#output')).to_contain_text('knolo-verified-answer-v1')
    assert json.loads(get('#saveProof'))['pack']['stateRoot']==record['stateRoot']
    snap('cite',{'proof':'#proof'})
    p.keyboard.press('Escape')
    with ZipFile(io.BytesIO(get('#download'))) as z:
        assert z.testzip() is None and len(z.namelist())==13
        assert json.loads(z.read('hourfold/bundle/verify.json'))==record
        assert len(z.read('hourfold/bundle/skills.v5'))>9000
    el('#search').fill('zzzzz')
    expect(el('#topics')).to_contain_text('No match')
    el('#search').fill('')
    click('#topic-lord-howe')
    expect(el('#topic')).to_contain_text('size of the clock change')
    click('#clockTab')
    expect(el('#zone')).to_have_value('America/New_York')
    expect(el('#save')).to_be_disabled()
