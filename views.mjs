import * as T from './vendor/three.module.js';
import {directorCamera} from './world.mjs';
export const VIEW_LABELS={director:'DIRECTOR',her:'HER POV',his:'HIS POV',wide:'BEDSIDE WIDE',overhead:'OVERHEAD',orbit:'FREE CAMERA'};
export function viewCamera(mode,state,room){
 const base={...directorCamera(state),up:[0,1,0],hiddenHead:null,waitingForBedroom:false};
 if(state.shot==='exterior'){
  if(mode==='overhead')return {...base,position:[0,23,2],target:[0,5,-1],up:[0,0,-1],fov:62};
  return {...base,waitingForBedroom:['her','his','wide'].includes(mode)};
 }
 if(mode==='wide')return {...base,position:[3.3,2.8,2.1],target:[0,.85,-.05],fov:58};
 if(mode==='overhead')return {...base,position:[0,5.2,.05],target:[0,.6,.05],up:[0,0,-1],fov:58};
 if(mode==='her'||mode==='his'){
  room.scene.updateMatrixWorld(true);
  const owner=mode==='her'?'woman':'man',other=mode==='her'?'man':'woman';
  const eye=room[owner].headPivot.localToWorld(new T.Vector3(0,.105,.025));
  const target=room[other].headPivot.getWorldPosition(new T.Vector3());
  return {...base,position:eye.toArray(),target:target.toArray(),fov:72,hiddenHead:owner};
 }
 return base;
}
