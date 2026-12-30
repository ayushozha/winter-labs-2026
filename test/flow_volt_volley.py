from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    path=[[0, 2, 1], [3, 0, 2, 1], [2, 0, 3, 1, 0], [0, 3, 0, 4, 2], [1, 3, 0, 4, 3], [4, 2, 4, 4, 3, 3], [1, 0, 0, 4, 3], [2, 3, 1, 1, 3, 4, 0]]
    def play(a):
        b=q('[data-a="%s"]'%a)
        expect(b).to_be_enabled()
        if narrow:b.tap()
        else:p.keyboard.press(str(a+1))
    def roomy():
        # Every button on show is a comfortable tap target.
        assert p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44})")
    expect(q('svg')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    expect(q('#tally')).to_have_text('Misses: 0')
    roomy()
    snap('step1')
    play(path[0][0])
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    for level,moves in enumerate(path):
        expect(q('#level')).to_have_text('0%d / 08'%(level+1))
        expect(q('#queue li')).to_have_count(len(moves))
        if level==3:
            # Stage 4 turns spin on: a bank leaves spin, so a plain Straight curves away and misses.
            play(0)
            play(3)
            expect(q('#status')).to_contain_text('spin right')
            snap('stage4-spin')
            play(2)
            expect(q('#status')).to_contain_text('Missed. Straight curved right')
            expect(q('#queue .miss')).to_have_count(1)
            expect(q('#tally')).to_have_text('Misses: 1')
            roomy()
            snap('stage4-miss')
            if narrow:q('#again').tap()
            else:p.keyboard.press('Enter')
            expect(q('#undo')).to_be_disabled()
        if level==4:
            # Undo takes the shot back, but the miss stays on the stage's count.
            play(3)
            expect(q('#again')).to_be_visible()
            if narrow:q('#undo').tap()
            else:p.keyboard.press('z')
            expect(q('#undo')).to_be_disabled()
            expect(q('#tally')).to_have_text('Misses: 1')
        for i,a in enumerate(moves):
            play(a)
            if level==1 and i==len(moves)//2-1:snap('step2')
            if level==5 and i==2:snap('stage6-wall')
            if level==6 and i==1:
                expect(q('#status')).to_contain_text('Free ball')
                snap('stage7-free')
        expect(q('#advance')).to_be_visible()
        expect(q('#queue .done')).to_have_count(len(moves))
        if level==2:snap('step3')
        if level==7:
            expect(q('#status')).to_contain_text('2 misses in all, 6 of 8 rallies perfect')
            expect(q('#card li')).to_have_count(8)
            expect(q('#card .star')).to_have_count(6)
            expect(q('#tally')).to_have_text('Best run: 2 misses')
            roomy()
            snap('stage8-end')
        else:expect(q('#card')).to_be_hidden()
        q('#advance').click()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#undo')).to_be_disabled()
    # Best results come back after a reload.
    p.reload()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#tally')).to_have_text('Misses: 0 · Best: ★ perfect')
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
