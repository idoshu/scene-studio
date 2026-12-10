const db=new Promise((resolve,reject)=>{const r=indexedDB.open('scene-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('projects',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
async function run(mode,action){const d=await db;return new Promise((resolve,reject)=>{const tx=d.transaction('projects',mode);const r=action(tx.objectStore('projects'));tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Storage write aborted'));});}
export const all=()=>run('readonly',s=>s.getAll());
export const put=p=>run('readwrite',s=>s.put(p));
export const remove=id=>run('readwrite',s=>s.delete(id));
