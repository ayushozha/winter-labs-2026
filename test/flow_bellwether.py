from playwright.sync_api import expect

def run(p,narrow,snap,out):
    el=p.locator
    click=lambda q: el(q).click()
    def still(key):
        p.evaluate("window.scrollTo(0,0)")
        snap(key)
    expect(el('#tasks h3')).to_contain_text('planned')
    still('step1')
    click('button:text-is("90")')
    expect(el('#limits .active')).to_have_text('90')
    still('step2')
    el('#tasks button').first.click()
    expect(el('#reset')).to_be_enabled()
    still('step3')
    click('#reset')
    expect(el('#reset')).to_be_disabled()
    with p.expect_download() as transfer:
        click('#download')
    assert transfer.value.suggested_filename=='bellwether.json'
