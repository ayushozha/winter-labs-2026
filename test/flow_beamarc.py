from playwright.sync_api import expect

def run(p,narrow,snap,out):
    el=p.locator
    click=lambda q: el(q).click()
    def still(key):
        p.evaluate("window.scrollTo(0,0)")
        snap(key)
    expect(el('#choices')).to_have_text('81 / 34')
    still('step1')
    el('#pos').press('End')
    expect(el('#choices')).to_have_text('66 / 0')
    still('step2')
    el('#noise').press('End')
    expect(el('#choices')).not_to_have_text('66 / 0')
    still('step3')
    with p.expect_download() as transfer:
        click('#download')
    assert transfer.value.suggested_filename=='beamarc.json'
