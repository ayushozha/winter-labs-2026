def run(p,narrow,snap,out):
    e=p.locator
    e('#explorer').wait_for(state='visible',timeout=20000)
    p.evaluate("document.fonts.ready")
    assert e('#map .tile').count()==997
    def take(label):
        p.wait_for_timeout(300)
        snap(label,{'map':'#map','legend':'.legend','budget':'#budget','compare':'#compare','cell':'#focus','model':'#model','explorer':'#explorer','big':'#review'})
    assert e('#cell').inner_text()=='Square 21·24'
    assert e('#bars .active output').inner_text()=='5.11'
    assert e('#values strong').last.inner_text()=='3.92 pp'
    take('open')
    e('#map').focus()
    p.keyboard.press('ArrowRight')
    assert e('#cell').inner_text()=='Square 22·24'
    e('#map .tile[data-idx="769"]').click()
    clicked=e('#cell').inner_text()
    e('#next').click()
    assert e('#cell').inner_text()!=clicked
    e('#prev').click()
    assert e('#cell').inner_text()==clicked
    e('#samples summary').click()
    assert len(e('#draws').inner_text().split(' · '))==5
    take('picked')
    e('#samples summary').click()
    e('#review').click()
    assert e('#values strong').last.inner_text()!='3.92 pp'
    p.evaluate('scrollTo(0,0)')
    take('review')
    e('#model').select_option('0')
    assert e('#bars .active output').inner_text()=='9.07'
    take('naive')
    e('#model').select_option('2')
    assert e('#bars .active output').inner_text()=='5.59'
    e('#model').select_option('3')
    e('#layer button[value="first"]').click()
    assert 'Estimated' in e('#units').inner_text()
    take('predicted')
    e('#layer button[value="truth"]').click()
    assert e('#model').is_disabled()
    take('complete')
    e('#layer button[value="avg"]').click()
    e('#budget button[value="10"]').click()
    assert e('#bars .active output').inner_text()=='3.99'
    e('#budget button[value="15"]').click()
    assert e('#bars .active output').inner_text()=='3.26'
    p.evaluate('scrollTo(0,0)')
    take('fifteen')
    with p.expect_download() as download:
        e('#export').click()
    f=download.value
    assert f.suggested_filename=='grovefold-15-spatial.csv'
    assert len(f.path().read_text().splitlines())==998
    e('#method details summary').first.click()
    assert e('#bandRows tr').count()==5
    p.get_by_text('What the study leaves out').click()
    assert '5,753' in e('#exclusions').inner_text()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
