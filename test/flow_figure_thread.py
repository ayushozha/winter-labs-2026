from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    def shot(n):
        p.evaluate("scrollTo(0,0)")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        snap("step"+str(n))
    expect(q("header strong")).to_have_text("Figure Thread")
    expect(q('#headline')).to_contain_text('F1 + P2')
    shot(1)
    q('#change').click()
    expect(q('#headline')).to_contain_text('F3 + P4')
    shot(2)
    q('#query').fill('Does battery capacity increase?')
    expect(q('#headline')).to_contain_text('No matching figure')
    shot(3)
