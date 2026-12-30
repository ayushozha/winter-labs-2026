from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    def shot(n):
        p.evaluate("scrollTo(0,0)")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        snap("step"+str(n))
    expect(q("header strong")).to_have_text("Arrow Pair")
    expect(q('#label')).to_have_text('Forward entailment')
    shot(1)
    q('#flip').click()
    expect(q('#label')).to_have_text('Backward entailment')
    shot(2)
    q('#other').click()
    expect(q('#label')).to_have_text('Other relation')
    shot(3)
    q('#same').click()
    expect(q('#label')).to_have_text('Equivalent wording')
