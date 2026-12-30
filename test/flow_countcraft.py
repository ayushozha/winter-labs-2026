from playwright.sync_api import expect

def run(p,narrow,snap,out):
    el=p.locator
    click=lambda q: el(q).click()
    def still(key):
        p.evaluate("window.scrollTo(0,0)")
        snap(key)
    expect(el('circle')).to_have_count(71)
    still('step1')
    click('#two')
    expect(el('circle')).to_have_count(23)
    still('step2')
    click('#outside')
    assert 0<el('circle').count()<23
    still('step3')
    with p.expect_download() as transfer:
        click('#download')
    assert transfer.value.suggested_filename=='countcraft.json'
