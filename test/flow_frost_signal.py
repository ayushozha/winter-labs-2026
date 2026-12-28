"""Touch and keyboard controls, pause states, score, recovery and rendered art."""
from playwright.sync_api import expect

def run(p,narrow,snap,out):
    q=p.locator
    def phase(name):
        expect(q("#scene")).to_have_attribute("data-phase",name,timeout=9500)
    def check_bounds():
        assert p.evaluate("""() => ['#pause','#sound','#points','#chain','#launch'].every(s=>{
          const r=document.querySelector(s).getBoundingClientRect()
          return r.x>=-1&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1
        })""")
    expect(p).to_have_title("Spout Scout")
    phase('ready')
    check_bounds()
    expect(q('#ledger')).to_have_text("0 / 12")
    expect(q('#lives')).to_have_attribute("aria-label","3 lives")
    snap('start',{'action':'#launch','sound':'#sound','pause':'#pause'})
    q('#sound').click()
    expect(q('#sound')).to_have_attribute('aria-label','Enable sound')
    p.keyboard.down("Space")
    phase("aim")
    p.keyboard.press("Escape")
    p.keyboard.up("Space")
    phase("paused")
    expect(q("#again")).to_have_text("Resume")
    q("#taps").click()
    expect(q("#taps")).to_have_text("Aim in two taps")
    snap("options",{"resume":"#again"})
    q("#again").click()
    phase("ready")
    x=p.viewport_size["width"]*.5
    y=p.viewport_size["height"]*.61
    tap=p.touchscreen.tap if narrow else p.mouse.click
    tap(x,y)
    phase("aim")
    snap("aiming")
    # Use the same public cue a player sees, with no direct access to game state.
    p.evaluate("""() => new Promise((resolve,reject)=>{
      const scene=document.querySelector('#scene'),btn=document.querySelector('#launch')
      const timer=setTimeout(()=>reject(Error('No bullseye cue')),12000)
      function fire(){
        if(btn.dataset.hit==='bull'){
          clearTimeout(timer)
          scene.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}))
          scene.dispatchEvent(new KeyboardEvent('keyup',{code:'Space',bubbles:true}))
          resolve()
        }else requestAnimationFrame(fire)
      } fire()
    })""")
    expect(q('#ledger')).to_have_text('1 / 12',timeout=9000)
    expect(q('#points')).to_have_text('0150')
    phase('ready')
    snap('first-light',{'level':'#ledger','score':'#points'})
    for i in range(3):
        tap(x,y)
        tap(x,y)
        phase("ready" if i<2 else "lost")
    expect(q('h2')).to_have_text('Back to shore')
    expect(q('#detail')).to_contain_text('150 points')
    snap('back-to-shore')
    q('#again').click()
    phase("ready")
    expect(q("#points")).to_have_text('0000')
    expect(q('#lives')).to_have_attribute('aria-label','3 lives')
    q("#pause").click()
    q("#restart").click()
    phase("ready")
    check_bounds()
