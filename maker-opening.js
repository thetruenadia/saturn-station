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
 const plateWorn=new THREE.MeshStandardMaterial({color:0x8e8b7c,roughness:.88,metalness:.2});
 const helmetPaint=new THREE.MeshStandardMaterial({color:0xcfc4a4,roughness:.93,metalness:.05});
 const hair=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.95});
 const idRed=new THREE.MeshStandardMaterial({color:0xb04a2c,roughness:.9});
 const maker=new THREE.Group();scene.add(maker);
 const torso=new THREE.Group();maker.add(torso);
 function box(parent,size,material,pos,rot){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 // Padded kit is built from softened boxes and drums so cloth reads as cloth, not crates.
 function pad(parent,size,material,pos,rot){const m=new THREE.Mesh(new THREE.BoxGeometry(...size,2,2,2),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 function drum(parent,r1,r2,h,material,pos,rot){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,14),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 function hoseRun(parent,points,radius=.028){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const m=new THREE.Mesh(new THREE.TubeGeometry(curve,20,radius,7,false),hose);m.castShadow=true;parent.add(m);return m;
 }
 // Civilian maintenance worker, roughly 1.8 m to the crown of the helmet, with the hips at .92
 // so the boots sit on the floor. A heavy cream coat over a padded suit, after the ink figures
 // on reference pages 19 to 21. Proportions first: head and kit stay subordinate to the body.
 // Pelvis and coat skirt.
 pad(torso,[.4,.22,.3],canvasGrey,[0,.98,0]);
 drum(torso,.27,.32,.42,coat,[0,.84,0]);
 box(torso,[.46,.07,.33],rust,[0,1.07,0]);
 for(const x of [-.14,.14])box(torso,[.07,.09,.03],steel,[x,1.07,.17]);
 // Chest: a drum under the coat, with the coat itself slightly wider at the shoulders.
 drum(torso,.13,.15,.38,canvasGrey,[0,1.3,0]);
 pad(torso,[.38,.44,.3],coat,[0,1.28,0]);
 pad(torso,[.34,.12,.26],coat,[0,1.46,0]);
 for(const x of [-1,1])pad(torso,[.14,.1,.24],coat,[x*.19,1.42,0],[0,0,x*.5]);
 // Draped shoulder: one side of the coat hangs heavier, as in the reference.
 pad(torso,[.13,.24,.22],coat,[.2,1.4,.01],[0,0,-.16]);
 pad(torso,[.12,.22,.22],coatShade,[-.21,1.38,.01],[0,0,.14]);
 // Her own kit: a tool pouch, a battery box wired to the helmet lamp, and a patched tear
 // in the coat mended with a square of mismatched cloth.
 pad(torso,[.15,.15,.08],canvasGrey,[.12,1.22,.16]);
 box(torso,[.15,.025,.03],dark,[.12,1.29,.17]);
 pad(torso,[.13,.15,.09],canvasGrey,[-.17,1.38,.13],[0,.28,0]);
 for(const y of [-.04,.04])box(torso,[.11,.014,.014],steel,[-.17,1.38+y,.18],[0,.28,0]);
 box(torso,[.09,.09,.01],coatShade,[.16,1.4,.145],[0,0,.2]);
 box(torso,[.05,.03,.01],idRed,[-.2,1.47,.0],[0,0,.1]);
 const head=new THREE.Group();head.position.y=1.59;torso.add(head);
 // Heavy scarf wound to the chin, with one end hanging loose over the shoulder.
 for(let i=0;i<3;i++)drum(head,.15-i*.012,.14-i*.012,.06,i===1?coatShade:canvasGrey,[0,-.21+i*.05,0],[0,0,i*.05]);
 pad(head,[.08,.18,.06],canvasGrey,[-.15,-.3,-.09],[0,0,.35]);
 // Face and the dark balaclava under the helmet.
 box(head,[.175,.21,.17],skin,[0,.0,.02]);
 pad(head,[.185,.09,.185],dark,[0,-.09,.01]);
 pad(head,[.2,.12,.2],dark,[0,.1,-.01]);
 // Short messy dark hair under the shell: a fringe over the brow and a tuft at the nape.
 pad(head,[.19,.07,.18],hair,[0,.11,.01]);
 box(head,[.15,.06,.04],hair,[0,.07,.085],[.25,0,0]);
 box(head,[.13,.08,.05],hair,[.02,.0,-.095],[-.2,0,.15]);
 // Her helmet is a worn painted workshop shell, cream like the coat, pushed back off the brow
 // so her face is clear. It sits on a soft padded liner, not a rigid military frame.
 const shellDome=new THREE.Mesh(new THREE.SphereGeometry(.185,20,16,0,Math.PI*2,0,Math.PI*.54),helmetPaint);
 shellDome.position.set(0,.105,-.035);shellDome.rotation.x=-.18;shellDome.castShadow=true;head.add(shellDome);
 const liner=new THREE.Mesh(new THREE.CylinderGeometry(.172,.178,.055,18,1,true),canvasGrey);
 liner.position.set(0,.085,-.03);liner.castShadow=true;head.add(liner);
 for(const i of [0,1,2,3,4,5]){const a=(i/6)*Math.PI*1.3-Math.PI*.15;const rivet=new THREE.Mesh(new THREE.SphereGeometry(.011,6,5),steel);rivet.position.set(Math.sin(a)*.175,.1,-.03+Math.cos(a)*.175);head.add(rivet)}
 // Hand-painted number on the side, like the markings on the rest of her kit.
 box(head,[.055,.035,.008],idRed,[-.14,.12,.04],[0,-1.2,.1]);
 // Goggles pushed up onto the shell, and a soft strap under the chin.
 const goggleBand=new THREE.Mesh(new THREE.TorusGeometry(.165,.018,8,20,Math.PI*1.1),dark);
 goggleBand.position.set(0,.09,-.03);goggleBand.rotation.set(-.1,0,-Math.PI*.55);goggleBand.castShadow=true;head.add(goggleBand);
 for(const x of [-.07,.07])drum(head,.045,.045,.03,visorGlass,[x,.17,.08],[Math.PI/2-.35,0,0]);
 hoseRun(head,[[-.14,.02,.02],[-.12,-.09,.06],[-.02,-.13,.08]],.012);
 hoseRun(head,[[.14,.02,.02],[.12,-.09,.06],[.02,-.13,.08]],.012);
 // Chin cradle, and the hoses that run from it to the chest regulator.
 drum(head,.055,.065,.07,steel,[0,-.1,.1],[.3,0,0]);
 hoseRun(head,[[.1,-.08,.08],[.17,-.14,.02],[.14,-.22,-.02]]);
 hoseRun(torso,[[.14,1.37,-.02],[.2,1.3,.04],[.08,1.24,.12],[-.12,1.3,.14]],.024);
 hoseRun(head,[[-.17,.05,0],[-.2,-.04,.03],[-.14,-.14,.07]],.022);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  // Shoulders sit just inside the coat; the arm hangs to mid-thigh.
  const arm=new THREE.Group();arm.position.set(side*.23,1.38,0);torso.add(arm);
  pad(arm,[.15,.16,.17],coat,[0,-.02,0]);
  drum(arm,.085,.075,.34,coat,[0,-.2,0]);
  pad(arm,[.14,.1,.15],canvasGrey,[0,-.36,.01]);
  drum(arm,.07,.062,.26,canvasGrey,[0,-.5,.01]);
  box(arm,[.145,.03,.145],dark,[0,-.62,.01]);
  pad(arm,[.095,.12,.12],dark,[0,-.7,.03]);
  for(let f=0;f<3;f++)box(arm,[.026,.065,.045],dark,[(f-1)*.03,-.77,.055]);
  arms.push(arm);
  // Hips at .92: thigh, knee pad, shin and a work boot whose sole meets the floor.
  const leg=new THREE.Group();leg.position.set(side*.14,.92,0);maker.add(leg);
  pad(leg,[.21,.16,.22],canvasGrey,[0,-.04,0]);
  drum(leg,.105,.095,.4,canvasGrey,[0,-.26,0]);
  pad(leg,[.19,.14,.11],coatShade,[0,-.42,.08]);
  box(leg,[.2,.03,.12],dark,[0,-.49,.07]);
  drum(leg,.085,.08,.34,dark,[0,-.65,.01]);
  pad(leg,[.17,.12,.2],dark,[0,-.84,.04]);
  box(leg,[.19,.05,.27],rust,[0,-.895,.05]);
  legs.push(leg);
 }
 // Seated lower chassis stays in view while the optical camera remains immobile.
 const lap=new THREE.Group();lap.position.set(robot.position.x,.25,robot.position.z);lap.rotation.y=Math.atan2(11,-9.5);scene.add(lap);
 for(const side of [-1,1]){box(lap,[.22,.24,.55],rust,[side*.28,0,.38]);box(lap,[.24,.3,.25],dark,[side*.28,-.08,.66]);}
 // A spanner held in the gloved hand, pointing at whatever she is working on.
 const tool=box(arms[1],[.03,.24,.035],steel,[0,-.78,.1],[1.0,0,.1]);
 box(arms[1],[.06,.06,.045],steel,[0,-.76,.2],[1.0,0,.1]);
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

