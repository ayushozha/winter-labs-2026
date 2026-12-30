from playwright.sync_api import expect

def run(p,narrow,snap,out):
    el=p.locator
    click=lambda q: el(q).click()
    def still(key):
        p.evaluate("window.scrollTo(0,0)")
        snap(key)
    expect(el('#diagnosis')).to_contain_text('No error')
    still('step1')
    el('#target').select_option(label='Stalled')
    expect(el('#diagnosis h2')).to_have_text('Verify stock')
    still('step2')
    el('#target').select_option(label='Retried')
    expect(el('#diagnosis h2')).to_have_text('Retry succeeded')
    still('step3')
    with p.expect_download() as transfer:
        click('#download')
    assert transfer.value.suggested_filename=='returns-desk.json'
