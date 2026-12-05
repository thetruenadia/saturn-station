import {MAKER_EXIT_ROUTE} from './room-layout.js';
import * as THREE from 'three';
import {sampleOpening,OPENING_DURATION} from './opening-timeline.mjs';

// Owns only cinematic presentation. Workshop, robot, door and gameplay stay in the host scene.
export function createMakerOpening({scene,robot,leftLeaf,rightLeaf,viewport,onComplete,isSoundEnabled=()=>true}){
 const camera=new THREE.PerspectiveCamera(66,1,.05,100);
 // Optical sensor of the seated/slumped MU-1, at the existing repair-bay spawn.
 camera.position.set(robot.position.x,.92,robot.position.z);
 camera.lookAt(2,1.35,-3.5);camera.rotateZ(-.075);
 const coat=new THREE.MeshStandardMaterial({color:0xc4b895,roughness:.95});
 const coatShade=new THREE.MeshStandardMaterial({color:0xaa9e7d,roughness:.96});
 const rust=new THREE.MeshStandardMaterial({color:0x9a5838,roughness:.9});
 const dark=new THREE.MeshStandardMaterial({color:0x302e29,roughness:.95});
 const canvasGrey=new THREE.MeshStandardMaterial({color:0x6f6d60,roughness:.97});
 const plate=new THREE.MeshStandardMaterial({color:0xb3b0a0,roughness:.72,metalness:.35});
 const steel=new THREE.MeshStandardMaterial({color:0x5c5f5a,roughness:.5,metalness:.7});
 const hose=new THREE.MeshStandardMaterial({color:0x26282a,roughness:.85});
 const skin=new THREE.MeshStandardMaterial({color:0xb89172,roughness:.9});
 const visorGlass=new THREE.MeshStandardMaterial({color:0x1d2a26,roughness:.3,metalness:.4});
 const maker=new THREE.Group();scene.add(maker);
 const torso=new THREE.Group();maker.add(torso);
 function box(parent,size,material,pos,rot){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 // Softened padding: the coat, collar and pads read as cloth and quilted kit, not stacked crates.
 function pad(parent,size,material,pos,rot){const m=new THREE.Mesh(new THREE.BoxGeometry(...size,2,2,2),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 function drum(parent,r1,r2,h,material,pos,rot){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,14),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 function hoseRun(parent,points,radius=.035){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const m=new THREE.Mesh(new THREE.TubeGeometry(curve,22,radius,7,false),hose);m.castShadow=true;parent.add(m);return m;
 }
 // Civilian maintenance worker: heavy cream coat over a padded suit, with an oversized
 // bolted helmet, chin cradle and air hoses, after the ink figures on reference pages 19-21.
 drum(torso,.31,.27,.9,coat,[0,1.2,0]);
 pad(torso,[.66,.86,.4],coat,[0,1.2,0]);
 pad(torso,[.5,.5,.44],coatShade,[0,1.0,.03]);
 // Draped shoulder cape, heavier on one side.
 const cape=pad(torso,[.84,.5,.52],coat,[.05,1.55,-.02],[0,0,-.06]);
 pad(torso,[.3,.42,.2],coat,[-.42,1.42,0],[0,0,.25]);
 // Chest kit: two pouches, a strap and a bolted regulator box.
 pad(torso,[.22,.2,.1],canvasGrey,[-.16,1.14,.22]);
 pad(torso,[.22,.2,.1],canvasGrey,[.16,1.14,.22]);
 box(torso,[.56,.05,.06],dark,[0,1.3,.21]);
 const regulator=pad(torso,[.22,.26,.14],plate,[-.3,1.35,.16],[0,.3,0]);
 for(const y of [-.07,.07])box(torso,[.2,.02,.02],steel,[-.3,1.35+y,.24],[0,.3,0]);
 box(torso,[.73,.12,.44],rust,[0,.9,0]);
 for(const x of [-.18,.18])box(torso,[.1,.14,.04],steel,[x,.9,.22]);
 // Hips and tool belt.
 pad(torso,[.62,.22,.42],canvasGrey,[0,.76,0]);
 for(const x of [-.26,.26])pad(torso,[.14,.22,.14],canvasGrey,[x,.68,.12]);
 const head=new THREE.Group();head.position.y=1.9;torso.add(head);
 // Ribbed collar rising to the chin.
 for(let i=0;i<3;i++)drum(head,.21-i*.012,.2-i*.012,.1,canvasGrey,[0,-.2+i*.09,0]);
 box(head,[.36,.38,.33],skin,[0,.03,.02]);
 pad(head,[.3,.12,.3],dark,[0,-.07,.02]);
 // Oversized helmet shell: a domed crown with a flat bolted front plate and side cheek guards.
 const shellDome=new THREE.Mesh(new THREE.SphereGeometry(.33,18,14,0,Math.PI*2,0,Math.PI*.62),plate);
 shellDome.position.set(0,.2,-.01);shellDome.castShadow=true;head.add(shellDome);
 const front=box(head,[.5,.34,.04],plate,[0,.3,.22],[-.28,0,0]);
 box(head,[.52,.05,.06],steel,[0,.45,.2],[-.28,0,0]);
 for(const x of [-.19,.19])box(head,[.05,.26,.05],steel,[x,.3,.235],[-.28,0,0]);
 for(const x of [-.3,.3]){
  pad(head,[.08,.3,.3],plate,[x,.1,0]);
  box(head,[.06,.1,.1],steel,[x*1.12,.16,.04]);
 }
 // Narrow visor slot and a small optical block clamped to one side.
 box(head,[.4,.06,.03],visorGlass,[0,.2,.24]);
 const optics=pad(head,[.12,.1,.16],steel,[.3,.24,.1]);
 drum(head,.045,.045,.1,visorGlass,[.3,.24,.2],[Math.PI/2,0,0]);
 // Chin cradle and the hoses that run from it down to the chest regulator.
 drum(head,.1,.12,.12,steel,[0,-.12,.17],[.3,0,0]);
 hoseRun(head,[[.18,-.1,.14],[.3,-.2,.05],[.26,-.34,-.04]]);
 hoseRun(torso,[[.26,1.56,-.04],[.34,1.42,.06],[.2,1.3,.18],[-.18,1.36,.2]],.032);
 hoseRun(head,[[-.3,.14,0],[-.36,-.02,.06],[-.26,-.18,.12]],.028);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.42,1.5,0);torso.add(arm);
  pad(arm,[.26,.3,.3],coat,[0,-.04,0]);
  drum(arm,.12,.1,.42,coat,[0,-.3,0]);
  pad(arm,[.2,.14,.22],canvasGrey,[0,-.5,.02]);
  // Forearm wrap, glove and wrist strap.
  drum(arm,.095,.085,.3,canvasGrey,[0,-.68,.02]);
  box(arm,[.2,.04,.2],dark,[0,-.78,.02]);
  pad(arm,[.17,.2,.2],dark,[0,-.9,.04]);
  for(let f=0;f<3;f++)box(arm,[.045,.1,.07],dark,[(f-1)*.05,-1.0,.08]);
  arms.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.2,.78,0);maker.add(leg);
  drum(leg,.15,.13,.5,canvasGrey,[0,-.26,0]);
  pad(leg,[.3,.22,.26],canvasGrey,[0,-.12,0]);
  // Quilted knee pad with strap, then the shin and a heavy work boot.
  pad(leg,[.26,.2,.14],coatShade,[0,-.46,.1]);
  box(leg,[.28,.04,.16],dark,[0,-.56,.08]);
  drum(leg,.12,.11,.34,dark,[0,-.68,0]);
  pad(leg,[.26,.14,.3],dark,[0,-.86,.06]);
  box(leg,[.3,.08,.46],rust,[0,-.92,.1]);
  legs.push(leg);
 }
 // Seated lower chassis stays in view while the optical camera remains immobile.
 const lap=new THREE.Group();lap.position.set(robot.position.x,.25,robot.position.z);lap.rotation.y=Math.atan2(11,-9.5);scene.add(lap);
 for(const side of [-1,1]){box(lap,[.22,.24,.55],rust,[side*.28,0,.38]);box(lap,[.24,.3,.25],dark,[side*.28,-.08,.66]);}
 const tool=box(arms[1],[.07,.46,.08],steel,[.03,-1.1,.12]);tool.rotation.set(.3,0,.35);
 box(arms[1],[.1,.1,.12],rust,[.06,-1.3,.16],[.3,0,.35]);
 // The existing door opens onto a short service passage, visible only through its aperture.
 const corridor=new THREE.Group();scene.add(corridor);
 box(corridor,[3.5,.22,5],dark,[11.4,-.12,-13.2]);
 for(const x of [9.45,13.35])box(corridor,[.25,3.5,5],dark,[x,1.6,-13.2]);
 box(corridor,[4,3.5,.2],dark,[11.4,1.6,-15.7]);
 const lamp=new THREE.PointLight(0xf2c78b,9,5);lamp.position.set(-6.8,1.8,4);scene.add(lamp);
 const overlay=document.createElement('section');overlay.id='maker-opening';overlay.innerHTML='<div class="boot-black"></div><div class="boot-caption" role="status" aria-live="polite"></div><button class="boot-action">BEGIN BOOT SEQUENCE</button><button class="boot-skip" aria-label="Skip cutscene (Y)"><kbd>Y</kbd> SKIP CUTSCENE</button>';viewport.append(overlay);
 const black=overlay.querySelector('.boot-black'),caption=overlay.querySelector('.boot-caption'),button=overlay.querySelector('button');
 let elapsed=0,started=false,active=true,finished=false,audio;
 const fired=new Set();
 function tone(frequency,duration,volume=.08){if(!audio||!isSoundEnabled())return;const osc=audio.createOscillator(),gain=audio.createGain();osc.type='triangle';osc.frequency.setValueAtTime(frequency,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(35,audio.currentTime+duration);gain.gain.setValueAtTime(volume,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration);}
 function finish(){
  if(!active)return;
  active=false;leftLeaf.position.x=rightLeaf.position.x=0;
  overlay.remove();maker.visible=false;lap.visible=false;lamp.visible=false;robot.visible=true;
  document.body.classList.remove('opening-active');audio?.close();
  window.removeEventListener('keydown',skipKey,true);onComplete();
 }
 function skipKey(event){
  if(!active||event.key.toLowerCase()!=='y'||event.ctrlKey||event.metaKey||event.altKey)return;
  event.preventDefault();event.stopImmediatePropagation();finish();
 }
 window.addEventListener('keydown',skipKey,true);
 overlay.querySelector('.boot-skip').addEventListener('click',finish);
 button.addEventListener('click',()=>{
  if(finished){finish();return;}
  started=true;button.hidden=true;
  try{audio=new (window.AudioContext||window.webkitAudioContext)();audio.resume();tone(95,.6);}catch{/* Silent playback remains usable. */}
 });
 document.body.classList.add('opening-active');robot.visible=false;
 leftLeaf.position.x=-1.85;rightLeaf.position.x=1.85;
 function resize(w,h){camera.aspect=w/h;camera.updateProjectionMatrix();}
 function update(dt){
  if(!active)return;
  if(started&&!finished&&!document.hidden)elapsed=Math.min(OPENING_DURATION,elapsed+dt);
  const s=sampleOpening(elapsed);black.style.opacity=s.blackout;
  const repair=new THREE.Vector3(-7.6,0,4.8);
  // Follow clear aisles, skirting the central machinery and east-wall cabinets.
  const route=MAKER_EXIT_ROUTE.map(([x,z])=>new THREE.Vector3(x,0,z));
  const lengths=route.slice(1).map((p,i)=>p.distanceTo(route[i]));
  let distance=s.run*lengths.reduce((a,b)=>a+b,0),segment=0;
  while(segment<lengths.length-1&&distance>lengths[segment])distance-=lengths[segment++];
  maker.position.lerpVectors(route[segment],route[segment+1],distance/lengths[segment]);
  const crouch=1-s.stand;maker.position.y=-.48*crouch;
  const face=Math.atan2(camera.position.x-repair.x,camera.position.z-repair.z);
  const heading=Math.atan2(route[segment+1].x-route[segment].x,route[segment+1].z-route[segment].z);
  const exitHeading=Math.atan2(11.4-repair.x,-10.6-repair.z);
  const turn=Math.atan2(Math.sin(exitHeading-face),Math.cos(exitHeading-face));
  maker.rotation.y=elapsed<13?face:elapsed<19?face+turn*.65:heading;
  torso.rotation.x=.3*crouch;head.rotation.y=elapsed>=13&&elapsed<19?turn*.35:0;
  head.rotation.x=elapsed<11?.22:elapsed<13?-.12:0;
  const working=elapsed<13,run=elapsed>=19&&elapsed<24.5;
  arms.forEach((arm,i)=>{arm.rotation.x=working?-1.1+Math.sin(elapsed*7+i)*.12:run?Math.sin(elapsed*12+i*Math.PI)*.85:0;});
  legs.forEach((leg,i)=>{leg.rotation.x=run?Math.sin(elapsed*12+i*Math.PI)*.85:-.7*crouch;});
  maker.visible=elapsed<24.5;
  leftLeaf.position.x=-1.85*s.door;rightLeaf.position.x=1.85*s.door;
  caption.textContent=!started?'MAINTENANCE UNIT // MOTOR CONTROL OFFLINE':s.phase==='DISTURBANCE'?'[Distant metallic impacts]':s.phase==='DOOR CLOSING'?'[Automatic bulkhead closing]':s.phase==='OPTICAL FAILURE'?'OPTICAL SIGNAL LOST':s.phase==='SENSOR ACTIVE'?'OPTICAL SENSOR // ACTIVE':'MU-1 // INITIALISING';
  for(const [time,freq,duration] of [[2,210,.15],[6,160,.2],[13,70,.65],[16,52,.8],[24.8,130,1.4],[26.2,48,.5],[28,280,.3]])if(elapsed>=time&&!fired.has(time)){fired.add(time);tone(freq,duration);}
  if(s.done&&!finished){finished=true;button.hidden=false;button.textContent='REBOOT · ENTER WORKSHOP';}
 }
 update(0);
 return {camera,resize,update,skip:finish,get active(){return active;},get elapsed(){return elapsed;}};
}

