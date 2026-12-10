import * as T from './vendor/three.module.js';
const material=color=>new T.MeshStandardMaterial({color,roughness:1,metalness:0});
const M={building:material('#7d8589'),neighbor:material('#acb1b0'),floor:material('#bfc4c2'),wall:material('#d7dbd8'),bed:material('#969f9c'),mattress:material('#e6e8e2'),pillow:material('#f0f1eb'),woman:material('#c99678'),man:material('#718d9d'),prop:material('#abb4ae')};
function box(parent,size,position,mat){const mesh=new T.Mesh(new T.BoxGeometry(...size),mat);mesh.position.fromArray(position);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function capsule(parent,radius,length,position,mat){const mesh=new T.Mesh(new T.CapsuleGeometry(radius,length,6,12),mat);mesh.position.fromArray(position);mesh.rotation.x=Math.PI/2;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function litScene(background){const scene=new T.Scene();scene.background=new T.Color(background);scene.add(new T.HemisphereLight('#ffffff','#a2aaa8',2.2));const key=new T.DirectionalLight('#ffffff',2.1);key.position.set(-3,6,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-14,right:14,top:17,bottom:-10,near:.1,far:45});key.shadow.normalBias=.025;scene.add(key);return scene;}
export function makeExterior(){
 const scene=litScene('#e2e6e3');
 const facade=new T.Shape();facade.moveTo(-3.1,0);facade.lineTo(3.1,0);facade.lineTo(3.1,8.8);facade.lineTo(0,12.2);facade.lineTo(-3.1,8.8);facade.closePath();
 const dark=material('#424d53'),roof=material('#687479');
 // Structural openings are true cutouts; plain inset planes provide depth cues.
 function opening(x,y,w,h,arched=false){
  const hole=new T.Path();hole.moveTo(x-w/2,y-h/2);hole.lineTo(x+w/2,y-h/2);hole.lineTo(x+w/2,y+h/2);
  if(arched)hole.absarc(x,y+h/2,w/2,0,Math.PI,false);else hole.lineTo(x-w/2,y+h/2);
  hole.lineTo(x-w/2,y-h/2);facade.holes.push(hole);
  box(scene,[w+.1,h+(arched?w/2:0)+.1,.04],[x,y+(arched?w/4:0),-.36],dark);
 }
 opening(0,7.25,1.7,1.8,true);opening(0,3.8,1.7,2.2);opening(-2.15,4,.75,1.5);opening(2.15,4,.75,1.5);opening(0,10.15,.55,.65,true);
 const front=new T.Mesh(new T.ExtrudeGeometry(facade,{depth:.22,bevelEnabled:false}),M.building);front.position.z=-.22;front.castShadow=true;front.receiveShadow=true;scene.add(front);
 box(scene,[.25,8.8,3],[-2.98,4.4,-1.5],M.building);box(scene,[.25,8.8,3],[2.98,4.4,-1.5],M.building);box(scene,[6.2,8.8,.2],[0,4.4,-3],M.building);
 const slope=Math.hypot(3.1,3.4),angle=Math.atan2(3.4,3.1);
 for(const side of [-1,1]){const panel=box(scene,[slope+.16,.16,3.25],[side*1.55,10.5,-1.45],roof);panel.rotation.z=-side*angle;}
 box(scene,[.7,1.05,.7],[0,12.45,-.35],M.building);
 box(scene,[4,7,4],[-5.2,3.5,-1.8],M.neighbor);box(scene,[4,7.8,4],[5.2,3.9,-1.8],M.neighbor);
 box(scene,[40,.15,30],[0,-.1,0],M.floor);
 return {scene};
}
function actor(scene,x,mat){
 const root=new T.Group();root.name=x>0?'woman-proxy':'boyfriend-proxy';scene.add(root);
 const torso=capsule(root,.185,.38,[x,.91,-.23],mat);
 capsule(root,.18,.12,[x,.88,.2],mat);
 for(const side of [-1,1]){
  capsule(root,.085,.54,[x+side*.105,.84,.7],mat);
  const arm=capsule(root,.062,.43,[x+side*.255,.91,-.09],mat);arm.rotation.y=side*.09;
 }
 const headPivot=new T.Group();headPivot.position.set(x,1.04,-.8);root.add(headPivot);
 capsule(headPivot,.15,.105,[0,0,0],mat);
 return {root,torso,headPivot};
}
export function makeBedroom(){
 const scene=litScene('#d9dfda');
 box(scene,[7,.12,7],[0,-.1,0],M.floor);
 box(scene,[6,3.5,.12],[0,1.65,-1.65],M.wall);
 box(scene,[2.15,.38,2.5],[0,.3,.05],M.bed);
 box(scene,[2.12,.24,2.45],[0,.61,.05],M.mattress);
 box(scene,[2.55,1.45,.15],[0,1.1,-1.3],M.bed);
 for(const x of [-.46,.46])box(scene,[.72,.13,.54],[x,.83,-.8],M.pillow);
 // Characters have one solid color each, capsule limbs and featureless capsule heads.
 const man=actor(scene,-.46,M.man),woman=actor(scene,.46,M.woman);
 for(const x of [-1.65,1.65]){box(scene,[.6,.6,.6],[x,.3,-.8],M.prop);box(scene,[.28,.6,.28],[x,.9,-.95],M.prop);}
 return {scene,woman,man,update(state){
  woman.headPivot.rotation.y=-state.wake*.2;
  woman.headPivot.rotation.z=state.wake*.08;
  woman.headPivot.position.x=.46-state.wake*.025;
  woman.torso.position.y=.91+state.breath;
  man.torso.position.y=.91+state.breath*.7;
 }};
}
export function directorCamera(state){
 if(state.shot==='exterior'){const p=Math.max(0,Math.min(1,state.progress));return {position:[-3.8-p*.85,3.7+p*.18,15.5-p*.8],target:[.25-p*.5,7.45-p*.08,0],fov:42};}
 const t=Math.max(0,Math.min(1,state.progress));const p=t*t*(3-2*t);
 // Track from the nearer woman's lower body up toward the pillows, rising as we go.
 // Aim between the actors to preserve the boyfriend's head in the deeper background.
 return {position:[2.4-p*.25,1.45+p*.4,1.4-p*1.55],target:[.18,.94+p*.08,.34-p*.99],fov:52};
}
