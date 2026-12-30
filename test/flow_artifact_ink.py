from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    def shot(n):
        p.evaluate("scrollTo(0,0)")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        snap("step"+str(n))
    expect(q("header strong")).to_have_text("Artifact Ink")
    expect(q('mark')).to_have_count(7)
    shot(1)
    q('#type').select_option('Software')
    expect(q('mark')).to_have_count(2)
    shot(2)
    q('#learn').click()
    expect(q('#list')).to_contain_text('Atlas Mini')
    shot(3)
    with p.expect_download() as d:
        q('#save').click()
    assert d.value.suggested_filename=='spans.json'
    q('#reset').click()
    q('#readme').fill('C++')
    expect(q('#count')).to_have_text('1 mention')
