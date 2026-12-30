from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    def shot(n):
        p.evaluate("scrollTo(0,0)")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        snap("step"+str(n))
    expect(q("header strong")).to_have_text("Eisfeld")
    expect(q('.hit').first).to_contain_text('sea ice')
    shot(1)
    q('#change').click()
    expect(q('.hit').first).to_contain_text('Forest carbon')
    shot(2)
    q('#docs').fill('Carbon storage in forests.\nForest drought and carbon storage.\nIce on the coast.')
    expect(q('.hit')).to_have_count(3)
    shot(3)
    q('#reset').click()
    expect(q('.hit')).to_have_count(5)
