import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeExterior,makeBedroom} from './world.mjs';
import {stateAt} from './timeline.mjs';
import {viewCamera,VIEW_LABELS} from './views.mjs';
import {sample,cameraAt} from './package.mjs';
export class Engine{
 constructor(canvas){this.renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.shadowMap.enabled=true;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.camera=new T.PerspectiveCamera(45,1,.03,2000);this.controls=new OrbitControls(this.camera,canvas);this.controls.enableDamping=true;this.scene=null;this.offset=0;new ResizeObserver(()=>this.resize()).observe(canvas.parentElement);}
 resize(){const r=this.renderer.domElement.parentElement.getBoundingClientRect();if(!r.width||!r.height)return;this.renderer.setSize(r.width,r.height,false);this.camera.aspect=r.width/r.height;this.camera.updateProjectionMatrix();}
 load(p){if(this.scenes)for(const scene of this.scenes)scene.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});this.p=p;this.offset=0;this.lastShot=null;this.nodes=new Map();
 if(p.scene.builtin){this.exterior=makeExterior();this.room=makeBedroom();this.scenes=[this.exterior.scene,this.room.scene];this.cameras=Object.entries(VIEW_LABELS).filter(([id])=>id!=='orbit').map(([id,label])=>({id,label}));}
 else{const s=new T.Scene();s.background=new T.Color(p.scene.background||'#dce3df');s.add(new T.HemisphereLight(0xffffff,0x64736a,2.5));const key=new T.DirectionalLight(0xffffff,3);key.position.set(4,8,5);s.add(key);
 for(const o of p.scene.objects){const z=o.size||[1,1,1];let g;switch(o.type){case'box':g=new T.BoxGeometry(...z);break;case'sphere':g=new T.SphereGeometry(z[0],24,16);break;case'capsule':g=new T.CapsuleGeometry(z[0],z[1]??1,6,16);break;case'cylinder':g=new T.CylinderGeometry(z[0],z[1]??z[0],z[2]??1,24);break;case'plane':g=new T.PlaneGeometry(z[0],z[1]??z[0]);break;}
 const mesh=g?new T.Mesh(g,new T.MeshStandardMaterial({color:o.color||'#a2afa7',roughness:.8,side:T.DoubleSide})):new T.Group();mesh.name=o.id;for(const prop of ['position','rotation','scale'])if(o[prop])mesh[prop].fromArray(o[prop]);this.nodes.set(o.id,mesh);}
 for(const o of p.scene.objects)(o.parent?this.nodes.get(o.parent):s).add(this.nodes.get(o.id));this.scenes=[s];this.cameras=p.scene.cameras;}
 this.mode=this.cameras[0].id;this.apply(0,true);this.resize();}
 setMode(mode,t){this.mode=mode;this.apply(t,true);}
 apply(t,force=false){let c;if(this.p.scene.builtin){const state=stateAt(t);this.room.update(state);c=viewCamera(this.mode,state,this.room);this.scene=state.shot==='exterior'?this.exterior.scene:this.room.scene;force||=this.lastShot!==state.shot;this.lastShot=state.shot;this.room.woman.headPivot.visible=c.hiddenHead!=='woman';this.room.man.headPivot.visible=c.hiddenHead!=='man';}
 else{for(const tr of this.p.scene.tracks||[])this.nodes.get(tr.object)[tr.property].fromArray(sample(tr.keys,Math.min(t,this.p.duration)));c=cameraAt(this.cameras.find(x=>x.id===this.mode)||this.cameras[0],Math.min(t,this.p.duration));for(const [id,node] of this.nodes)node.visible=!(this.mode!=='orbit'&&c.hide?.includes(id));this.scene=this.scenes[0];}
 this.controls.enabled=this.mode==='orbit';if(!this.controls.enabled||force){this.camera.position.fromArray(c.position);this.camera.up.fromArray(c.up||[0,1,0]);this.controls.target.fromArray(c.target);this.camera.lookAt(...c.target);}this.camera.fov=Math.max(10,Math.min(120,(c.fov||45)+this.offset));this.camera.updateProjectionMatrix();if(this.controls.enabled)this.controls.update();this.renderer.render(this.scene,this.camera);}
 snapshot(t){return {version:1,project:this.p.id,time:t,view:this.mode,position:this.camera.position.toArray(),target:this.controls.target.toArray(),quaternion:this.camera.quaternion.toArray(),fov:this.camera.fov,aspect:this.camera.aspect,units:'metres'};}
}
