"""Offline UI checks with deterministic in-memory audio. Never open a real microphone."""
from io import BytesIO
from math import exp, sin, tau
from struct import pack
import wave
from playwright.sync_api import expect


def fixture(volume=.29, pitch=1190, rate=12000, delay=0):
    buf=BytesIO()
    with wave.open(buf,'wb') as wav:
        wav.setparams((1,2,rate,0,'NONE','NONE'))
        data=bytearray()
        for i in range(2*rate):
            t=i/rate-delay
            y=0
            for hit in [.045,.215,.83,1]:
                u=t-hit
                if 0<u<.52:
                    y+=sin(tau*pitch*u)*min(1,u*150)*exp(-12*u)
            data+=pack('<h',round(32766*volume*y))
        wav.writeframes(data)
    return {'name':'example.wav','mimeType':'audio/wav','buffer':buf.getvalue()}


def run(p,narrow,snap,out):
    storage_before=p.evaluate('[localStorage.length,sessionStorage.length]')
    el=p.locator
    click=lambda q:el(q).click()
    def upload(button,file):
        with p.expect_file_chooser() as chooser: click(button)
        chooser.value.set_files(file)
    def check(file):
        click('#guide')
        upload('#test',file)
    assert p.url.endswith('/chimeglass/')
    expect(p).to_have_title('Chimeglass · Sound monitor')
    expect(el('li')).to_have_count(3)
    expect(el('#mic')).to_have_text('Mic off')
    expect(el('#result')).to_have_text('Doorbell')
    snap('home',{'monitor':'#monitor','play':'#play','knock':'li:nth-child(2) .preview','teach':'#teach','guide':'#guide'})
    click('#play');expect(el('#play')).to_have_text('Stop sample')
    click('#play');expect(el('#play')).to_have_text('Play sample')
    click('li:nth-child(2) .preview')
    expect(el('#result')).to_have_text('Knock')
    snap('knock',{'monitor':'#monitor','timer':'li:nth-child(3) .preview'})
    click('li:nth-child(3) .preview')
    expect(el('#result')).to_have_text('Timer')
    snap('timer',{'guide':'#guide'})
    click('#guide')
    expect(el('#info')).to_be_visible()
    snap('guide',{'dialog':'#info','check':'#practice'})
    click('#practice')
    expect(el('#result')).to_have_text('No clear match')
    snap('unknown',{'display':'#monitor','teach':'#teach'})
    click('#teach')
    snap('teach',{'name':'#label','dialog':'#lesson','choose':'#choose'})
    el('#label').fill('Washer')
    snap('named',{'choose':'#practiceLearn'})
    click('#practiceLearn')
    expect(el('#add')).to_be_enabled()
    expect(el('#mini')).to_be_visible()
    snap('example',{'dialog':'#lesson','add':'#add'})
    el('#label').fill('Knock')
    expect(el('#add')).to_be_disabled()
    el('#label').fill('Washer')
    click('#add')
    expect(el('li')).to_have_count(4)
    expect(el('#result')).to_have_text('Washer')
    expect(el('#play')).to_be_hidden()
    snap('learned',{'guide':'#guide','name':'#result'})
    click('#guide')
    snap('recheck',{'check':'#practice','dialog':'#info'})
    click('#practice')
    expect(el('#mode')).to_contain_text('Possible match')
    expect(el('#result')).to_have_text('Washer')
    snap('match',{'tag':'#mode','name':'#result','plot':'#graph'})
    check(fixture(volume=.10,rate=44100,delay=.11))
    expect(el('#result')).to_have_text('Washer')
    click('#listen')
    snap('consent',{'dialog':'#ask','allow':'#allow'})
    p.keyboard.press('Escape')
    expect(el('#ask')).to_be_hidden()
    check(fixture(volume=0))
    expect(el('#result')).to_have_text('Too quiet')
    check({'name':'bad.wav','mimeType':'audio/wav','buffer':b'invalid'})
    expect(el('#feedback')).to_contain_text('Could not read')
    click('li:last-child .remove')
    expect(el('li')).to_have_count(3)
    expect(el('#feedback')).to_contain_text('Removed Washer')
    click('#teach')
    upload('#choose',fixture())
    el('#label').fill('Washer')
    click('#add')
    check(fixture(volume=.1,rate=44100,delay=.11))
    expect(el('#result')).to_have_text('Washer')
    click('li:last-child .remove')
    # Microphone errors and a cancelled request that resolves late.
    p.evaluate("""() => {
      window.micTest={state:'decline',tracks:[]}
      const test=window.micTest
      Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>{
        if(test.state==='decline') throw new DOMException('no test access','NotAllowedError')
        const c=test.context=new AudioContext()
        const target=c.createMediaStreamDestination()
        const sound=c.createOscillator()
        sound.frequency.value=2890
        sound.connect(target)
        sound.start()
        await c.resume()
        const stream=target.stream
        test.tracks.push(stream.getAudioTracks()[0])
        if(test.state==='wait') await new Promise(r=>test.resume=r)
        return stream
      }})
    }""")
    click('#listen');click('#allow')
    expect(el('#feedback')).to_contain_text('declined')
    expect(el('#mic')).to_have_text('Mic off')
    p.evaluate("micTest.state='wait'")
    click('#listen');click('#allow')
    p.wait_for_function("!!micTest.resume")
    click('#listen')
    p.evaluate('micTest.resume()')
    p.wait_for_function("micTest.tracks[0].readyState==='ended'")
    p.evaluate('micTest.context.close()')
    p.evaluate("micTest.state='tone'")
    click('#teach');el('#label').fill('Example tone')
    click('#record')
    expect(el('#mic')).to_have_text('Mic on')
    expect(el('#add')).to_be_enabled(timeout=15000)
    expect(el('#mic')).to_have_text('Mic off')
    assert p.evaluate("micTest.tracks.at(-1).readyState==='ended'")
    p.evaluate('micTest.context.close()')
    click('#add')
    click('#listen');click('#allow')
    expect(el('#result')).to_have_text('Listening…')
    p.evaluate('window.scrollTo(0,0)')
    snap('listening',{'stop':'#listen'})
    expect(el('#result')).to_have_text('Example tone',timeout=15000)
    expect(el('#mode')).to_contain_text('Possible match')
    snap('live',{'stop':'#listen','name':'#result'})
    click('#listen')
    p.evaluate('window.scrollTo(0,0)')
    assert p.evaluate("micTest.tracks.every(t=>t.readyState==='ended')")
    p.evaluate('micTest.context.close()')
    expect(el('#mic')).to_have_text('Mic off')
    snap('stopped',{'mic':'#mic'})
    p.reload()
    expect(el('li')).to_have_count(3)
    assert p.evaluate('[localStorage.length,sessionStorage.length]')==storage_before
