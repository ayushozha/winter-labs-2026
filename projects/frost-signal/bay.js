// All positions along the route use screen fractions. A turn never depends on pixel size.
globalThis.Bay = (() => {
  const pi=Math.PI, clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t
  const ease=t=>.5-.5*Math.cos(pi*clamp(t))
  const start=.208, coast=.76, span=.66, flight=.84, total=12
  const route=['First light','Blue Inlet','Pine Needle','Drift begins','Twin Peaks','Copper Point',
    'Starboard','Whale Road','Saltwind','Sleet Street','North Tip','Last light']
  function fresh(seed=1) {
    return {seed,phase:'ready',stage:0,time:0,age:0,charge:0,score:0,hearts:3,
      streak:0,bestStreak:0,perfect:0,tries:0,land:0,goal:0,hit:false,bull:false,
      points:0,extra:false,scroll:0,history:[]}
  }
  function spec(s) {
    const i=Math.min(total-1,s.stage)
    const base=[.727,.605,.804,.696,.569,.758,.62,.72,.55,.71,.632,.704][i]
    const center=base+(i ? Math.sin(s.seed*9.31+i*2.745)*.052:0)
    const drift=i<3?0:i<6?.05:i<9?.072:.086
    const radius=.087-i*.0035
    return {center,drift,radius,period:1.84-i*.055,rate:1.1+i*.135,phase:i+2.5*s.seed}
  }
  function goalAt(s,time) {
    const p=spec(s)
    return p.center+p.drift*Math.sin(time*p.rate+p.phase)
  }
  function predict(s) {
    const d=spec(s),q=(s.charge/d.period)%2
    const power=1-Math.abs(1-q)
    const land=start+.087+span*power, goal=goalAt(s,s.time+flight)
    const gap=Math.abs(land-goal), hit=gap<=d.radius
    return {land,goal,hit,bull:gap<=d.radius*.38, power}
  }
  function down(s) {
    if(s.phase!=='ready')return false
    s.phase='aim';s.charge=s.age=0
    return true
  }
  function release(s) {
    if(s.phase!=='aim')return false
    Object.assign(s,predict(s))
    s.tries++
    s.phase='leap';s.age=0
    return true
  }
  function cancel(s) {
    if(s.phase==='aim'){s.phase='ready';s.age=s.charge=0}
  }
  function step(s,dt,emit=()=>{}) {
    if(!Number.isFinite(dt)||dt<=0)return
    s.time+=dt;s.age+=dt
    if(s.phase==='aim')s.charge+=dt
    if(s.phase==='leap' && s.age>=flight) {
      s.phase='land';s.age-=flight;s.extra=false
      if(s.hit) {
        s.streak=s.bull?s.streak+1:0
        s.bestStreak=Math.max(s.bestStreak,s.streak)
        if(s.bull)s.perfect++
        s.points=100+(s.bull?50*Math.min(5,s.streak):0)
        s.score+=s.points
        if(s.streak && !(s.streak%3) && s.hearts<3){s.hearts++;s.extra=true}
        s.history.push({x:s.land,goal:s.goal,bull:s.bull})
        emit(s.bull?'perfect':'hit')
      } else {
        s.hearts--;s.streak=0;s.points=0
        emit('splash')
      }
    }
    if(s.phase==='land' && s.age>=.83) {
      s.age-=.83
      if(!s.hearts){s.phase='lost';emit('lost')}
      else if(s.hit && s.stage===total-1){s.phase='won';emit('won')}
      else s.phase='travel'
    }
    if(s.phase==='travel' && s.age>=.77) {
      if(s.hit){s.stage++;s.scroll+=s.land-start}
      s.phase='ready';s.age=0;s.charge=0
      emit('ready')
    }
  }
  function arc(x,q) {
    return [mix(start,x,q),-4*q*(1-q)*(.115+(x-start)*.212)]
  }
  return {fresh,spec,goalAt,predict,down,release,cancel,step,arc,mix,ease,clamp,
    start,coast,flight,total,route}
})()
