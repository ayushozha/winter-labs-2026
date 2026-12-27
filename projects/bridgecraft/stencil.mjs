// A one means a hole in the paper. A zero means material that remains.
export function islands(mask, width, height) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 3 || height < 3 ||
      width * height !== mask.length || mask[0] !== 0) throw Error('A padded raster is required.')
  const labels = new Int32Array(mask.length)
  const queue = new Int32Array(mask.length)
  const parts = []
  let id = 0
  for (let p = 0; p < mask.length; p++) {
    if (mask[p] || labels[p]) continue
    labels[p] = ++id
    queue[0] = p
    let lo = width, hi = 0, top = height, bottom = 0, length = 1
    for (let i = 0; i < length; i++) {
      const at = queue[i], x = at % width, y = (at / width) | 0
      if (x < lo) lo = x
      if (x > hi) hi = x
      if (y < top) top = y
      if (y > bottom) bottom = y
      for (let d = 0; d < 4; d++) {
        if ((d === 0 && !x) || (d === 1 && x === width - 1)) continue
        const q = at + (d === 0 ? -1 : d === 1 ? 1 : d === 2 ? -width : width)
        if (q >= 0 && q < mask.length && !mask[q] && !labels[q]) {
          labels[q] = id
          queue[length++] = q
        }
      }
    }
    if (id === 1) continue
    if (!lo || !top || hi === width-1 || bottom === height-1) throw Error('Leave a margin around every letter.')
    // Pick the actual component pixel nearest the middle of the enclosed shape.
    const cx = (lo + hi) / 2, cy = (top + bottom) / 2
    let cost = Infinity, at
    for (let j = 0; j < length; j++) {
      const px = queue[j] % width, py = Math.floor(queue[j] / width)
      const score = (px - cx) ** 2 + (py - cy) ** 2
      if (score < cost) { at = queue[j]; cost = score }
    }
    parts.push({id, at, area:length, lo, hi, top, bottom})
  }
  return {labels, parts}
}

export function bridge(mask, width, height, thickness, direction = 'auto', enabled = true) {
  if (!Number.isInteger(thickness) || thickness < 1 || thickness > Math.min(width,height) ||
      !['auto','vertical','horizontal'].includes(direction)) throw Error('Invalid bridge settings.')
  const {parts,labels} = islands(mask,width,height)
  const cuts = mask.slice()
  const links = []
  const steps = direction === 'vertical' ? [-width,width] : direction === 'horizontal' ? [-1,1] : [-width,width,-1,1]
  if (enabled) for (const part of parts) {
    let best
    for (const step of steps) {
      let tip = part.at, crossed = 0, distance = 0
      while (labels[tip] !== 1) {
        crossed += mask[tip]
        distance++
        tip += step
        if (tip < 0 || tip >= mask.length) throw Error('A bridge must reach the border.')
      }
      const score = crossed + distance / (width + height)
      if (!best || score < best.score) best = {tip, step, score}
    }
    const vertical = Math.abs(best.step) === width
    const cx = part.at % width, cy = Math.floor(part.at / width)
    const tx = best.tip % width, ty = Math.floor(best.tip / width)
    const left = vertical ? cx - Math.floor(thickness / 2) : Math.min(cx,tx)
    const top = vertical ? Math.min(cy,ty) : cy - Math.floor(thickness / 2)
    const right = vertical ? left + thickness : Math.max(cx,tx) + 1
    const bottom = vertical ? Math.max(cy,ty) + 1 : top + thickness
    for (let y = Math.max(0,top); y < Math.min(height,bottom); y++)
      cuts.fill(0, y * width + Math.max(0,left), y * width + Math.min(width,right))
    links.push({left,top,right,bottom,vertical})
  }
  const final = links.length ? islands(cuts,width,height) : {parts,labels}
  // A detached paper island falls away with the cutout. Ink reaches the space underneath.
  const ink = cuts.slice()
  if (final.parts.length) for (let p = 0; p < mask.length; p++) if (final.labels[p] > 1) ink[p] = 1
  return {cuts, ink, before:parts.length, loose:final.parts.length, links}
}

// Trace oriented boundaries, keeping ink on the right. Never include internal cell edges.
// At a diagonal touch we turn right, so touching corners do not merge separate contours.
export function contours(mask,width,height) {
  const stride = width + 1
  const edges = new Map()
  const push = (vertex,bit) => edges.set(vertex,(edges.get(vertex) || 0) | bit)
  for (let y=0; y<height; y++) for (let x=0; x<width; x++) {
    const p = y*width + x, v = y*stride + x
    if (!mask[p]) continue
    if (!y || !mask[p-width]) push(v,1)
    if (x === width-1 || !mask[p+1]) push(v+1,2)
    if (y === height-1 || !mask[p+width]) push(v+stride+1,4)
    if (!x || !mask[p-1]) push(v+stride,8)
  }
  const parts = [], step = [1,stride,-1,-stride]
  for (const [start] of edges) {
    while (edges.get(start)) {
      let p = start, last = -1
      const points = []
      do {
        const dirs = edges.get(p)
        if (!dirs) throw Error('Open contour.')
        const order = last < 0 ? [0,1,2,3] : [(last+1)%4,last,(last+3)%4,(last+2)%4]
        const d = order.find(i => dirs & (1 << i))
        if (d !== last) points.push([p%stride,Math.floor(p/stride)])
        edges.set(p,dirs & ~(1 << d))
        p += step[d]
        last = d
      } while (p !== start)
      parts.push(points)
    }
  }
  return parts
}
export function pathData(parts) {
  return parts.map(points => points.map(([x,y],i) => {
    if (!i) return 'M' + x + ' ' + y
    return x === points[i-1][0] ? 'V' + y : 'H' + x
  }).join('') + 'Z').join('')
}
export function fileFor(path, width, height, mm) {
  if (!Number.isFinite(mm) || mm < 1 || !/^[MHVZ0-9 ]*$/.test(path)) throw Error('Invalid outline.')
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + mm + 'mm" height="' + (mm*height/width).toFixed(3) +
    'mm" viewBox="0 0 ' + width + ' ' + height + '"><title>Bridgecraft stencil. Remove dark areas.</title>' +
    '<path fill-rule="evenodd" fill="#000" d="' + path + '"/></svg>'
}
