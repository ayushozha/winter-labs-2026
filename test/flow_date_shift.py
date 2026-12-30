from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    # Shortest route for each of the nine stages: 0 is Day, 1 is Week.
    path=[[0, 1, 0], [1, 1, 0, 0], [1, 0, 0, 1, 1, 1],
          [0, 1, 1, 0, 1], [1, 0, 0, 1, 0, 0, 1], [0, 1, 1, 0, 0, 1, 0, 0],
          [1, 0, 1, 0, 1], [1, 1, 0, 0, 1, 0, 0], [1, 0, 0, 1, 1, 0, 0, 0, 0]]
    shots={3:(0,'stage4'),6:(3,'stage7'),8:(4,'stage9')}
    def press(target,key):
        if narrow:q(target).tap()
        else:p.keyboard.press(key)
    def play(a):
        expect(q('[data-a="%s"]'%a)).to_be_enabled()
        press('[data-a="%s"]'%a,str(a+1))
    def roomy():
        assert p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=44)")
    def focused():
        return p.evaluate("document.activeElement.id||document.activeElement.dataset.a||document.activeElement.tagName")
    expect(q('.page')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    roomy()
    snap('step1')
    play(path[0][0])
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    # Click an empty corner so no button keeps focus or hover: from here desktop plays by keyboard alone.
    p.mouse.click(3,3)
    for level,moves in enumerate(path):
        expect(q('#level')).to_have_text('%02d / %02d'%(level+1,len(path)))
        if level in (3,6):
            # Each twist is introduced in the status line and in the key under the calendar.
            expect(q('#status')).to_contain_text('New: ')
            expect(q('.key')).to_be_visible()
            snap('stage%d-start'%(level+1))
        if level==3:
            # Errands: a Week jump over a ringed date is a dead end that says why, and Try again recovers.
            play(1)
            expect(q('#status')).to_contain_text('Went past the errand on Fri 2')
            expect(q('.page .miss')).to_have_text('2')
            roomy()
            snap('stage4-miss')
            press('#again','Enter')
            expect(q('#undo')).to_be_disabled()
        if level==4:
            # Undo and restart from the keyboard on desktop and by tap on touch screens.
            play(moves[0])
            press('#undo','z')
            expect(q('#undo')).to_be_disabled()
            play(moves[0])
            press('#reset','r')
            expect(q('#undo')).to_be_disabled()
        if level==6:expect(q('.page .shut')).to_have_text('19')
        for i,a in enumerate(moves):
            play(a)
            if level==1 and i==len(moves)//2-1:snap('step2')
            if shots.get(level,(None,))[0]==i:snap(shots[level][1])
        if level==6:expect(q('.page .done')).to_have_text('9')
        expect(q('#advance')).to_be_visible()
        expect(q('#status')).to_contain_text('fewest possible')
        if level==2:snap('step3')
        press('#advance','Enter')
    # End screen: stage 1 took an undo and a restart, stage 4 a dead end, stage 5 an undo and a restart.
    expect(q('.plan')).to_be_visible()
    expect(q('#status')).to_contain_text('6 of 9 stages clean')
    expect(q('.plan .clean')).to_have_count(6)
    roomy()
    snap('planner')
    press('#advance','Enter')
    expect(q('#level')).to_have_text('01 / 09')
    expect(q('#undo')).to_be_disabled()
    # Best results survive a reload.
    p.reload()
    expect(q('#status')).to_contain_text('Best so far: 2 slips')
    if not narrow:
        # Tab users: focus stays on the choice just used, moves to Continue when the stage ends, then to the first choice.
        assert focused()=='BODY'
        for key,held in [('Tab','0'),('Enter','0'),('Tab','1'),('Space','1'),('Shift+Tab','0'),('Enter','advance')]:
            p.keyboard.press(key)
            assert focused()==held,(key,focused())
        expect(q('#status')).to_contain_text('with no slips')
        p.keyboard.press('Enter')
        expect(q('#level')).to_have_text('02 / 09')
        assert focused()=='0'
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
