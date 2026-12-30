function scene(s){
 const m=['January','February','','','','','','','','','','December'][s.m]
 const off=new Date(Date.UTC(2026,s.m,1)).getUTCDay()
 const days=new Date(Date.UTC(2026,s.m+1,0)).getUTCDate()
 const rows=Array.from({length:days+off},(_,i)=>{
 const n=i-off+1
 return '<b class="'+(s.d===n?'today ': '')+(n===s.goal?'target ': '')+(s.locked.includes(n)?'off':'')+'">'+(n<1?'':n)+'</b>'
 }).join('')
 return '<h2>'+m+' 2026</h2><div class="page">'+[...'SMTWTFS'].map(d=>'<i>'+d+'</i>').join('')+rows+'</div>'
}

export {scene}
