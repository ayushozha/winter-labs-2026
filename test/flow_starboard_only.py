from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    path=[[0, 0, 1, 0, 0], [0, 1, 1, 1, 0, 0, 1, 0], [1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 1, 0]]
    total=len(path)
    chips=q('#stages button')
    def play(a):
        b=q('[data-a="%s"]'%a)
        expect(b).to_be_enabled()
        if narrow:b.tap()
        else:p.keyboard.press(str(a+1))
    def press(target):
        # touch taps the control, the keyboard activates whichever control the game focused
        if narrow:target.tap()
        else:
            expect(target).to_be_focused()
            p.keyboard.press('Enter')
    def roomy():
        cramped=p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect()).filter(r=>r.width<44||r.height<44).length")
        assert cramped==0, 'tap targets under 44 px'
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    stored=p.evaluate("(()=>{try{localStorage.setItem('winterlabs:probe','1');localStorage.removeItem('winterlabs:probe');return true}catch(e){return false}})()")
    expect(q('svg')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    expect(q('#level')).to_have_text('01 / %02d'%total)
    expect(chips).to_have_count(total)
    expect(q('#stages button:enabled')).to_have_count(1)
    roomy()
    snap('step1')
    play(path[0][0])
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    for level,moves in enumerate(path):
        expect(q('#level')).to_have_text('%02d / %02d'%(level+1,total))
        expect(chips.nth(level)).to_have_attribute('aria-current','step')
        if level==4:
            # a reload resumes at the first chart not yet cleared
            if stored:
                p.reload()
                expect(q('#level')).to_have_text('05 / %02d'%total)
                expect(q('#stages i')).to_have_count(4)
            # ride the tempting current onto the reef, take the move back, wreck again and restart
            for a in (0,1,0):play(a)
            expect(q('body')).to_have_attribute('data-phase','retry')
            expect(q('#status')).to_contain_text('The current drove you onto the reef at A2.')
            expect(q('[data-a]')).to_have_count(0)
            roomy()
            snap('aground')
            press(q('#back'))
            expect(q('body')).to_have_attribute('data-phase','play')
            expect(q('#status')).to_contain_text('Facing south')
            play(0)
            if narrow:q('#again').tap()
            else:q('#again').click()
            expect(q('#undo')).to_be_disabled()
        for i,a in enumerate(moves):
            play(a)
            if level==1 and i==len(moves)//2-1:snap('step2')
            if level==3 and i==0:
                expect(q('#status')).to_contain_text('The current carried you to A3.')
                snap('stage4')
            if level==4 and i==5:snap('stage5')
            if level==5 and i==3:snap('stage6')
            if level==5 and i==4:expect(q('#status')).to_contain_text('Fuel drum aboard, +3. 5 fuel')
            if level==6 and i==1:snap('stage7')
            if level==6 and i==2:expect(q('#status')).to_contain_text('The current carried you to A1. Fuel drum aboard, +3. 10 fuel')
        expect(q('#advance')).to_be_visible()
        expect(q('#advance')).to_be_focused()
        expect(q('#status')).to_contain_text('Safe in port.')
        expect(q('#status')).to_contain_text('moves %d · best %d · yours %d ★'%(len(moves),len(moves),len(moves)))
        expect(chips.nth(level)).to_contain_text('★')
        if level==2:snap('step3')
        if level<3:q('#advance').click()
        elif level<total-1:press(q('#advance'))
    # the end screen: a logbook of every chart against its best route
    expect(q('#status')).to_contain_text('Every chart complete, %d of %d by the best route.'%(total,total))
    expect(q('#log li')).to_have_count(total)
    expect(q('#log li').first).to_contain_text('Open Water')
    expect(q('#log li').last).to_contain_text('12 / 12 ★')
    expect(q('#how')).to_be_hidden()
    expect(q('#advance')).to_have_text('Sail again ↺')
    expect(q('#stages button:enabled')).to_have_count(total)
    roomy()
    snap('logbook')
    press(q('#advance'))
    expect(q('#level')).to_have_text('01 / %02d'%total)
    expect(q('#undo')).to_be_disabled()
    expect(q('#log')).to_be_hidden()
    # any cleared chart can be reopened from the chart buttons, and best results survive a reload
    if narrow:chips.nth(3).tap()
    else:chips.nth(3).click()
    expect(q('#level')).to_have_text('04 / %02d'%total)
    expect(q('#how')).to_contain_text('currents')
    if stored:
        p.reload()
        expect(q('#stages i')).to_have_count(total)
    else:
        chips.first.click()
    expect(q('#level')).to_have_text('01 / %02d'%total)
    expect(q('#undo')).to_be_disabled()
    roomy()
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
