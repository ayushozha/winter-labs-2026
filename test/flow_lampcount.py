from playwright.sync_api import expect

def run(p,narrow,snap,out):
    el=p.locator
    click=lambda q: el(q).click()
    def still(key):
        p.evaluate("window.scrollTo(0,0)")
        snap(key)
    expect(el('strong')).to_have_text(['3','2'])
    still('step1')
    click('#half')
    expect(el('#notice')).to_contain_text('ignored')
    still('step2')
    click('#right')
    expect(el('strong')).to_have_text(['3','3'])
    still('step3')
    with p.expect_download() as transfer:
        click('#download')
    assert transfer.value.suggested_filename=='lampcount.json'
