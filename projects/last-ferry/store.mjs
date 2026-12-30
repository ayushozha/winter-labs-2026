// Best results survive a reload when the browser allows it. Inside an itch.io iframe
// storage can be missing, blocked or throw, so every access is guarded and the game
// then simply starts fresh each visit.
const KEY='winterlabs:last-ferry:v1'
const box=()=>{try{return globalThis.localStorage}catch{return null}}
// One number per stage: the fewest boarding calls the player has cleared it in, or 0.
// Anything that is not a possible result for its stage is treated as not cleared.
function load(stages,store=box()){
 let saved
 try{saved=JSON.parse(store.getItem(KEY)).best}catch{}
 return stages.map((x,i)=>Number.isInteger(saved?.[i])&&saved[i]>=x.par&&saved[i]<=x.t?saved[i]:0)
}
function save(best,store=box()){
 try{store.setItem(KEY,JSON.stringify({best}))}catch{}
}

export {KEY,load,save}
