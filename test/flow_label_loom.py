from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    def shot(n):
        p.evaluate("scrollTo(0,0)")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        snap("step"+str(n))
    expect(q("header strong")).to_have_text("Label Loom")
    expect(q('#guess')).to_have_text('Delivery')
    shot(1)
    q('#mystery').click()
    expect(q('#guess')).to_have_text('Uncertain')
    shot(2)
    q('#Billing').click()
    expect(q('#guess')).to_have_text('Billing')
    expect(q('#size')).to_contain_text('10 examples')
    shot(3)
    q('#Billing').click()
    expect(q('#note')).to_contain_text('Already')
    q('#reset').click()
    expect(q('#size')).to_contain_text('9 examples')
