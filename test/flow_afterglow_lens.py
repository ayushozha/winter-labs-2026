from playwright.sync_api import expect
from datetime import datetime,timedelta,timezone
import struct

def run(p,narrow,snap,out):
    p.set_default_timeout(30000)
    start=datetime(2027,1,1,5,0,tzinfo=timezone.utc)
    p.clock.install(time=start)
    p.reload()
    p.clock.pause_at(start+timedelta(minutes=6))
    main=p.locator('main')
    shoot=p.locator('#shutter')
    stage=p.locator('#sky')
    def mode(s):expect(main).to_have_attribute('data-mode',s)
    expect(p).to_have_title('Afterglow Lens')
    expect(shoot).to_be_enabled()
    p.locator('#help').click()
    mode('help')
    p.locator('#slow').uncheck()
    p.locator('#restart').click()
    mode('sky')
    snap('finder',{'sky':'#sky','button':'#shutter','prompt':'#target'})
    p.locator('#sound').click()
    expect(p.locator('#sound')).to_have_attribute('aria-pressed','false')
    W,H=p.viewport_size['width'],p.viewport_size['height']
    def aim(x,y):
        if W<H:x,y=.5+(x-.5)*.86,.42+(y-.35)*1.37
        if narrow:p.touchscreen.tap(x*W,y*H)
        else:
            p.mouse.move(x*W-4,y*H)
            p.mouse.down()
            p.mouse.move(x*W,y*H)
            p.mouse.up()
    aim(.84,.76)
    shoot.click()
    mode('review')
    expect(p.locator('#score')).to_have_text('0 / 100')
    expect(p.locator('#keep')).to_be_disabled()
    p.locator('#retry').click()
    p.locator('#sound').click()
    for i,(x,y,name) in enumerate([(.334,.329,'Amber bloom'),(.665,.385,'Rose ring'),(.465,.293,'Mint willow')]):
        mode('sky')
        expect(p.locator('#target')).to_have_text(name)
        if i:p.clock.fast_forward(2400)
        aim(x,y)
        if i==1:
            snap('rose',{'sky':'#sky','prompt':'#prompt'})
            stage.focus()
            p.keyboard.press('ArrowRight')
            p.keyboard.press('ArrowLeft')
            p.keyboard.press('Space')
        else:shoot.click()
        mode('review')
        expect(p.locator('#keep')).to_be_enabled()
        assert int(p.locator('#score').inner_text().split(' / ')[0])>=97
        if i==2:snap('willow',{'photo':'#image','caption':'#caption'})
        p.locator('#keep').click()
    mode('album')
    assert int(p.locator('#total').inner_text().split(' / ')[0])>=293
    snap('album',{'strip':'#strip','save':'#save'})
    with p.expect_download(timeout=30000) as download:p.locator('#save').click()
    item=download.value
    assert item.suggested_filename=='Afterglow-Lens.png'
    image=item.path().read_bytes()
    assert image[:8]==b'\x89PNG\r\n\x1a\n'
    assert struct.unpack('>II',image[16:24])==(2256,970)
    assert len(image)>100000
    p.locator('#again').click()
    mode('sky')
    expect(p.locator('#target')).to_have_text('Amber bloom')
    p.clock.resume()
