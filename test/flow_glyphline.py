from playwright.sync_api import expect

def run(p,narrow,snap,out):
    el=p.locator
    click=lambda q: el(q).click()
    def still(key):
        p.evaluate("window.scrollTo(0,0)")
        snap(key)
    expect(el('h3')).to_have_text('Fieldnotes')
    still('step1')
    click('#sample')
    expect(el('h3')).to_have_text('Runbook')
    still('step2')
    before=el('#chart').inner_text()
    click('#clean')
    assert before!=el('#chart').inner_text()
    still('step3')
    with p.expect_download() as transfer:
        click('#download')
    assert transfer.value.suggested_filename=='glyphline.json'
