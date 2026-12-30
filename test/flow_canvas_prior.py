from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    def shot(n):
        p.evaluate("scrollTo(0,0)")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        snap("step"+str(n))
    expect(q("header strong")).to_have_text("Canvas Prior")
    expect(q('#headline')).to_contain_text('61.0%')
    shot(1)
    q('#change').click()
    expect(q('#headline')).to_contain_text('29.0%')
    shot(2)
    q('#dest').fill('88')
    expect(q('#headline')).to_contain_text('72.0%')
    shot(3)
    q('#obs').fill('-2')
    expect(q('#export')).to_be_disabled()
