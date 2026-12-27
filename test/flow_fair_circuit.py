from playwright.sync_api import expect
import csv


def run(p,narrow,snap,out):
    el = p.locator
    def click(q):
        el(q).click()
    def shot(name,fields=None):
        p.evaluate('scrollTo(0,0)')
        p.evaluate('document.fonts.ready')
        if not narrow and el('#edit').is_visible():
            el('#edit').evaluate('d=>d.scrollTop=0')
        snap(name,fields or {'score':'#score','draw':'#draw','shuffle':'#shuffle','board':'#tickets','csv':'#csv','passes':'#passes','requests':'#requests'})
    def export(draw):
        with p.expect_download() as info:
            click('#csv')
        assert info.value.suggested_filename=='fair-circuit-'+str(draw)+'.csv'
        with info.value.path().open(encoding='utf8') as handle:
            return list(csv.DictReader(handle))
    def ok(n):
        expect(el('#score')).to_have_text(f'{n} of {n} first choices')
        expect(el('#filled')).to_have_text(f'{2*n} seats filled')
        expect(el('#tickets .entry')).to_have_count(2*n)
        expect(el('#tickets .top')).to_have_count(n)
        expect(el('#printable .pass')).to_have_count(n)
    expect(p).to_have_title('Fair Circuit · Workshop rotations')
    ok(8)
    expect(el('#draw')).to_have_text('Draw 01')
    shot('eight')
    base=export(1)
    assert base[0]['round_1']=='Stargazing' and base[0]['round_2']=='Paper lab'
    click('#requests')
    expect(el('#block-3')).to_have_value('4')
    expect(el('#block-6')).to_have_value('0')
    shot('requests',{'editor':'#edit','add':'#add','apply':'#apply','mira':'#block-3','sage':'#block-6','fern':'#first-0'})
    el('#first-0').select_option('1')
    expect(el('#second-0')).to_have_value('0')
    click('#cancel')
    assert export(1)==base
    click('#shuffle')
    expect(el('#draw')).to_have_text('Draw 02')
    ok(8)
    shot('redraw')
    second=export(2)
    assert second[0]['round_1']=='Paper lab'
    assert all(row['preference_1']!=row['preference_2'] for row in second)
    click('#requests')
    click('#add')
    el('#name-8').fill('Echo')
    el('#first-8').select_option('2')
    el('#second-8').select_option('0')
    el('#block-8').select_option('2')
    shot('echo',{'editor':'#edit','alias':'#name-8','first':'#first-8','second':'#second-8','blocked':'#block-8','apply':'#apply'})
    click('#apply')
    expect(el('#reason')).to_have_text('Add 1 seat per round to cover 9 students.')
    expect(el('#passes')).to_be_disabled()
    expect(el('#csv')).to_be_disabled()
    expect(el('#printable')).to_be_empty()
    expect(el('#tickets')).to_be_empty()
    shot('short',{'reason':'#reason','change':'#change','empty':'#empty'})
    click('#change')
    shot('rooms',{'editor':'#edit','paper':'#seats-0','apply':'#apply'})
    el('#seats-0').fill('4')
    shot('extra',{'editor':'#edit','paper':'#seats-0','apply':'#apply'})
    click('#apply')
    ok(9)
    expect(el('#tickets .middle')).to_have_count(8)
    expect(el('#tickets .last')).to_have_count(1)
    shot('nine')
    rows=export(2)
    assert len(rows)==9
    assert all(row['round_1']!=row['round_2'] for row in rows)
    assert rows[3]['round_2']!='Stargazing' and rows[6]['round_1']!='Paper lab'
    assert rows[8]['round_1']=='Paper lab' and rows[8]['round_2']=='Plant press'
    assert rows[5]['preference_1']=='3'
    click('#passes')
    expect(el('#cards .pass')).to_have_count(9)
    expect(el('#cards .pass').last).to_contain_text('Echo')
    shot('passes',{'dialog':'#preview','card':'#cards .pass:first-child','last':'#cards .pass:last-child','print':'#print'})
    p.evaluate('window.print=()=>window.hasPrinted=true')
    click('#print')
    assert p.evaluate('window.hasPrinted')
    p.emulate_media(media='print')
    expect(el('.app')).to_be_hidden()
    expect(el('#printable')).to_be_visible()
    if not narrow:
        shot('proof',{'card':'#printable .pass:first-child','last':'#printable .pass:last-child'})
        for kind in ['Letter','A4']:
            pdf=p.pdf(format=kind,print_background=True)
            assert pdf.startswith(b'%PDF') and len(pdf)>10000
            assert pdf.count(b'/Type /Page\n')==1
    p.emulate_media(media='screen')
    click('#requests')
    el('#name-0').fill('Echo')
    click('#apply')
    expect(el('#errors')).to_contain_text('distinct name')
    el('#name-0').fill('Fern')
    click('#remove-8')
    click('#apply')
    ok(8)
    click('#workshops')
    el('#name-0').fill('Ink room')
    click('#apply')
    expect(el('#tickets h3').first).to_have_text('Ink room')
    click('#reset')
    ok(8)
    assert export(1)==base
    click('#help')
    expect(el('#guide')).to_be_visible()
    click('#guide button')
    expect(el('#guide')).to_be_hidden()
