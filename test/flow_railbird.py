from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    expect(p.get_by_text("Plan the crossing")).to_be_visible()
    assert q("img").first.evaluate("e=>e.naturalWidth")>1000
    q("#rules").click()
    expect(q("dialog")).to_be_visible()
    p.keyboard.press("Escape")
    for moves in ([1,0,0,1],[0,2,0,1],[2,0,1,1]):
        for i,m in enumerate(moves):
            q(".leg").nth(i).click()
            q(".ride").nth(m).click()
        expect(p.get_by_text("Made it!")).to_be_visible()
        q("#next").click()
    expect(q("#hint")).to_contain_text("Route 1/3")
