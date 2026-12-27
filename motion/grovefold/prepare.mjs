import {readFile,writeFile} from 'node:fs/promises'
const {cells}=JSON.parse(await readFile(new URL('../../projects/grovefold/results.json',import.meta.url),'utf8'))
const grid=cells.map(c=>[c.x,c.y,c.fold,[.02,.04,.06,.10].filter(x=>c.runs[5].avg[3]>=x).length])
await writeFile(new URL('./grid.js',import.meta.url),'const surveyCells='+JSON.stringify(grid)+'\n')
