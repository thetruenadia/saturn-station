import {MAKER_EXIT_ROUTE} from './room-layout.js';
import * as THREE from 'three';
import {sampleOpening,OPENING_DURATION} from './opening-timeline.mjs';

// Owns only cinematic presentation. Workshop, robot, door and gameplay stay in the host scene.
export function createMakerOpening({scene,robot,leftLeaf,rightLeaf,viewport,onComplete,isSoundEnabled=()=>true}){
 const camera=new THREE.PerspectiveCamera(66,1,.05,100);
 // Optical sensor of the seated/slumped MU-1, at the existing repair-bay spawn.
 camera.position.set(robot.position.x,.92,robot.position.z);
 camera.lookAt(2,1.35,-3.5);camera.rotateZ(-.075);
 // The Maker is an imported model (see ASSET-CHANGES.md and maker-model.js).
 // She is not rigged, so the cutscene switches between baked poses rather than
 // animating limbs: working at the chassis, standing, and two walking frames.
 const rust=new THREE.MeshStandardMaterial({color:0x9a5838,roughness:.9});
 const dark=new THREE.MeshStandardMaterial({color:0x3a3a36,roughness:.95});
 const maker=new THREE.Group();scene.add(maker);
 function box(parent,size,material,pos,rot){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 const poses={};
 let posesReady=false;
 async function loadPoses(){
  const [{GLTFLoader},{MeshoptDecoder},{loadMakerPose,MAKER_POSES}]=await Promise.all([
   import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js'),
   import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/meshopt_decoder.module.js'),
   import('./maker-model.js?v=pose1')]);
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // The textured pose first: the others share its material.
  for(const name of ['stand',...Object.keys(MAKER_POSES).filter(n=>n!=='stand')]){
   const group=await loadMakerPose({THREE,loader,pose:name});
   group.visible=false;maker.add(group);poses[name]=group;
  }
  posesReady=true;
 }
 // A failed load must not take the opening down with it: the cutscene still
 // plays, without her in it, and the console carries the reason.
 const posesLoaded=loadPoses().catch(error=>{console.warn('Maker model unavailable:',error);});
 function showPose(name){
  if(!posesReady)return;
  for(const key of Object.keys(poses))poses[key].visible=key===name;
 }
 // Seated lower chassis stays in view while the optical camera remains immobile.
 const lap=new THREE.Group();lap.position.set(robot.position.x,.25,robot.position.z);lap.rotation.y=Math.atan2(11,-9.5);scene.add(lap);
 for(const side of [-1,1]){box(lap,[.22,.24,.55],rust,[side*.28,0,.38]);box(lap,[.24,.3,.25],dark,[side*.28,-.08,.66]);}
 // The existing door opens onto a short service passage, visible only through its aperture.
 const corridor=new THREE.Group();scene.add(corridor);
 box(corridor,[3.5,.22,5],dark,[11.4,-.12,-13.2]);
 for(const x of [9.45,13.35])box(corridor,[.25,3.5,5],dark,[x,1.6,-13.2]);
 box(corridor,[4,3.5,.2],dark,[11.4,1.6,-15.7]);
 const lamp=new THREE.PointLight(0xf2c78b,9,5);lamp.position.set(-6.8,1.8,4);scene.add(lamp);
 const overlay=document.createElement('section');overlay.id='maker-opening';overlay.innerHTML='<div class="boot-black"></div><div class="boot-caption" role="status" aria-live="polite"></div><button class="boot-action">BEGIN BOOT SEQUENCE</button><button class="boot-skip" aria-label="Skip cutscene (Y)"><kbd>Y</kbd> SKIP CUTSCENE</button>';viewport.append(overlay);
 const black=overlay.querySelector('.boot-black'),caption=overlay.querySelector('.boot-caption'),button=overlay.querySelector('button');
 let elapsed=0,started=false,active=true,finished=false,audio;
 // The model is a megabyte of mesh: hold the boot button until it is in memory,
 // so the opening never plays its first seconds with an empty repair bay.
 button.disabled=true;button.textContent='LOADING\u2026';
 posesLoaded.then(()=>{button.disabled=false;button.textContent='BEGIN BOOT SEQUENCE';});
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
  const face=Math.atan2(camera.position.x-repair.x,camera.position.z-repair.z);
  const heading=Math.atan2(route[segment+1].x-route[segment].x,route[segment+1].z-route[segment].z);
  const exitHeading=Math.atan2(11.4-repair.x,-10.6-repair.z);
  const turn=Math.atan2(Math.sin(exitHeading-face),Math.cos(exitHeading-face));
  maker.rotation.y=elapsed<13?face:elapsed<19?face+turn*.65:heading;
  // Pose, not animation: she stoops over the chassis until the sensor wakes,
  // straightens when she notices it, then walks out on a two-frame stride.
  const walking=elapsed>=19&&elapsed<24.5;
  showPose(elapsed<13?'work':walking?(Math.floor((elapsed-19)/.34)%2?'walkB':'walkA'):'stand');
  maker.visible=elapsed<24.5;
  leftLeaf.position.x=-1.85*s.door;rightLeaf.position.x=1.85*s.door;
  caption.textContent=!started?'MAINTENANCE UNIT // MOTOR CONTROL OFFLINE':s.phase==='DISTURBANCE'?'[Distant metallic impacts]':s.phase==='DOOR CLOSING'?'[Automatic bulkhead closing]':s.phase==='OPTICAL FAILURE'?'OPTICAL SIGNAL LOST':s.phase==='SENSOR ACTIVE'?'OPTICAL SENSOR // ACTIVE':'MU-1 // INITIALISING';
  for(const [time,freq,duration] of [[2,210,.15],[6,160,.2],[13,70,.65],[16,52,.8],[24.8,130,1.4],[26.2,48,.5],[28,280,.3]])if(elapsed>=time&&!fired.has(time)){fired.add(time);tone(freq,duration);}
  if(s.done&&!finished){finished=true;button.hidden=false;button.textContent='REBOOT · ENTER WORKSHOP';}
 }
 update(0);
 return {camera,resize,update,skip:finish,get active(){return active;},get elapsed(){return elapsed;}};
}

