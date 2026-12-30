from playwright.sync_api import expect

KEY='winterlabs:apple-echo:v1'

def run(p,narrow,snap,out):
    q=p.locator
    path=[[0, 3], [1, 4, 2], [0, 2, 3, 4], [3, 3], [1, 0, 0], [1, 2, 2, 3], [4, 5, 0], [5, 1, 1, 4, 4]]
    def play(a):
        b=q('[data-a="%s"]'%a)
        expect(b).to_be_enabled()
        if narrow:b.tap()
        else:p.keyboard.press(str(a+1))
    def roomy():
        # every visible button is at least a 44 px tap target
        return p.evaluate("[...document.querySelectorAll('button,select')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44})")
    expect(q('svg')).to_be_visible()
    expect(q('#undo')).to_be_disabled()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#stages option')).to_have_count(8)
    expect(q('#stages option:not([disabled])')).to_have_count(1)
    expect(q('#marks')).to_have_text('········')
    snap('step1')
    play(path[0][0])
    q('#undo').click()
    expect(q('#undo')).to_be_disabled()
    play(path[0][0])
    q('#reset').click()
    expect(q('#undo')).to_be_disabled()
    for level,moves in enumerate(path):
        expect(q('#level')).to_have_text('0%d / 08'%(level+1))
        if level>2:snap('stage%d'%(level+1))
        if level==3:
            # the owl stage allows no spare taps: a wrong pair loses, says why, and Try again restarts
            play(0)
            expect(q('#note')).to_contain_text('flipped F and B')
            play(0)
            expect(q('#again')).to_be_focused()
            expect(q('#line')).to_have_text('No taps left: D still dark. Undo or try again.')
            assert roomy()
            q('#again').click()
            expect(q('#undo')).to_be_disabled()
            # tapping the tree in the picture works like its button; Z takes it back
            tree=q('#art [data-t="3"]').first
            if narrow:tree.tap()
            else:tree.click()
            expect(q('#line')).to_have_text('1 tap left · Lit trees A B D F · Owl on D')
            p.keyboard.press('z')
            expect(q('#undo')).to_be_disabled()
        if level==6:
            expect(q('[data-a="2"]')).to_be_disabled()
            expect(q('#art [data-t]')).to_have_count(6)
        for i,a in enumerate(moves):
            play(a)
            if level==1 and i==len(moves)//2-1:snap('step2')
            if level==7 and i==1:snap('stage8-play')
        expect(q('#advance')).to_be_visible()
        expect(q('#advance')).to_be_focused()
        expect(q('#note')).to_contain_text('the fewest possible' if level not in (1,2) else 'replay this stage')
        if level==7:
            expect(q('#summary')).to_contain_text('Dawn over the orchard: 6 of 8 stars, 26 taps in all (fewest possible 22).')
            expect(q('#rule')).to_be_hidden()
        else:
            expect(q('#summary')).to_be_hidden()
            expect(q('#rule')).to_be_visible()
        assert roomy()
        if level==2:snap('step3')
        if level==7:snap('end')
        if level==4 and not narrow:p.keyboard.press('Enter')
        else:q('#advance').click()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#undo')).to_be_disabled()
    expect(q('#summary')).to_be_hidden()
    expect(q('#marks')).to_have_text('★✓✓★★★★★')
    expect(q('#stages option:not([disabled])')).to_have_count(8)
    # best results survive a reload and unlock every stage in the stage menu
    assert p.evaluate("JSON.parse(localStorage.getItem('%s')).best.join()"%KEY)=='2,3,4,2,3,4,3,5'
    p.reload()
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#stages option').nth(1)).to_have_text('Stage 2 ✓')
    expect(q('#stages option').nth(7)).to_have_text('Stage 8 ★')
    q('#stages').select_option('1')
    expect(q('#level')).to_have_text('02 / 08')
    expect(q('#note')).to_contain_text('Your best: 3 taps. Fewest possible: 1.')
    play(5)
    expect(q('#note')).to_contain_text('Solved in 1 tap, the fewest possible')
    expect(q('#stages option').nth(1)).to_have_text('Stage 2 ★')
    expect(q('#marks')).to_have_text('★★✓★★★★★')
    q('#advance').click()
    expect(q('#level')).to_have_text('03 / 08')
    q('#stages').select_option('0')
    expect(q('#level')).to_have_text('01 / 08')
    expect(q('#undo')).to_be_disabled()
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
