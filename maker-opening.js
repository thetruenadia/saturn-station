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
 const coatShade=new THREE.MeshStandardMaterial({color:0xa89c7c,roughness:.96});
 const rust=new THREE.MeshStandardMaterial({color:0x9a5838,roughness:.9});
 const dark=new THREE.MeshStandardMaterial({color:0x302e29,roughness:.95});
 const canvasGrey=new THREE.MeshStandardMaterial({color:0x6b6a5e,roughness:.97});
 const helmetPaint=new THREE.MeshStandardMaterial({color:0xcdc2a2,roughness:.93,metalness:.05});
 const steel=new THREE.MeshStandardMaterial({color:0x5c5f5a,roughness:.5,metalness:.7});
 const hair=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.95});
 const skin=new THREE.MeshStandardMaterial({color:0xb89172,roughness:.9});
 const maker=new THREE.Group();scene.add(maker);
 const torso=new THREE.Group();maker.add(torso);
 function box(parent,size,material,pos,rot){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 function soft(parent,size,material,pos,rot){const m=new THREE.Mesh(new THREE.BoxGeometry(...size,2,2,2),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 function limb(parent,rTop,rBottom,length,material,pos,rot){const m=new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBottom,length,12),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 // The Maker: a civilian mechanic at human scale. 1.70 m to the crown, 0.44 m across the
 // shoulders, hips at 0.90 m. Cloth first, metal only where a workshop helmet needs it.
 // Oversized coat over dark work clothes, after the ink figures on reference pages 19 to 21.
 limb(torso,.15,.21,.42,coat,[0,.72,0]);
 soft(torso,[.34,.4,.22],coat,[0,1.16,0]);
 limb(torso,.13,.15,.36,canvasGrey,[0,1.14,0]);
 soft(torso,[.3,.2,.2],canvasGrey,[0,.93,0]);
 box(torso,[.34,.05,.23],rust,[0,.98,0]);
 box(torso,[.06,.07,.03],steel,[0,.98,.12]);
 // Coat lapels and a patched repair, so the cream reads as worn cloth rather than a panel.
 for(const x of [-1,1])soft(torso,[.09,.3,.2],coatShade,[x*.1,1.2,.08],[0,0,x*.08]);
 soft(torso,[.07,.07,.01],coatShade,[.13,1.08,.12],[0,0,.25]);
 box(torso,[.04,.025,.008],rust,[-.14,1.3,.07]);
 // Tool pouch on the hip and a small battery box clipped to the belt.
 soft(torso,[.1,.12,.07],canvasGrey,[.17,.92,.04]);
 soft(torso,[.09,.1,.06],canvasGrey,[-.17,.92,.02]);
 const head=new THREE.Group();head.position.y=1.45;torso.add(head);
 // Scarf wound at the neck, face, then short messy dark hair.
 limb(head,.1,.12,.1,canvasGrey,[0,-.12,0]);
 soft(head,[.09,.16,.06],canvasGrey,[-.09,-.2,-.03],[0,0,.3]);
 limb(head,.055,.06,.09,skin,[0,-.05,0]);
 soft(head,[.13,.15,.13],skin,[0,.05,.01]);
 soft(head,[.14,.06,.14],hair,[0,.12,0]);
 box(head,[.1,.04,.03],hair,[0,.09,.06],[.3,0,0]);
 box(head,[.09,.06,.04],hair,[.01,.03,-.07],[-.2,0,.15]);
 // Her helmet: a worn painted shell pushed back off the brow, on a soft liner. Civilian kit.
 const dome=new THREE.Mesh(new THREE.SphereGeometry(.13,18,14,0,Math.PI*2,0,Math.PI*.6),helmetPaint);
 dome.position.set(0,.09,-.025);dome.rotation.x=-.2;dome.castShadow=true;head.add(dome);
 const liner=new THREE.Mesh(new THREE.CylinderGeometry(.122,.126,.04,16,1,true),canvasGrey);
 liner.position.set(0,.075,-.02);head.add(liner);
 box(head,[.04,.025,.006],rust,[-.1,.1,.03],[0,-1.2,.1]);
 for(const x of [-.115,.115])limb(head,.035,.035,.025,canvasGrey,[x,.03,0],[0,0,Math.PI/2]);
 const strap=new THREE.Mesh(new THREE.TorusGeometry(.115,.008,6,16,Math.PI),dark);
 strap.position.set(0,.03,-.02);strap.rotation.set(0,0,Math.PI);head.add(strap);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  // Shoulders at 1.40 m, hands reaching mid-thigh.
  const arm=new THREE.Group();arm.position.set(side*.19,1.33,0);torso.add(arm);
  soft(arm,[.12,.12,.14],coat,[0,0,0]);
  limb(arm,.06,.05,.3,coat,[0,-.17,0]);
  limb(arm,.045,.04,.26,canvasGrey,[0,-.4,.01]);
  box(arm,[.09,.02,.09],dark,[0,-.52,.01]);
  soft(arm,[.075,.1,.09],dark,[0,-.58,.02]);
  arms.push(arm);
  // Hips at 0.90 m, boots on the floor.
  const leg=new THREE.Group();leg.position.set(side*.11,.9,0);maker.add(leg);
  limb(leg,.085,.07,.44,canvasGrey,[0,-.23,0]);
  soft(leg,[.14,.1,.12],coatShade,[0,-.42,.05]);
  limb(leg,.06,.055,.36,dark,[0,-.63,0]);
  soft(leg,[.1,.09,.14],dark,[0,-.83,.03]);
  box(leg,[.12,.04,.2],rust,[0,-.87,.04]);
  legs.push(leg);
 }
 // A spanner held in the gloved hand.
 const tool=box(arms[1],[.022,.2,.025],steel,[0,-.66,.06],[.9,0,.1]);
 box(arms[1],[.045,.05,.03],steel,[0,-.655,.14],[.9,0,.1]);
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

