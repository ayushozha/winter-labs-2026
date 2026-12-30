from playwright.sync_api import expect

KEY='winterlabs:last-ferry:v1'

def run(p,narrow,snap,out):
    q=p.locator
    path=[[0, 2, 4], [1, 2, 4], [1, 2, 3, 4], [1, 2, 3], [2, 3, 0], [1, 2, 3, 4], [2, 0, 3, 4]]
    total=len(path)
    def play(a):
        b=q('[data-a="%s"]'%a)
        expect(b).to_be_enabled()
        if narrow:b.tap()
        else:p.keyboard.press(str(a+1))
    def press(selector):
        if narrow:q(selector).tap()
        else:q(selector).click()
    def fits():
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        small=p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect()).filter(r=>r.width<44||r.height<44).length")
        assert small==0,'%d tap targets under 44 px'%small
    expect(q('svg')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    expect(q('#map button')).to_have_count(total)
    expect(q('#map button:enabled')).to_have_count(1)
    snap('step1')
    play(path[0][0])
    expect(q('#log .on')).to_have_text(['+2'])
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    for level,moves in enumerate(path):
        expect(q('#level')).to_have_text('0%d / 0%d'%(level+1,total))
        if level==3:
            # First twist: the growing party is worth more after every call, and overfilling is explained.
            expect(q('#brief')).to_contain_text('▲')
            expect(q('[data-a="1"]')).to_contain_text('+4')
            snap('stage4')
            play(2)
            expect(q('[data-a="1"]')).to_contain_text('+5')
            play(1)
            play(0)
            expect(q('#status')).to_contain_text('Too many aboard: 16 people for 13 seats, 3 over')
            expect(q('#again')).to_be_visible()
            if not narrow:expect(q('#back')).to_be_focused()
            snap('stage4-over')
            fits()
            if narrow:q('#back').tap()
            else:p.keyboard.press('z')
            expect(q('[data-a="0"]')).to_be_enabled()
            q('#reset').click()
        if level==4:
            # Running out of boarding calls is the other way to lose.
            for a in (1,2,3):play(a)
            expect(q('#status')).to_contain_text('The bell rang with 1 seat empty')
            press('#again')
            expect(q('#undo')).to_be_disabled()
        for i,a in enumerate(moves):
            play(a)
            if level==1 and i==len(moves)//2-1:snap('step2')
            if level==5 and i==1:snap('stage6')
        expect(q('#advance')).to_be_visible()
        expect(q('#status')).to_contain_text('Filled in %d boarding calls'%len(moves))
        if not narrow:expect(q('#advance')).to_be_focused()
        if level==2:snap('step3')
        if level==total-1:
            expect(q('#brief')).to_contain_text('2 of 7 in the fewest calls: you used 24 against a possible 19')
            expect(q('#map button:enabled')).to_have_count(total)
            snap('end')
            fits()
        q('#advance').click()
    expect(q('#level')).to_have_text('01 / 07')
    expect(q('#undo')).to_be_disabled()
    # Best results survive a reload, and a cleared stage can be replayed for a better one.
    assert p.evaluate("k=>JSON.parse(localStorage.getItem(k)).best",KEY)==[len(m) for m in path]
    p.reload()
    expect(q('#map button:enabled')).to_have_count(total)
    expect(q('#map [data-l="2"]')).to_contain_text('★')
    expect(q('#map [data-l="3"]')).to_contain_text('✓')
    press('#map [data-l="3"]')
    expect(q('#level')).to_have_text('04 / 07')
    expect(q('#par')).to_contain_text('your best: 3')
    play(0)
    play(1)
    expect(q('#status')).to_contain_text('the fewest possible')
    expect(q('#map [data-l="3"]')).to_contain_text('★')
    fits()
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
