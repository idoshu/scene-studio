import test from 'node:test';
import assert from 'node:assert/strict';
import * as pkg from '../package.mjs';
const camera={id:'director',position:[0,1,4],target:[0,1,0],positionKeys:[{time:0,value:[0,1,4]},{time:2,value:[2,1,4]}]};
const project=()=>({version:1,id:'test',title:'Test',duration:3,scene:{objects:[],cameras:[structuredClone(camera)]}});
test('camera sampling seeks deterministically',()=>{assert.equal(typeof pkg.cameraAt,'function');assert.deepEqual(pkg.cameraAt(camera,1).position,[1,1,4]);assert.deepEqual(pkg.cameraAt(camera,0).position,[0,1,4]);});
test('camera keyframes reject unordered times',()=>{const p=project();p.scene.cameras[0].positionKeys.reverse();assert.throws(()=>pkg.validate(p),/camera keys/i);});
test('POV hidden object references are validated',()=>{const p=project();p.scene.cameras[0].hide=['missing'];assert.throws(()=>pkg.validate(p),/hidden object/i);});
