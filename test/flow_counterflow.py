from playwright.sync_api import expect
import csv


def run(p,narrow,snap,out):
    node=p.locator
    def click(q):
        node(q).click()
    def capture(name,kind='profile'):
        p.evaluate('document.fonts.ready')
        p.evaluate('scrollTo(0,0)')
        regions={'title':'#title','headline':'#summary','controls':'#controls','export':'#export'}
        if kind=='profile':
            regions.update({'chart':'#chart','legend':'.legend','point':'#reading','sidebar':'aside','change':'#change','offset':'#number','switch':'#units','compare':'#compareTab','cursor':'#cursor','to':'#to'})
        if kind=='compare':
            regions.update({'matches':'#count','scope':'#scope','ranking':'#ranking','cutoff':'#band','floor':'#floor','reset':'#reset','to':'#to'})
        if kind=='guide':
            regions={'title':'#title','source':'#series','notes':'.story'}
        snap(name,regions)
    def export(n):
        with p.expect_download() as info:
            click('#export')
        assert info.value.suggested_filename.startswith('counterflow-')
        rows=list(csv.DictReader(info.value.path().read_text(encoding='utf8').splitlines()))
        assert len(rows)==n
        return rows
    expect(p).to_have_title('Counterflow · Age profiles')
    expect(node('#title')).to_contain_text('Thailand')
    expect(node('#economy option')).to_have_count(217)
    expect(node('#chart polyline')).to_have_count(3)
    expect(node('#to option[value="2000"]')).to_be_disabled()
    expect(node('#number')).to_have_text('14.22')
    expect(node('#change')).to_contain_text('−14.36')
    expect(node('#change')).to_contain_text('−0.14')
    expect(node('#reading')).to_contain_text('39.49')
    expect(node('#scale')).to_contain_text('15–64')
    capture('home')
    node('#cursor').press('Home')
    expect(node('#reading')).to_contain_text('2000')
    expect(node('#reading')).to_contain_text('43.88')
    capture('start')
    node('#cursor').press('End')
    expect(node('#reading')).to_contain_text('2025')
    expect(node('#reading')).to_contain_text('23.02')
    capture('finish')
    click('[data-scale="count"]')
    expect(node('#scale')).to_contain_text('millions')
    expect(node('#change')).to_contain_text('+7.62')
    expect(node('#change')).to_contain_text('−5.04')
    expect(node('#summary')).to_contain_text('2,578,273')
    capture('counts')
    profile=export(26)
    assert profile[0]['people_15_64']=='43791011'
    assert profile[-1]['people_65_plus']=='11471655'
    for row in profile:
        num=int(row['people_0_14'])+int(row['people_65_plus'])
        assert abs(100*num/int(row['people_15_64'])-float(row['combined_per_100_15_64']))<1e-8
    click('#seeOthers')
    expect(node('#count')).to_contain_text('6 of 154')
    expect(node('#scope')).to_contain_text('5 had')
    expect(node('#ranking .match')).to_have_count(5)
    capture('compare','compare')
    baseline=export(154)
    assert len([r for r in baseline if r['within_tolerance']=='1'])==6
    assert {r['economy_code'] for r in baseline if r['aging_offset_at_least_5']=='1'}=={'THA','TTO','PRK','SGP','NOR'}
    node('#band').select_option('1')
    expect(node('#ranking .match')).to_have_count(4)
    capture('strict','compare')
    node('#band').select_option('3')
    expect(node('#ranking tbody tr')).to_have_count(12)
    expect(node('#ranking .match')).to_have_count(10)
    node('#band').select_option('2')
    node('#floor').select_option('0')
    expect(node('#count')).to_contain_text('13 of 217')
    rows=export(217)
    assert all(r['population_floor']=='0' for r in rows)
    node('#floor').select_option('1000000')
    node('#to').select_option('2023')
    expect(node('#count')).to_contain_text('10 of 154')
    expect(node('#scope')).to_contain_text('7 had')
    expect(node('#caveat')).to_contain_text('before')
    capture('past','compare')
    click('[data-code="THA"]')
    expect(node('#to')).to_have_value('2023')
    expect(node('#number')).to_have_text('12.17')
    expect(node('#summary')).to_contain_text('1.42')
    capture('earlier')
    click('#compareTab')
    click('#reset')
    assert export(154)==baseline
    click('[data-code="COD"]')
    expect(node('#number')).to_have_text('0.00')
    expect(node('#title')).to_contain_text('Congo')
    node('#economy').select_option('TTO')
    expect(node('#title')).to_contain_text('Trinidad and Tobago')
    expect(node('#number')).to_have_text('11.47')
    node('#economy').select_option('THA')
    node('#from').select_option('1995')
    node('#to').select_option('2020')
    expect(node('#from option[value="2020"]')).to_be_disabled()
    expect(node('#to option[value="1995"]')).to_have_count(0)
    square=node('#cursor').bounding_box()
    pos={'x':square['width']*.5,'y':20}
    if narrow:node('#cursor').tap(position=pos)
    else:node('#cursor').click(position=pos)
    assert int(node('#cursor').input_value()) in (2007,2008)
    node('#to').select_option('1996')
    expect(node('#reading')).to_contain_text('1996')
    expect(node('#chart polyline.child')).to_have_count(1)
    capture('adjacent')
    click('#methodsTab')
    expect(node('#export')).to_be_hidden()
    expect(node('#series a')).to_have_count(4)
    expect(node('#guide')).to_contain_text('December 16, 2026')
    capture('method','guide')
    href=node('#guide a[href="counterflow.pdf"]').evaluate('(a) => a.href')
    pdf=p.request.get(href)
    assert pdf.ok and pdf.body().startswith(b'%PDF-') and len(pdf.body())>25000
    click('#compareTab')
    click('#reset')
    click('[data-code="THA"]')
    expect(node('#number')).to_have_text('14.22')
