import {MAKER_EXIT_ROUTE} from './room-layout.js';
import * as THREE from 'three';
import {sampleOpening,OPENING_DURATION} from './opening-timeline.mjs';

// Owns only cinematic presentation. Workshop, robot, door and gameplay stay in the host scene.
export function createMakerOpening({scene,robot,leftLeaf,rightLeaf,viewport,onComplete,isSoundEnabled=()=>true}){
 const camera=new THREE.PerspectiveCamera(66,1,.05,100);
 // Optical sensor of the seated/slumped MU-1, at the existing repair-bay spawn.
 camera.position.set(robot.position.x,.92,robot.position.z);
 camera.lookAt(2,1.35,-3.5);camera.rotateZ(-.075);
 // Palette and parts follow the Maker character sheet (Concept_Art/maker/, 5 Dec 2026):
 // cream hooded cape over a coat, charcoal scarf, dark baggy trousers with knee patches,
 // tall laced boots, a riveted cream helmet with a red disc and a thin antenna, and a
 // back-mounted equipment box feeding hoses up to the helmet.
 const coat=new THREE.MeshStandardMaterial({color:0xc9bd9c,roughness:.96});
 const coatShade=new THREE.MeshStandardMaterial({color:0xb0a483,roughness:.97});
 const capeCloth=new THREE.MeshStandardMaterial({color:0xd3c7a6,roughness:.97});
 const rust=new THREE.MeshStandardMaterial({color:0x9a5838,roughness:.9});
 const idRed=new THREE.MeshStandardMaterial({color:0xb2452c,roughness:.88});
 const dark=new THREE.MeshStandardMaterial({color:0x3a3a36,roughness:.95});
 const scarfCloth=new THREE.MeshStandardMaterial({color:0x55544c,roughness:.98});
 const canvasGrey=new THREE.MeshStandardMaterial({color:0x7a7566,roughness:.97});
 const helmetPaint=new THREE.MeshStandardMaterial({color:0xcfc5a6,roughness:.92,metalness:.06});
 const steel=new THREE.MeshStandardMaterial({color:0x5c5f5a,roughness:.5,metalness:.7});
 const hoseRubber=new THREE.MeshStandardMaterial({color:0x33312c,roughness:.9});
 const hair=new THREE.MeshStandardMaterial({color:0x241f1c,roughness:.95});
 const skin=new THREE.MeshStandardMaterial({color:0xc39a79,roughness:.9});
 const maker=new THREE.Group();scene.add(maker);
 const torso=new THREE.Group();maker.add(torso);
 function box(parent,size,material,pos,rot){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 function soft(parent,size,material,pos,rot){const m=new THREE.Mesh(new THREE.BoxGeometry(...size,2,2,2),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 function limb(parent,rTop,rBottom,length,material,pos,rot,segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBottom,length,segments),material);m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=true;parent.add(m);return m;}
 function hoseRun(parent,points,radius=.016){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const m=new THREE.Mesh(new THREE.TubeGeometry(curve,22,radius,6,false),hoseRubber);m.castShadow=true;parent.add(m);return m;
 }
 // Human scale: 1.70 m to the crown, hips at 0.90 m, shoulders 0.42 m across.
 // Body under the cape: coat, belt, dark trousers.
 limb(torso,.14,.19,.4,coat,[0,.74,0]);
 soft(torso,[.3,.38,.2],coat,[0,1.16,0]);
 limb(torso,.12,.14,.34,coatShade,[0,1.14,0]);
 box(torso,[.31,.045,.21],dark,[0,.98,0]);
 box(torso,[.055,.06,.025],steel,[0,.98,.11]);
 // Hooded cape, layered and ragged at the hem, hanging to mid-thigh over one shoulder.
 const cape=new THREE.Group();cape.position.set(0,1.34,0);torso.add(cape);
 // A poncho open down the front: it covers the back and shoulders, and the coat, belt and
 // pouches stay visible between its edges. Not a bell, and not a closed tube.
 const capeShell=new THREE.Mesh(new THREE.CylinderGeometry(.17,.215,.34,16,1,true,Math.PI*.3,Math.PI*1.4),capeCloth);
 capeShell.position.set(0,-.17,0);capeShell.castShadow=true;capeShell.material.side=THREE.DoubleSide;cape.add(capeShell);
 const capeHem=new THREE.Mesh(new THREE.CylinderGeometry(.213,.218,.05,16,1,true,Math.PI*.3,Math.PI*1.4),coatShade);
 capeHem.position.set(0,-.35,0);capeHem.material.side=THREE.DoubleSide;cape.add(capeHem);
 // One corner thrown back over the shoulder, the way it is drawn on the sheet.
 soft(cape,[.13,.22,.07],capeCloth,[.16,-.16,-.02],[0,0,-.3]);
 // Red identification band and the 整備 panel, painted on the cape as on the sheet.
 // Red marking band across the chest of the cape, and the painted maintenance panel beside it.
 const band=new THREE.Mesh(new THREE.CylinderGeometry(.19,.197,.028,14,1,true,Math.PI*.95,Math.PI*.5),idRed);
 band.position.set(0,-.12,0);band.material.side=THREE.DoubleSide;cape.add(band);
 const panel=new THREE.Mesh(new THREE.PlaneGeometry(.075,.1),coatShade);
 panel.position.set(-.14,-.2,-.12);panel.rotation.y=-2.3;cape.add(panel);
 // The hood lies back on her shoulders, bunched behind the neck.
 const hood=new THREE.Mesh(new THREE.SphereGeometry(.13,14,12,0,Math.PI*2,0,Math.PI*.75),capeCloth);
 hood.position.set(0,.06,-.11);hood.rotation.x=.6;hood.castShadow=true;cape.add(hood);
 soft(cape,[.26,.12,.14],capeCloth,[0,.02,-.06]);
 // Equipment box on her back, hoses running up to the helmet.
 const pack=soft(torso,[.17,.2,.1],canvasGrey,[0,1.22,-.16]);
 for(const y of [1.15,1.29])box(torso,[.15,.015,.012],steel,[0,y,-.215]);
 box(torso,[.05,.06,.03],steel,[.06,1.3,-.2]);
 // Chest pouches on a strap, the way she carries parts while working.
 soft(torso,[.09,.11,.06],canvasGrey,[.15,.98,.08]);
 soft(torso,[.08,.1,.05],canvasGrey,[-.15,.99,.06]);
 box(torso,[.26,.025,.03],dark,[0,1.14,.11],[0,0,.18]);
 const head=new THREE.Group();head.position.y=1.45;torso.add(head);
 // Heavy charcoal scarf wound to the chin, one end hanging.
 limb(head,.092,.115,.1,scarfCloth,[0,-.12,0]);
 soft(head,[.085,.16,.055],scarfCloth,[-.085,-.24,-.02],[0,0,.3]);
 limb(head,.048,.052,.05,skin,[0,-.035,0]);
 // Face: drawn in ink on a canvas rather than modelled, so she has eyes and an expression at
 // the size the player actually sees her. Lines follow the character sheet's linework.
 function faceTexture(){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  g.clearRect(0,0,256,256);
  g.fillStyle='#c39a79';g.fillRect(0,0,256,256);
  // soft shadow under the helmet brow and along the right cheek
  const shade=g.createLinearGradient(0,0,0,110);shade.addColorStop(0,'#6d4f3c88');shade.addColorStop(1,'#6d4f3c00');
  g.fillStyle=shade;g.fillRect(0,0,256,110);
  g.fillStyle='#b0836433';g.fillRect(168,96,88,150);
  g.lineCap='round';g.lineJoin='round';g.strokeStyle='#2b211c';
  // brows
  g.lineWidth=9;g.beginPath();g.moveTo(54,118);g.quadraticCurveTo(84,106,112,118);g.stroke();
  g.beginPath();g.moveTo(144,118);g.quadraticCurveTo(172,106,202,118);g.stroke();
  // eyes: upper lash line, iris, pupil, highlight
  for(const x of [84,172]){
   g.lineWidth=11;g.beginPath();g.moveTo(x-32,152);g.quadraticCurveTo(x,137,x+32,154);g.stroke();
   g.lineWidth=3;g.beginPath();g.moveTo(x-26,172);g.quadraticCurveTo(x,180,x+26,170);g.stroke();
   g.fillStyle='#4f5d57';g.beginPath();g.arc(x,164,15,0,Math.PI*2);g.fill();
   g.fillStyle='#17120f';g.beginPath();g.arc(x,164,8,0,Math.PI*2);g.fill();
   g.fillStyle='#eae3d2';g.beginPath();g.arc(x-5,157,4,0,Math.PI*2);g.fill();
  }
  // nose and mouth, kept light
  g.strokeStyle='#7a5744';g.lineWidth=4;g.beginPath();g.moveTo(128,176);g.lineTo(124,202);g.lineTo(134,206);g.stroke();
  g.strokeStyle='#5d3c30';g.lineWidth=5;g.beginPath();g.moveTo(110,226);g.quadraticCurveTo(128,232,146,224);g.stroke();
  // cheek hatching, as in the ink sheet
  g.strokeStyle='#8a5f4a66';g.lineWidth=3;
  for(let i=0;i<6;i++){g.beginPath();g.moveTo(44+i*7,192+i*2);g.lineTo(62+i*7,184+i*2);g.stroke();}
  for(let i=0;i<5;i++){g.beginPath();g.moveTo(190+i*6,190+i*2);g.lineTo(206+i*6,182+i*2);g.stroke();}
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex;
 }
 const faceMat=new THREE.MeshStandardMaterial({map:faceTexture(),roughness:.92});
 // Head block: the drawn face on the front, skin on the rest.
 const faceOrder=[skin,skin,skin,skin,faceMat,skin];
 const headBlock=new THREE.Mesh(new THREE.BoxGeometry(.125,.15,.13,2,2,2),faceOrder);
 headBlock.position.set(0,.05,.01);headBlock.castShadow=true;head.add(headBlock);
 soft(head,[.128,.055,.125],hair,[0,.098,-.01]);
 box(head,[.105,.035,.025],hair,[0,.085,.062],[.35,0,0]);
 for(const x of [-1,1])box(head,[.022,.07,.03],hair,[x*.06,.06,.055],[0,0,x*.2]);
 box(head,[.08,.06,.04],hair,[.015,.03,-.07],[-.2,0,.15]);
 // Riveted cream helmet: a faceted shell sitting low at the back, open at the face.
 const dome=new THREE.Mesh(new THREE.SphereGeometry(.125,16,12,0,Math.PI*2,0,Math.PI*.62),helmetPaint);
 dome.position.set(0,.085,-.055);dome.rotation.x=-.12;dome.castShadow=true;head.add(dome);
 soft(head,[.21,.08,.17],helmetPaint,[0,.125,-.05]);
 // A short brow lip above the eyes, not a visor over them.
 box(head,[.19,.022,.05],helmetPaint,[0,.1,.045],[.25,0,0]);
 const liner=new THREE.Mesh(new THREE.CylinderGeometry(.126,.13,.035,16,1,true),dark);
 liner.position.set(0,.06,-.05);head.add(liner);
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const rivet=new THREE.Mesh(new THREE.SphereGeometry(.009,6,5),steel);rivet.position.set(Math.sin(a)*.12,.1,-.05+Math.cos(a)*.12);head.add(rivet)}
 // The red disc on the side of the shell, and the thin antenna behind it.
 const disc=new THREE.Mesh(new THREE.CircleGeometry(.038,16),idRed);
 disc.position.set(-.112,.105,-.03);disc.rotation.y=-Math.PI/2;head.add(disc);
 limb(head,.004,.004,.3,steel,[-.09,.32,-.09],[0,0,.08]);
 box(head,[.02,.03,.02],steel,[-.09,.17,-.09]);
 // Hose fittings at the cheeks, with the hoses looping down to the back box.
 for(const x of [-1,1]){
  box(head,[.035,.05,.05],steel,[x*.125,.0,.03]);
  limb(head,.022,.022,.03,steel,[x*.15,0,.03],[0,0,Math.PI/2]);
 }
 hoseRun(head,[[.16,0,.03],[.2,-.1,-.02],[.14,-.22,-.12]],.014);
 hoseRun(head,[[-.16,0,.03],[-.2,-.1,-.02],[-.14,-.22,-.12]],.014);
 hoseRun(torso,[[.14,1.33,-.1],[.1,1.28,-.2],[.04,1.3,-.21]],.014);
 hoseRun(torso,[[-.14,1.33,-.1],[-.1,1.28,-.2],[-.04,1.3,-.21]],.014);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  // Shoulders at 1.38 m; the cape covers the upper arm, so only the forearm and glove show.
  const arm=new THREE.Group();arm.position.set(side*.18,1.32,0);torso.add(arm);
  soft(arm,[.11,.11,.13],coat,[0,0,0]);
  limb(arm,.055,.045,.28,coat,[0,-.16,0]);
  limb(arm,.042,.038,.24,coatShade,[0,-.38,.01]);
  box(arm,[.085,.02,.085],dark,[0,-.49,.01]);
  soft(arm,[.07,.095,.085],dark,[0,-.55,.02]);
  // A small bracer pouch on the forearm, as on the sheet.
  if(side===-1)soft(arm,[.06,.07,.05],canvasGrey,[0,-.36,.06]);
  arms.push(arm);
  // Baggy dark trousers, knee patches, tall laced boots.
  const leg=new THREE.Group();leg.position.set(side*.1,.9,0);maker.add(leg);
  limb(leg,.08,.075,.42,dark,[0,-.22,0]);
  soft(leg,[.13,.1,.11],canvasGrey,[0,-.4,.05]);
  limb(leg,.07,.055,.3,dark,[0,-.58,0]);
  soft(leg,[.1,.17,.12],coatShade,[0,-.78,.01]);
  for(const y of [-.72,-.78,-.84])box(leg,[.105,.012,.11],dark,[0,y,.02]);
  box(leg,[.11,.04,.19],dark,[0,-.87,.04]);
  legs.push(leg);
 }
 // A spanner held in the gloved hand.
 const tool=box(arms[1],[.022,.2,.025],steel,[0,-.63,.06],[.9,0,.1]);
 box(arms[1],[.045,.05,.03],steel,[0,-.625,.14],[.9,0,.1]);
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

