from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    path=[[0, 1, 2], [1, 2, 0, 1], [2, 1, 0, 2, 1], [3, 1], [2, 3, 2], [1, 2, 0, 1, 0], [1, 2, 1, 2, 1, 2, 1, 2]]
    last=len(path)-1
    def play(a):
        b=q('[data-a="%s"]'%a)
        expect(b).to_be_enabled()
        if narrow:b.tap()
        else:p.keyboard.press(str(a+1))
    def press(b):
        if narrow:q(b).tap()
        else:q(b).click()
    def clear(level,shots=False):
        expect(q('#level')).to_have_text('0%d / 0%d'%(level+1,last+1))
        for i,a in enumerate(path[level]):
            play(a)
            if shots and level==1 and i==len(path[level])//2-1:snap('step2')
            if shots and level==last and i==2:snap('stage7')
        expect(q('#advance')).to_be_visible()
        expect(q('#advance')).to_be_focused()
        # every button on show is a fair tap target
        assert p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)")
        if shots and level==2:snap('step3')
    expect(q('svg')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    snap('step1')
    play(path[0][0])
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    for level in range(last+1):
        if level==3:
            # the twist: fragile parcels and a fourth switch. Run out of flips on purpose, read why, then retry
            expect(q('[data-a]')).to_have_count(4)
            snap('stage4')
            for a in [0, 1, 0, 1]:play(a)
            expect(q('#status')).to_contain_text('Out of flips! Parcels 1 and 2 are out of place.')
            expect(q('#again')).to_be_focused()
            snap('lost')
            press('#again')
        clear(level,True)
        if level==4 and not narrow:p.keyboard.press('Enter')
        elif level<last:press('#advance')
    # end screen: stage 3 took five flips where four would do, so six of seven stars
    expect(q('#status')).to_contain_text('All seven complete!')
    expect(q('#report')).to_contain_text('6 of 7 stars')
    expect(q('[data-l="2"]')).to_contain_text('5/4')
    snap('report')
    # replay stage 3 from the report in the fewest flips, then finish the run again for a full set
    press('[data-l="2"]')
    path[2]=path[1]
    for level in range(2,last+1):
        clear(level)
        if level==2:expect(q('#log')).to_contain_text('the best possible')
        if level<last:press('#advance')
    expect(q('#report')).to_contain_text('7 of 7 stars')
    press('#advance')
    expect(q('#level')).to_have_text('01 / 07')
    # best results survive a reload
    p.reload()
    expect(q('#track .star')).to_have_count(7)
    expect(q('#par')).to_contain_text('Your best: 3 ★')
    # and the game still plays when storage is blocked, as it can be inside an itch.io iframe
    p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})")
    p.reload()
    expect(q('#track .todo')).to_have_count(7)
    clear(0)
    q('#reset').click()
    expect(q('#par')).to_contain_text('Your best: 3 ★')
    expect(q('#level')).to_have_text('01 / 07')
    expect(q('#undo')).to_be_disabled()
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
