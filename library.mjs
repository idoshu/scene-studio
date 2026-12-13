// Apply the current bundled selection to existing browser saves, retaining user edits.
export function refreshLibrary(defaults,saved=[]){
 const projects=new Map(defaults.map(p=>[p.id,structuredClone(p)]));
 for(const p of saved)if(p.id!=='orbit-study')projects.set(p.id,structuredClone(p));
 const p=projects.get('awakening');
 if(p){
  p.media=(p.media||[]).filter(m=>m.id!=='take-1');
  const original=defaults.find(p=>p.id==='awakening')?.media.find(m=>m.id==='original');
  if(original&&!p.media.some(m=>m.id==='original'))p.media.unshift(structuredClone(original));
 }
 return [...projects.values()];
}
