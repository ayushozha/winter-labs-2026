from playwright.sync_api import expect

KEY='winterlabs:ten-tide:v1'
# One shortest clear per stage: three single-line stages, then five with two lines of crabs.
PATH=[[0, 1, 1, 0, 1], [1, 0, 2, 1, 0, 2, 2], [0, 2, 1, 0, 1, 2, 1, 0, 2, 2], [0, 1, 2, 0, 1, 2, 0], [0, 0, 1, 1, 2, 2, 0, 1], [0, 1, 2, 2, 0, 1, 2, 0, 1], [0, 0, 1, 2, 0, 1, 2, 1], [2, 0, 1, 1, 2, 2, 0, 1, 0]]
CRABS=[5, 7, 10, 10, 12, 13, 12, 16]

def run(p,narrow,snap,out):
    q=p.locator
    path=PATH
    # The tide is a real ten-second clock. Hold the page clock still so that nothing here depends on
    # how fast the machine is: time only moves when this flow moves it.
    p.clock.install(time=0)
    p.clock.pause_at(1)
    def play(a):
        b=q('[data-a="%s"]'%a)
        expect(b).to_be_enabled()
        if narrow:b.tap()
        else:p.keyboard.press(str(a+1))
    def press(key,button):
        if narrow:q(button).tap()
        else:p.keyboard.press(key)
    expect(q('svg')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    snap('step1')
    play(path[0][0])
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    # A wrong shell ends the run and says why; Undo takes the tap back.
    play(1)
    expect(q('#status')).to_have_text('Wrong shell! You tapped Blue, but the nearest crab is Red.')
    expect(q('#again')).to_be_focused()
    expect(q('#last')).to_have_text('Last try: wrong shell with 0 of 5 saved.')
    press('z','#undo')
    expect(q('#undo')).to_be_disabled()
    # The first tap started the ten seconds. When they are gone the sea takes whoever is left.
    play(path[0][0])
    p.clock.run_for(4000)
    expect(q('#clock')).to_have_text('6.0 s')
    p.clock.run_for(6100)
    expect(q('#status')).to_have_text('The sea came in with 4 crabs still out. Try again!')
    expect(q('#again')).to_be_focused()
    expect(q('#undo')).to_be_disabled()
    snap('timeout')
    press('r','#again')
    expect(q('#clock')).to_have_text('10.0 s')
    expect(q('#last')).to_have_text('Last try: out of time with 1 of 5 saved.')
    for level,moves in enumerate(path):
        expect(q('#level')).to_have_text('0%d / 08'%(level+1))
        expect(q('#par')).to_have_text('%d crabs · par %d'%(CRABS[level],len(moves)))
        if level==3:
            expect(q('#status')).to_have_text('Next up Red + Red ×2 · 10 left')
            snap('stage4')
        if level==4:
            for again in range(2):
                play(2)
                expect(q('#status')).to_have_text('Wrong shell! You tapped Gold, but the nearest crabs are Red and Blue.')
                expect(q('#last')).to_have_text('Last try: wrong shell with 0 of 12 saved.')
                press('r','#again')
            # Twelve crabs but ten taps: emptying the left line first wastes the matches.
            for a in [0,0,2,2,0,1,1,2,2]:play(a)
            expect(q('#status')).to_have_text('Not enough taps for 2 crabs now. Undo or restart!')
            expect(q('#pips.short')).to_be_visible()
            play(0)
            expect(q('#status')).to_have_text('Ten taps spent with 1 crab still out. Match the nearest crabs so one tap saves two.')
            expect(q('#again')).to_be_focused()
            snap('taps')
            press('Enter','#again')
            # That was the third failed try here, so the first tap of a par clear is given away.
            expect(q('#last')).to_have_text('Last try: out of taps with 11 of 12 saved. Hint: start Red.')
        if level>5:snap('stage%d'%(level+1))
        if level==6:
            # The ten-second tide rules the new stages as well.
            play(moves[0])
            p.clock.run_for(10100)
            expect(q('#status')).to_have_text('The sea came in with 10 crabs still out. Try again!')
            press('r','#again')
        for i,a in enumerate(moves):
            play(a)
            if level==1 and i==len(moves)//2-1:snap('step2')
            if level==5 and i==1:snap('stage6')
        expect(q('#advance')).to_be_visible()
        expect(q('#advance')).to_be_focused()
        expect(q('#last')).to_have_text('%d taps (par %d) · 10.0 s to spare'%(len(moves),len(moves)))
        if level==2:snap('step3')
        if level==7:
            expect(q('#status')).to_have_text('All eight beaches clear! 16 safely ashore!')
            expect(q('#how')).to_contain_text('85 crabs saved in 63 taps, with 80.0 of 80 tide seconds to spare.')
            expect(q('#card li')).to_have_count(8)
            expect(q('#card li.ace')).to_have_count(8)
            assert [r['taps'] for r in p.evaluate("JSON.parse(localStorage.getItem('%s'))"%KEY)]==[len(m) for m in path]
            snap('end')
        q('#advance').click()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#undo')).to_be_disabled()
    expect(q('#card')).to_be_hidden()
    # Best results survive a reload.
    p.reload()
    expect(q('#last')).to_have_text('Your best here: 5 taps, 10.0 s to spare.')
    # With storage blocked, as an itch.io iframe can be, the game still plays and simply forgets.
    p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})")
    p.reload()
    expect(q('#last')).to_have_text('')
    for a in path[0]:play(a)
    expect(q('#advance')).to_be_visible()
    q('#reset').click()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#undo')).to_be_disabled()
    assert p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
