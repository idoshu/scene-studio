import {test} from 'node:test';
import assert from 'node:assert/strict';
import {refreshLibrary} from '../library.mjs';
test('refreshes saved awakening while preserving user media and prompts',()=>{
 const defaults=[{id:'awakening',media:[{id:'original',src:'assets/original.mp4'},{id:'take-2',prompt:'default'}]}];
 const saved=[{id:'orbit-study'},{id:'awakening',title:'My title',media:[{id:'take-1'},{id:'take-2',prompt:'edited'},{id:'upload'}]}];
 const result=refreshLibrary(defaults,saved);
 assert.equal(result.length,1);
 assert.equal(result[0].title,'My title');
 assert.deepEqual(result[0].media.map(m=>m.id),['original','take-2','upload']);
 assert.equal(result[0].media[1].prompt,'edited');
 assert.equal(saved[1].media[0].id,'take-1');
});
test('adds newly published scene 2 takes to saved projects without overwriting edits',()=>{
 const defaults=[{id:'reaching-out',media:[{id:'director',prompt:'default'},{id:'take-1',prompt:'generated'}]}];
 const saved=[{id:'reaching-out',media:[{id:'director',prompt:'my edit'},{id:'upload'}],scene:{cameras:['saved']}}];
 const [p]=refreshLibrary(defaults,saved);
 assert.deepEqual(p.media.map(m=>m.id),['director','upload','take-1']);assert.equal(p.media[0].prompt,'my edit');assert.deepEqual(p.scene.cameras,['saved']);
});
