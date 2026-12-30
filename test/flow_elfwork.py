from playwright.sync_api import expect

def run(p,narrow,snap,out):
    el=p.locator
    click=lambda q: el(q).click()
    def still(key):
        p.evaluate("window.scrollTo(0,0)")
        snap(key)
    expect(el('#count')).to_have_text('6 operations')
    still('step1')
    click('#run')
    expect(el('#count')).to_have_text('4 operations')
    still('step2')
    click('#example')
    click('#run')
    expect(el('#count')).to_have_text('3 operations')
    still('step3')
    with p.expect_download() as transfer:
        click('#download')
    assert transfer.value.suggested_filename=='elfwork.json'
