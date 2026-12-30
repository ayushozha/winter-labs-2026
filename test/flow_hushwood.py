from playwright.sync_api import expect

HUSH=4

def run(p,narrow,snap,out):
    q=p.locator
    path=[[2, 3, 2], [2, 1, 0, 1], [1, 2, 3, 2, 1],
          [1, 2, HUSH, 1, 0], [2, HUSH, 3, 2, 1, 0],
          [1, HUSH, 0, 1, 2, 3, 2, HUSH, 3], [HUSH, 3, 2, HUSH, 3, 2, 1, 0, 1, HUSH, 0]]
    total='%02d'%len(path)
    def play(a):
        b=q('[data-a="%s"]'%a)
        expect(b).to_be_enabled()
        if narrow:b.tap()
        else:p.keyboard.press(str(a+1))
    def press(selector):
        if narrow:q(selector).tap()
        else:q(selector).click()
    def fits(label):
        # nothing wider than the viewport, every visible button a 44 px tap target, desktop needs no scrolling
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"),label
        small=p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>{const r=b.getBoundingClientRect();return [b.textContent,Math.round(r.width),Math.round(r.height)]}).filter(b=>b[1]<44||b[2]<44)")
        assert not small,(label,small)
        if not narrow:assert p.evaluate("document.documentElement.scrollHeight <= innerHeight + 1"),(label,'vertical scroll')
    expect(q('svg')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    expect(q('[data-n="1"]')).to_be_disabled()
    snap('step1')
    fits('start')
    play(path[0][0])
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    for level,moves in enumerate(path):
        expect(q('#level')).to_have_text('%02d / %s'%(level+1,total))
        expect(q('[data-n="%d"]'%level)).to_have_attribute('aria-current','step')
        if level==3:
            # the twist night: a dark window cannot be locked, a wrong lock explains itself and counts as a slip
            expect(q('#rule')).to_contain_text('Hush holds your breath')
            expect(q('[data-a="3"]')).to_be_disabled()
            expect(q('[data-a="%d"]'%HUSH)).to_contain_text('Hush ×1')
            play(0)
            expect(q('#status')).to_contain_text('You locked A, but it went to B')
            expect(q('#again')).to_be_visible()
            snap('stage4-inside')
            if narrow:q('#again').tap()
            else:p.keyboard.press('Z')
            expect(q('#status')).to_contain_text('Window D is already dark')
        if level==4 and not narrow:
            # a keyboard user who activates a focused choice keeps focus on that choice
            q('[data-a="%d"]'%moves[0]).focus()
            p.keyboard.press('Enter')
            assert p.evaluate("document.activeElement.dataset.a")==str(moves[0])
            moves=moves[1:]
        for i,a in enumerate(moves):
            play(a)
            if level==1 and i==len(moves)//2-1:snap('step2')
            if level==3 and a==HUSH:
                expect(q('#status')).to_contain_text('Hush. It listens and turns back')
                expect(q('[data-a="%d"]'%HUSH)).to_be_disabled()
                snap('stage4-hush')
                fits('hush')
            if level==6 and i==5:snap('stage7-play')
        expect(q('#advance')).to_be_visible()
        expect(q('#status')).to_contain_text('1 slip' if level==3 else 'kept')
        if level==2:snap('step3')
        if level>2:snap('stage%d'%(level+1))
        if level==len(path)-1:
            # end screen: this watch had one slip (night 4), so six of seven nights were clean
            expect(q('#advance')).to_have_text('Replay ↺')
            expect(q('#rule')).to_contain_text('Nights kept clean this watch: 6 of 7')
            fits('end')
        # with nothing focused, Enter takes the primary action
        if level==5 and not narrow:p.keyboard.press('Enter')
        else:press('#advance')
    expect(q('#level')).to_have_text('01 / '+total)
    expect(q('#undo')).to_be_disabled()
    # best results survive a reload and the night strip jumps to any kept night
    p.reload()
    expect(q('#level')).to_have_text('01 / '+total)
    expect(q('[data-n="0"]')).to_have_text('1★')
    expect(q('[data-n="3"]')).to_have_class('kept')
    press('[data-n="6"]')
    expect(q('#level')).to_have_text(total+' / '+total)
    expect(q('[data-a="%d"]'%HUSH)).to_contain_text('Hush ×3')
    fits('last night')
    press('[data-n="0"]')
    expect(q('#level')).to_have_text('01 / '+total)
    expect(q('#undo')).to_be_disabled()
    # storage blocked, as some embeds do: a second tab still starts and plays, with only the first night open
    walled,errors=p.context.new_page(),[]
    walled.on('pageerror',lambda e:errors.append(str(e)))
    walled.on('console',lambda c:errors.append(c.text) if c.type=='error' else None)
    walled.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})")
    walled.goto(p.url)
    expect(walled.locator('[data-n="0"]')).to_have_text('1')
    expect(walled.locator('[data-n="1"]')).to_be_disabled()
    walled.keyboard.press(str(path[0][0]+1))
    expect(walled.locator('#undo')).to_be_enabled()
    walled.close()
    assert not errors,errors
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
