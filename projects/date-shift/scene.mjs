const MONTHS=['January','February','','','','','','','','','','December']
function scene(s){
 const {stops=[],done=[],shut=[]}=s
 const m=MONTHS[s.m]
 const off=new Date(Date.UTC(2026,s.m,1)).getUTCDay()
 const days=new Date(Date.UTC(2026,s.m+1,0)).getUTCDate()
 const rows=Array.from({length:days+off},(_,i)=>{
 const n=i-off+1
 // Errands are ringed (stop), ticked once visited (done) or flagged when passed (miss); closed dates are shaded (shut).
 const marks=(stops.includes(n)?(n<s.d?' miss':' stop'):'')+(done.includes(n)?' done':'')+(shut.includes(n)?' shut':'')
 return '<b class="'+(s.d===n?'today ': '')+(n===s.goal?'target ': '')+(s.locked.includes(n)?'off':'')+marks+'">'+(n<1?'':n)+'</b>'
 }).join('')
 const key=[stops.length+done.length&&'Ringed dates are errands: stop on each one before the target.',shut.length&&'Shaded dates are closed: Day skips them, Week can land on them.'].filter(Boolean)
 return '<h2>'+m+' 2026</h2><div class="page">'+[...'SMTWTFS'].map(d=>'<i>'+d+'</i>').join('')+rows+'</div>'+(key.length?'<div class="key">'+key.join(' ')+'</div>':'')
}
// The same page in words, for screen readers.
function caption(s){
 const {stops=[],shut=[]}=s
 const list=(label,a)=>a.length?' '+label+': '+a.join(', ')+'.':''
 return MONTHS[s.m]+' 2026. Today '+s.d+', target '+s.goal+'.'+list('Crossed out',s.locked)+list('Errands',stops)+list('Closed',shut)
}
// End screen: one row per month, one column per pass. run[stage] is the slip count; a dot marks a clean stage.
function planner(run,months){
 const names=[...new Set(months)],cell=v=>v?'<b>'+v+'</b>':'<b class="clean">'+(v===0?'●':'–')+'</b>'
 const rows=names.map((m,r)=>'<b>'+MONTHS[m]+'</b>'+['Dates','Errands','Closed'].map((_,c)=>cell(run[c*names.length+r])).join('')).join('')
 return '<h2>2026 planner</h2><div class="page plan"><i></i><i>Dates</i><i>Errands</i><i>Closed</i>'+rows+'</div><div class="key">● solved clean. A number counts slips: undos and dead ends.</div>'
}

export {scene,caption,planner}
