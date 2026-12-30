import json
from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    path=[[0, 2, 1, 2], [1, 0, 2, 2], [2, 1, 0, 2], [0, 1, 2, 0], [1, 2, 0, 0, 0], [1, 0, 0, 2, 0], [0, 0, 0, 0, 2], [0, 0, 0, 0, 1, 0]]
    last=len(path)-1
    def play(a):
        b=q('[data-a="%s"]'%a)
        expect(b).to_be_enabled()
        if narrow:b.tap()
        else:p.keyboard.press(str(a+1))
    def phase(name):
        expect(q('body')).to_have_attribute('data-phase',name)
    def targets():
        for b in q('button:visible').all():assert b.bounding_box()['height']>=44, b.inner_text()
    expect(q('svg')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#stages li')).to_have_count(8)
    expect(q('#stages .done')).to_have_count(0)
    snap('step1')
    if narrow:play(path[0][0])
    else:
        # Activating a button keeps the keyboard on that jump; number keys leave focus where it was.
        q('[data-a="0"]').focus()
        p.keyboard.press('Enter')
    expect(q('[data-a="0"]')).to_be_focused()
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    for level,moves in enumerate(path):
        expect(q('#level')).to_have_text('%02d / 08'%(level+1))
        if level==3:
            # The weathervane stage: switch the wind, hit a thorn, read why, then start over.
            snap('stage4')
            play(0)
            play(1)
            expect(q('[data-a="0"]')).to_contain_text('Hop 2')
            expect(q('[data-a="2"]')).to_contain_text('Soar 4')
            expect(q('#status')).to_contain_text('Tailwind')
            targets()
            snap('wind')
            play(0)
            phase('retry')
            expect(q('#status')).to_contain_text('thorn on branch 5')
            expect(q('#again')).to_be_focused()
            snap('lost')
            if narrow:q('#again').tap()
            else:
                p.keyboard.press('z')
                phase('play')
                p.keyboard.press('r')
            expect(q('#undo')).to_be_disabled()
            expect(q('[data-a="0"]')).to_contain_text('Hop 1')
        if level==4:
            # A slower clear earns a tick; flying it again in the fewest jumps upgrades it to a star.
            for a in [0, 0, 2, 0, 0, 0]:play(a)
            phase('clear')
            expect(q('#status')).to_contain_text('best possible is 5')
            expect(q('#stages .now')).to_have_text('5✓')
            q('#reset').click()
            phase('play')
        if level==5:
            # The stage reached and the best results survive a reload.
            p.reload()
            expect(q('#level')).to_have_text('06 / 08')
            expect(q('#stages .star')).to_have_count(5)
        if level==last:snap('stage8')
        for i,a in enumerate(moves):
            play(a)
            if level==1 and i==len(moves)//2-1:snap('step2')
        expect(q('#advance')).to_be_visible()
        expect(q('#advance')).to_be_focused()
        expect(q('#status')).to_contain_text('perfect flight')
        expect(q('#stages .now')).to_have_text('%d★'%(level+1))
        if level==2:snap('step3')
        if level==last:
            phase('done')
            expect(q('#status')).to_contain_text('All 8 stages complete')
            expect(q('#meter')).to_contain_text('37 jumps in all')
            expect(q('#stages .star')).to_have_count(8)
            expect(q('#advance')).to_contain_text('Play again')
            targets()
            snap('end')
        if narrow or level%2:q('#advance').click()
        else:p.keyboard.press('Enter')
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#undo')).to_be_disabled()
    p.reload()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#stages .star')).to_have_count(8)
    saved=json.loads(p.evaluate("localStorage.getItem('winterlabs:sparrow-switch:v1')"))
    assert saved=={'best':[4,4,4,4,5,5,5,6],'at':0}, saved
    # With storage blocked, as inside some embeds, the game still plays and nothing is thrown.
    blocked=p.context.new_page()
    thrown=[]
    blocked.on('pageerror',lambda e:thrown.append(str(e)))
    blocked.add_init_script("for(const k of['getItem','setItem'])Storage.prototype[k]=()=>{throw new DOMException('blocked','SecurityError')}")
    blocked.goto(p.url)
    expect(blocked.locator('#stages .done')).to_have_count(0)
    blocked.locator('[data-a="0"]').click()
    expect(blocked.locator('#undo')).to_be_enabled()
    assert not thrown, thrown
    blocked.close()
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
