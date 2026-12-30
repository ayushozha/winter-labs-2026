from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    def shot(n):
        p.evaluate("scrollTo(0,0)")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        snap("step"+str(n))
    expect(q("header strong")).to_have_text("Dated Source")
    expect(q('.line').first).to_contain_text('1984')
    shot(1)
    q('#change').click()
    expect(q('.line').first).to_contain_text('1993')
    shot(2)
    q('#range').fill('')
    expect(q('#headline')).to_have_text('All years')
    shot(3)
    q('#reset').click()
    expect(q('.line')).to_have_count(4)
