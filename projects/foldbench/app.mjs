import {validate,defaults,layout,shrink,sheet} from './geometry.mjs'
import {colors,renderer} from './paper.mjs'
const $=id=>document.getElementById(id)
const draw=renderer($('tray'))
let color=0,model=true,design
function slide(el){el.style.setProperty('--percent',(el.value-el.min)/(el.max-el.min)*100+'%')}
function render(reset=false){
 slide($('height'));slide($('fold'))
 $('value').textContent=$('height').value+' mm'
 const s={width:$('width').valueAsNumber,depth:$('depth').valueAsNumber,height:+$('height').value,paper:$('paper').value}
 const ok=validate(s),fit=ok&&layout(s)
 $('check').classList.toggle('bad',!fit.fits)
 $('scale').hidden=!ok||fit.fits
 $('print').disabled=$('save').disabled=!fit.fits
 $('result').textContent=!ok?'Check the size':fit.fits?'Fits on one sheet':'Too big for '+s.paper
 $('model').setAttribute('aria-pressed',model)
 $('flat').setAttribute('aria-pressed',!model)
 $('tray').hidden=$('folding').hidden=!model
 $('paperView').hidden=$('instructions').hidden=model
 $('label').textContent=ok?'Net '+fit.a+' × '+fit.b+' mm':'Use 20–500 mm'
 $('bounds').textContent=ok?s.paper+' · '+fit.sw+' × '+fit.sh+' mm':'Whole numbers only'
 $('printable').innerHTML=fit.fits?sheet(s):''
 $('size').textContent=fit.fits?'@page{size:'+fit.sw+'mm '+fit.sh+'mm;margin:0}':''
 $('mini').innerHTML=ok?sheet(s,true):''
 $('paperView').innerHTML=ok?(fit.fits?sheet(s):sheet(s,true)):'Enter a valid size'
 $('instructions').textContent=fit.fits?'Solid lines cut · Dashed lines fold':'Preview only · Check the sheet size'
 if(ok){design=s;draw(s,+$('fold').value/100,color,reset)}
 Array.from($('colors').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===color)))
}
function update(s,reset=false){for(const [key,value] of Object.entries(s))$(key).value=value;render(reset)}
;['Marigold','Persimmon','Sage','Lilac','Kraft'].forEach((name,index)=>{
 const b=document.createElement('button')
 b.style.setProperty('--color',colors[index]);b.title=name;b.setAttribute('aria-label',name)
 b.onclick=()=>{color=index;render()};$('colors').append(b)
})
for(const key of ['width','depth','height','fold','paper'])$(key).oninput=()=>render()
$('help').onclick=()=>$('guide').showModal()
$('scale').onclick=()=>update(shrink(design))
$('reset').onclick=()=>{color=0;model=true;$('fold').value=93;update(defaults,true)}
$('model').onclick=()=>{model=true;render()}
$('flat').onclick=()=>{model=false;render()}
$('save').onclick=()=>{
 const url=URL.createObjectURL(new Blob([sheet(design)],{type:'image/svg+xml'}))
 const a=document.createElement('a');a.download='foldbench-'+design.width+'x'+design.depth+'x'+design.height+'.svg';a.href=url;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
$('print').onclick=()=>{if(!$('print').disabled)window.print()}
render()
