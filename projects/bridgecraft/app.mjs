import {bridge, contours, pathData, fileFor} from './stencil.mjs'
const $ = id => document.getElementById(id)
const W = 1440, H = 672
const canvas = document.createElement('canvas')
canvas.width = W
canvas.height = H
const ctx = canvas.getContext('2d',{willReadFrequently:true})
const directions = ['auto','vertical','horizontal']
const views = ['stencil','ink']
const controls = ['width','weight']
let mode = 'stencil', direction = 'auto', raster, maskKey, file, fileName
let ready = false, pending = 0

function glyphs(text,font) {
  const family = font === 'Anton' ? '400 470px Anton' : '900 470px Inter'
  ctx.font = family
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  const letters = [...text].map(c => {
    const metrics = ctx.measureText(c)
    return {c, left:metrics.actualBoundingBoxLeft, top:metrics.actualBoundingBoxAscent,
      bottom:metrics.actualBoundingBoxDescent,
      width:c === ' ' ? 130 : metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight}
  })
  const gap = 18
  const width = letters.reduce((s,l) => s+l.width+gap,-gap)
  const top = Math.max(...letters.map(l=>l.top)), bottom = Math.max(...letters.map(l=>l.bottom))
  const factor = Math.min(W*.918 / width, H*.81 / (top+bottom))
  ctx.clearRect(0,0,W,H)
  ctx.save()
  ctx.translate((W-factor*width)/2, (H+(top-bottom)*factor)/2)
  ctx.scale(factor,factor)
  let x = 0
  for (const l of letters) {
    ctx.fillText(l.c,x + l.left,0)
    x += l.width + gap
  }
  ctx.restore()
  const pixels = ctx.getImageData(0,0,W,H).data
  const mask = new Uint8Array(W*H)
  for(let i=0;i<mask.length;i++) mask[i] = pixels[i*4+3] >= 128 ? 1 : 0
  return mask
}

function radio(options,selected) {
  options.forEach(id => $(id).setAttribute('aria-pressed',String(id === selected)))
}
function status(message,problem=false) {
  $('status').classList.toggle('issue',problem)
  $('status').querySelector('span').textContent = message
}
function draw() {
  cancelAnimationFrame(pending)
  if (!ready) return
  const text = $('word').value.trim()
  const font = $('font').value, mm = +$('width').value
  const enabled = $('on').checked
  const preview = mode === 'ink'
  $('bench').classList.toggle('printing',preview)
  $('measure').textContent = mm + ' mm'
  $('length').textContent = $('word').value.length + ' / 9'
  for (const key of controls) {
    const field = $(key)
    field.style.setProperty('--level',(field.value-field.min)/(field.max-field.min)*100+'%')
    field.setAttribute('aria-valuetext',field.value+' millimeters')
  }
  radio(directions,direction)
  radio(views,mode)
  for(const id of [...directions,'weight','weightValue']) $(id).disabled = !enabled
  $('save').disabled = $('print').disabled = !text
  if (!text) {
    $('cut').removeAttribute('d')
    $('loose').removeAttribute('d')
    $('printed').querySelector('path').removeAttribute('d')
    $('art').setAttribute('aria-label','Empty paper')
    status('Enter letters or numbers to begin.',true)
    return
  }
  const key = text + '/' + font
  if (key !== maskKey) {
    raster = glyphs(text,font)
    maskKey = key
  }
  const depth = Math.max(1,Math.round(+$('weight').value / mm * W))
  const {cuts,ink,before,loose} = bridge(raster,W,H,depth,direction,enabled)
  const path = pathData(contours(cuts,W,H))
  $('cut').setAttribute('d',preview && loose ? pathData(contours(ink,W,H)) : path)
  if (loose && !preview) {
    const highlight = ink.map((v,i)=>v && !cuts[i] ? 1 : 0)
    $('loose').setAttribute('d',pathData(contours(highlight,W,H)))
  } else $('loose').removeAttribute('d')
  $('art').setAttribute('aria-label',text + (preview ? ', ink preview' : ', stencil') + ' with ' + loose + ' loose islands.')
  $('printed').querySelector('path').setAttribute('d',path)
  $('printed').setAttribute('width',mm+'mm')
  $('printed').setAttribute('height',(mm*H/W).toFixed(3)+'mm')
  if (loose) status(loose + (loose===1?' loose island':' loose islands') + (preview?' lost in print':''),true)
  else if (!before) status('No islands to attach')
  else status(before===1 ? '1 island attached' : 'All ' + before + ' islands attached')
  file = fileFor(path,W,H,mm)
  fileName = 'bridgecraft-' + text.toLowerCase().replace(/ /g,'-') + '-' + mm + 'mm.svg'
}
function schedule() {
  cancelAnimationFrame(pending)
  pending = requestAnimationFrame(draw)
}
for (const id of views) $(id).onclick = () => {mode = id; draw()}
for (const id of directions) $(id).onclick = () => {direction = id; draw()}
for (const key of controls) {
  const slider = $(key), number = $(key + 'Value')
  slider.oninput = () => {number.value = slider.value; schedule()}
  number.onchange = () => {
    if (number.value) slider.value = number.value
    number.value = slider.value
    draw()
  }
  number.onkeydown = e => { if (e.key === 'Enter') number.blur() }
}
$('word').oninput = () => {
  const input = $('word'), raw = input.value.toUpperCase()
  const index = input.selectionStart
  const filtered = raw.replace(/[^A-Z0-9 ]/g,'').slice(0,9)
  const delta = raw.length-filtered.length
  input.value = filtered
  input.setSelectionRange(Math.max(0,index-delta),Math.max(0,index-delta))
  $('notice').textContent = filtered === raw ? '' : 'Use letters A–Z, digits or spaces.'
  schedule()
}
$('font').onchange = draw
$('on').onchange = draw
$('reset').onclick = () => {
  $('on').checked = true
  $('word').value = 'BLOOM'
  $('notice').textContent = ''
  $('font').value = 'Anton'
  for (const key of controls) $(key + 'Value').value = $(key).value = $(key).defaultValue
  mode = 'stencil'
  direction = 'auto'
  draw()
}
$('help').onclick = () => $('guide').showModal()
$('print').onclick = () => {draw(); if (!$('print').disabled) window.print()}
$('save').onclick = () => {
  draw()
  if ($('save').disabled) return
  const a = document.createElement('a')
  a.download = fileName
  a.href = URL.createObjectURL(new Blob([file],{type:'image/svg+xml'}))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href),30000)
}
$('save').disabled = $('print').disabled = true
Promise.all([document.fonts.load('400 100px Anton'),document.fonts.load('900 100px Inter')])
  .then(() => {ready = true; draw()})
  .catch(() => status('Could not prepare the fonts. Reload to try again.',true))
