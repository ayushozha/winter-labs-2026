from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    # Ponds 1-3 are the filmed ones. Pond 4 takes a longer route on purpose; the others use the fewest slides.
    path=[[1, 2, 3], [2, 1, 0, 3], [0, 3, 2, 1, 0], [2, 1, 0, 2, 3, 0], [2, 1, 0, 3, 2, 1], [1, 0, 3, 2, 1], [3, 2, 1, 0, 3, 2, 1], [2, 1, 0, 3, 2, 3, 0, 1, 2]]
    def play(a):
        b=q('[data-a="%s"]'%a)
        expect(b).to_be_enabled()
        if narrow:b.tap()
        else:p.keyboard.press('wdsa'[a])
    def big_targets():
        return p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44})")
    expect(q('svg')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    expect(q('#marks i')).to_have_count(len(path))
    expect(q('#marks .done, #marks .gold')).to_have_count(0)
    assert big_targets()
    snap('step1')
    play(path[0][0])
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    for level,moves in enumerate(path):
        expect(q('#level')).to_have_text('%02d / 08'%(level+1))
        if level==3:
            expect(q('#status')).to_contain_text('snowdrift')
            snap('stage4')
        if level==5:
            # Slide back over the ice that just broke: a splash, a retry button, then undo.
            play(1)
            expect(q('#status')).to_contain_text('ice broke behind you')
            play(3)
            expect(q('#status')).to_contain_text('Splash')
            expect(q('#again')).to_be_focused()
            assert big_targets()
            snap('splash')
            if narrow:q('#undo').tap()
            else:p.keyboard.press('z')
            expect(q('#again')).to_have_count(0)
            moves=moves[1:]
        for i,a in enumerate(moves):
            play(a)
            if level==1 and i==len(moves)//2-1:snap('step2')
            if level==7 and i==3:snap('stage8')
        expect(q('#advance')).to_be_visible()
        expect(q('#advance')).to_be_focused()
        expect(q('#status')).to_contain_text('Stage clear! Lit in 6 slides. The fewest possible is 4.' if level==3 else 'Perfect! Lit in %d slides'%len(path[level]))
        if level==2:snap('step3')
        if level==6:snap('stage7')
        q('#advance').click()
    # End screen: every pond has a result, pond 4 was cleared but not in the fewest slides.
    expect(q('#tally li')).to_have_count(8)
    expect(q('#marks .gold')).to_have_count(7)
    expect(q('#marks .done')).to_have_count(1)
    expect(q('#status')).to_contain_text('7 of 8')
    expect(q('#choices [data-a]')).to_have_count(0)
    expect(q('#advance')).to_be_focused()
    assert big_targets()
    snap('finale')
    q('#advance').click()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#undo')).to_be_disabled()
    # Best results survive a reload.
    p.reload()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#marks .gold')).to_have_count(7)
    expect(q('#par')).to_contain_text('yours 3')
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
