from playwright.sync_api import expect

def run(p,narrow,snap,out):
    el=p.locator
    click=lambda q: el(q).click()
    def still(key):
        p.evaluate("window.scrollTo(0,0)")
        snap(key)
    expect(el('#stats')).to_contain_text('3.00000')
    still('step1')
    click('#rotate')
    expect(el('#stats')).to_contain_text('2.70711')
    still('step2')
    el('#m').press('ArrowRight')
    el('#m').press('ArrowRight')
    expect(el('rect')).to_have_count(37)
    still('step3')
    with p.expect_download() as info:
        click('#csv')
    assert len(info.value.path().read_text().splitlines())==4976
    with p.expect_download() as transfer:
        click('#download')
    assert transfer.value.suggested_filename=='cornerloom.json'
