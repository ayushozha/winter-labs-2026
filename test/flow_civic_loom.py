from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    def shot(n):
        p.evaluate("scrollTo(0,0)")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        snap("step"+str(n))
    expect(q("header strong")).to_have_text("Civic Loom")
    expect(q('#reach')).to_have_text('5 / 8')
    shot(1)
    q('#fair').click()
    expect(q('#reach')).to_have_text('8 / 8')
    shot(2)
    q('#limit').select_option('3')
    expect(q('#chosen p')).to_have_count(3)
    shot(3)
    q('#v00').click()
    expect(q('#v00')).to_have_attribute('aria-pressed','false')
    q('#reset').click()
    expect(q('#reach')).to_have_text('5 / 8')
