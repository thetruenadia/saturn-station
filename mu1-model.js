// MU-1 ("Maintenance Unit 0.2"): the playable character's geometry, in one place so that the
// game and the standalone model preview build exactly the same machine from the same code.
// Original outline, per 05_ART_DIRECTION.md: a small asymmetric nonhuman two-legged walker, with a
// horizontal elongated worn sage chassis, an offset single camera eye plus auxiliary sensor,
// exposed pistons and cables, forward-swept angular legs with dual-pronged articulated feet,
// chips and hazard marks. Front is +Z.
// MU-1 is built at full size and then scaled: a small maintenance walker, chest height to a
// person (1.62 m), in a station whose doors are 3.4 m. Changing this one number moves the
// whole machine, its shadow and its gait together.
export const MU1_SCALE=.5;
// MU-1's optical sensor sits at about this height once scaled, which is what the camera follows.
export const MU1_EYE=1.24*MU1_SCALE+.6;
export function createMaintenanceUnit({THREE,box,cylinder,mat,wornPaint,createAccessProbe}){
const robot=new THREE.Group();robot.scale.setScalar(MU1_SCALE);
const body=new THREE.Group();robot.add(body);
 const sage=wornPaint(0x667865,61);
 const sageLight=new THREE.MeshStandardMaterial({color:0x82917a,roughness:.72,metalness:.18});
 const sageDark=new THREE.MeshStandardMaterial({color:0x414d43,roughness:.82,metalness:.25});
 const gunmetal=new THREE.MeshStandardMaterial({color:0x242826,roughness:.4,metalness:.85});
 const jointMetal=new THREE.MeshStandardMaterial({color:0x181a19,roughness:.25,metalness:.9});
 const rawSteel=new THREE.MeshStandardMaterial({color:0x777c70,roughness:.48,metalness:.82});
 const rubber=new THREE.MeshStandardMaterial({color:0x0f1010,roughness:.9,metalness:0});
 const rust=new THREE.MeshStandardMaterial({color:0x70412b,roughness:.94,metalness:.18});
 const brass=new THREE.MeshStandardMaterial({color:0x987344,roughness:.42,metalness:.78});
 const stencil=new THREE.MeshStandardMaterial({color:0xd0cbb2,roughness:.85,metalness:.08});
 const opticGlass=new THREE.MeshStandardMaterial({color:0xff3518,emissive:0x9b170b,emissiveIntensity:1.6,roughness:.1,metalness:0});
 const blackGlass=new THREE.MeshStandardMaterial({color:0x101c19,emissive:0x183c30,emissiveIntensity:.4,roughness:.18,metalness:.25});
 const bodyBox=(parent,w,h,d,m,x,y,z)=>box(parent,w,h,d,m,x,y,z);
 function cylX(parent,r,h,m,x,y,z){return cylinder(parent,r,r,h,m,x,y,z,0,Math.PI/2)}
 function rodBetween(parent,a,b,r,material,r2=r){
   const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.clone().sub(av);
   const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r2,delta.length(),10),material);
   mesh.position.copy(av.clone().add(bv).multiplyScalar(.5));
   mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
   mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 function beam(parent,a,b,w,d,material){
   const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.clone().sub(av);
   const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,delta.length(),d),material);
   mesh.position.copy(av.clone().add(bv).multiplyScalar(.5));
   mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
   mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 function tube(parent,points,r,material,segments=24){
   const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
   const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,segments,r,7,false),material);
   mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 function label(parent,text,x,y,z,rotationY=0,size=.12,color=0xd0cbb2){
   const c=document.createElement('canvas');c.width=256;c.height=128;
   const ctx=c.getContext('2d');ctx.clearRect(0,0,256,128);
   ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.font='bold 76px sans-serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,65,240);
   const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
   const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size*2,size),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false}));
   mesh.position.set(x,y,z);mesh.rotation.y=rotationY;parent.add(mesh);return mesh;
 }
 function hazardMark(parent,x,y,z,rotationY=0){
   const s=new THREE.Shape();s.moveTo(0,.09);s.lineTo(.09,-.075);s.lineTo(-.09,-.075);s.closePath();
   const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:0x171b17,side:THREE.DoubleSide}));
   m.position.set(x,y,z);m.rotation.y=rotationY;parent.add(m);
 }
 // Maintenance Unit 0.2: custom Three.js geometry rebuilt from the reference views.
 function wedge(parent,name,rings,material){
  const v=[],indices=[];
  for(const [z,w,lo,hi,shift] of rings)v.push(shift-w,lo,z,shift+w,lo,z,shift+w,hi,z,shift-w,hi,z);
  indices.push(0,3,2,0,2,1);
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<4;j++){
  const x=i*4+j,y=i*4+(j+1)%4;indices.push(x,y,y+4,x,y+4,x+4);
  }
  const n=(rings.length-1)*4;indices.push(n,n+1,n+2,n,n+2,n+3);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(indices);geo.computeVertexNormals();
  const obj=new THREE.Mesh(geo,material);obj.name=name;obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj;
 }
 // Sculpted low, elongated body: the front is +Z, rear service boom is -Z.
 const shell=new THREE.Group();shell.position.set(0,2.48,0);body.add(shell);
 // Equipable lock-service arm, anchored to the chassis and initially hidden.
 // MU-1 has one original articulated maintenance arm, even before recovery.
 const originalArm=new THREE.Group();originalArm.name='original-arm';originalArm.position.set(-.94,-.17,.12);shell.add(originalArm);
 const originalDark=mat(0x313731,.84,.45),originalGreen=mat(0x697663,.9,.18);
 cylinder(originalArm,.2,.2,.32,originalDark,0,0,0,Math.PI/2);
 const originalUpper=box(originalArm,.19,.58,.23,originalGreen,-.13,-.35,0);originalUpper.rotation.z=-.22;
 cylinder(originalArm,.14,.14,.25,originalDark,-.22,-.65,0,Math.PI/2);
 const originalFore=box(originalArm,.17,.55,.18,originalGreen,-.27,-.94,.05);originalFore.rotation.z=.12;
 box(originalArm,.25,.17,.2,originalDark,-.3,-1.24,.06);
 const originalJaws=[];
 for(const side of [-1,1]){const jaw=box(originalArm,.07,.24,.09,originalDark,-.3+side*.1,-1.4,.06);originalJaws.push({jaw,side})}
 // Standard manipulator retrofit: a short keyed probe fitted between its existing fingers.
 const doorAccessProbe=createAccessProbe(THREE);originalArm.add(doorAccessProbe);
 const mountedArm=new THREE.Group();mountedArm.name='mounted-service-arm';mountedArm.position.set(.91,-.13,.33);shell.add(mountedArm);
 const factoryYellow=wornPaint(0xc69a3d,73),factoryBlack=mat(0x222521,.7,.55),factorySteel=mat(0x77796c,.6,.68);
 cylinder(mountedArm,.23,.23,.35,factoryBlack,0,0,0,Math.PI/2);
 box(mountedArm,.31,.18,.31,factoryYellow,0,-.1,0);
 const factoryUpper=box(mountedArm,.26,.55,.3,factoryYellow,.12,-.38,.02);factoryUpper.rotation.z=.28;
 cylinder(mountedArm,.18,.18,.33,factorySteel,.23,-.66,.05,Math.PI/2);
 const factoryFore=box(mountedArm,.3,.58,.27,factoryYellow,.3,-.98,.1);factoryFore.rotation.z=-.12;
 for(let i=0;i<4;i++){const stripe=box(mountedArm,.32,.075,.3,factoryBlack,.3,-.78-i*.13,.1);stripe.rotation.z=-.12}
 box(mountedArm,.38,.2,.31,factoryBlack,.34,-1.33,.13);
 for(const side of [-1,1]){const jaw=box(mountedArm,.085,.33,.12,factorySteel,.34+side*.17,-1.55,.13);jaw.rotation.z=side*.19}
 // Exposed actuator housings and cable runs on both mechanical arms.
 for(const rig of [originalArm,mountedArm]){
  const colour=rig===originalArm?originalGreen:factoryYellow;
  for(const y of [-.35,-.92]){cylinder(rig,.11,.11,.11,factorySteel,.2,y,.24,Math.PI/2);cylinder(rig,.06,.06,.13,factoryBlack,.2,y,.33,Math.PI/2)}
  const cable=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-.05,-.1),new THREE.Vector3(-.15,-.5,-.26),new THREE.Vector3(.15,-.9,-.24),new THREE.Vector3(.3,-1.24,-.08)]);
  rig.add(new THREE.Mesh(new THREE.TubeGeometry(cable,18,.045,8,false),factoryBlack));
  for(let i=0;i<3;i++)box(rig,.16,.05,.25,colour,.13,-.47-i*.16,.07);
 }
 mountedArm.visible=false;

 // The recovered industrial claw, fitted in place of the left gripper. It is a
 // heavy yard tool, not a service hand: a thick wrist, a short boom and three
 // coarse fingers. Hidden until the claw is actually fitted at the station.
 const clawArm=new THREE.Group();clawArm.name='industrial-claw-arm';
 clawArm.position.copy(originalArm.position);shell.add(clawArm);
 cylinder(clawArm,.24,.24,.36,factoryBlack,0,0,0,Math.PI/2);
 const clawBoom=box(clawArm,.26,.62,.3,factoryYellow,-.14,-.36,.02);clawBoom.rotation.z=-.24;
 for(let i=0;i<3;i++){const stripe=box(clawArm,.27,.07,.31,factoryBlack,-.14,-.2-i*.17,.02);stripe.rotation.z=-.24}
 cylinder(clawArm,.18,.18,.32,factorySteel,-.26,-.7,.04,Math.PI/2);
 const clawFore=box(clawArm,.28,.5,.28,factoryYellow,-.3,-1,.06);clawFore.rotation.z=.1;
 box(clawArm,.36,.2,.3,factoryBlack,-.32,-1.3,.06);
 const clawFingers=[];
 for(const a of [0,2.1,4.2]){
  const finger=new THREE.Group();finger.position.set(-.32,-1.4,.06);finger.rotation.y=a;clawArm.add(finger);
  const upper=box(finger,.1,.3,.11,factorySteel,0,-.12,.11);upper.rotation.x=.3;
  const tip=box(finger,.08,.18,.09,factoryBlack,0,-.3,.1);tip.rotation.x=-.42;
  clawFingers.push(finger);
 }
 clawArm.visible=false;

 // Main load-bearing chassis is narrow in height and extended along the travel axis.
 wedge(shell,'Main low-profile cast wedge',[
  [-1.02,.49,-.23,.26,-.06],[-.77,.58,-.27,.35,-.04],
  [-.25,.63,-.29,.39,-.02],[.18,.62,-.28,.33,.02],
  [.60,.55,-.27,.23,.07],[1.03,.45,-.24,.16,.10],
  [1.18,.34,-.17,.10,.10]
 ],sage);
 // Raised rear engine fairing and long, offset left rear service boom.
 wedge(shell,'Raised rear upper fairing',[
  [-1.08,.40,.10,.33,-.09],[-.84,.48,.12,.47,-.08],
  [-.38,.49,.15,.48,-.07],[-.11,.38,.13,.40,-.06]
 ],sageLight);
 wedge(shell,'Offset left rear service boom',[
  [-1.42,.18,.15,.34,-.48],[-1.24,.19,.15,.36,-.49],
  [-.77,.18,.17,.37,-.48],[-.58,.15,.16,.32,-.48]
 ],sageLight);
 // Projecting front-right armour has a faceted side, rather than a second box.
 wedge(shell,'Angular front optic cheek',[
  [-.32,.25,-.23,.30,.42],[.22,.28,-.26,.30,.43],
  [.70,.25,-.25,.22,.43],[1.11,.18,-.18,.12,.39],
  [1.24,.12,-.10,.055,.36]
 ],sageLight);
 // Opposite cheek is shorter, leaving an intentionally asymmetric silhouette.
 wedge(shell,'Short left front cheek',[
  [-.29,.14,-.21,.30,-.48],[.22,.17,-.23,.27,-.48],
  [.69,.13,-.21,.19,-.43],[1.02,.09,-.12,.10,-.39]
 ],sage);
 // Dark inset top access panel and thin raised surrounding lip.
 const chassisHatch=bodyBox(shell,.69,.018,.74,gunmetal,.03,.401,.16);
 chassisHatch.rotation.x=-.10;
 const hatchInset=bodyBox(shell,.61,.019,.64,sageDark,.03,.420,.16);
 hatchInset.rotation.x=-.10;
 // Rear mechanical vent and raised service identification panel.
 bodyBox(shell,.60,.15,.21,sageLight,-.48,.30,-1.30);
 bodyBox(shell,.35,.035,.15,gunmetal,.15,.485,-.68);
 for(const side of [-1,1]){
  for(const z of [-.56,.02,.56,.94]){
   cylX(shell,.017,.018,rawSteel,side*(z>.70?.51:.63),.13,z);
  }
 }
 label(shell,'ば',-.52,.38,-1.414,0,.15);
 label(shell,'の',-.03,-.05,1.195,0,.085,0xb6b49e);
 // Front-right primary optic: deeply recessed into a thick metal collar.
 const optic=new THREE.Group();optic.position.set(.67,-.065,.94);optic.rotation.y=Math.PI/2;shell.add(optic);
 const opticCup=new THREE.Mesh(new THREE.CylinderGeometry(.19,.22,.16,20),jointMetal);opticCup.rotation.x=Math.PI/2;optic.add(opticCup);
 const opticRim=new THREE.Mesh(new THREE.TorusGeometry(.148,.035,10,32),rawSteel);opticRim.position.z=.09;optic.add(opticRim);
 const lens=new THREE.Mesh(new THREE.SphereGeometry(.105,20,16),opticGlass);lens.position.z=.105;optic.add(lens);
 const lensCore=new THREE.Mesh(new THREE.SphereGeometry(.035,12,10),new THREE.MeshBasicMaterial({color:0xffa16b}));lensCore.position.set(-.025,.022,.18);optic.add(lensCore);
 const opticLight=new THREE.PointLight(0xff3217,.45,1.3);opticLight.position.set(.64,2.40,1.04);body.add(opticLight);
 // Rear-right secondary sensor pod, visibly distinct from the main chassis.
 // Structural pedestal ties the raised sensor assembly into the chassis below.
 bodyBox(body,.30,.37,.31,gunmetal,.39,2.72,-.66);
 const sensor=new THREE.Group();sensor.position.set(.39,2.99,-.66);body.add(sensor);
 bodyBox(sensor,.32,.25,.36,gunmetal,0,0,0);
 bodyBox(sensor,.27,.12,.27,sageDark,0,.16,-.015);
 const sensorLens=new THREE.Mesh(new THREE.SphereGeometry(.065,14,12),blackGlass);sensorLens.position.set(0,-.015,.205);sensor.add(sensorLens);
 cylX(sensor,.09,.36,rawSteel,0,-.03,-.02);
 // Flush service access panel behind the sensor.
 bodyBox(body,.27,.23,.29,sageDark,-.31,2.79,-.48);
 const service=new THREE.Group();service.position.set(-.31,2.94,-.48);body.add(service);
 bodyBox(service,.36,.035,.30,gunmetal,0,0,0);
 bodyBox(service,.30,.025,.24,sageLight,0,.024,0);
 for(const x of [-.13,.13])cylX(service,.018,.04,rawSteel,x,.045,-.10);
 // Heavy pelvis tucked directly beneath the chassis.
 bodyBox(body,.88,.29,.66,gunmetal,0,1.96,-.035);
 bodyBox(body,.62,.19,.54,jointMetal,0,1.77,-.02);
 bodyBox(body,.42,.12,.42,rawSteel,0,1.67,-.02);
 // Symmetrical hip drums and outboard service housings.
 for(const side of [-1,1]){
   cylX(body,.29,.24,jointMetal,side*.51,1.91,0);
   cylX(body,.225,.28,gunmetal,side*.53,1.91,0);
   cylX(body,.125,.30,rawSteel,side*.55,1.91,0);
   cylX(body,.067,.32,jointMetal,side*.57,1.91,0);
   bodyBox(body,.23,.22,.29,sageDark,side*.69,1.80,-.025);
   bodyBox(body,.19,.16,.035,rawSteel,side*.69,1.80,.13);
   hazardMark(body,side*.69,1.80,.151);
 }
 // Three thick ribbed conduits descend from the belly to the hip assembly.
 for(let i=-1;i<=1;i++){
   const x=i*.14;
   tube(body,[[x,2.22,.27],[x*1.15,2.10,.34],[x*1.35,1.98,.30],[x*1.6,1.83,.16]],.045,rubber,24);
   for(let j=0;j<7;j++){
     const ring=new THREE.Mesh(new THREE.TorusGeometry(.047,.012,6,12),gunmetal);
     ring.position.set(x,2.13-j*.042,.32-j*.018);ring.rotation.x=Math.PI/2;body.add(ring);
   }
 }
 // Brass hydraulic feed lines run down the outer rear of the pelvis.
 for(const side of [-1,1]){
   tube(body,[[side*.31,2.18,-.43],[side*.42,2.04,-.53],[side*.54,1.90,-.47],[side*.61,1.78,-.34]],.022,brass,20);
 }
 // Folded two-stage belly manipulator with a small two-prong claw.
 const manipulator=new THREE.Group();manipulator.position.set(-.05,1.70,-.42);body.add(manipulator);
 bodyBox(manipulator,.20,.13,.34,gunmetal,0,0,-.08);
 bodyBox(manipulator,.13,.11,.27,rawSteel,0,-.02,-.31);
 rodBetween(manipulator,[0,-.02,-.40],[0,-.02,-.60],.045,gunmetal);
 for(const side of [-1,1])rodBetween(manipulator,[0,-.02,-.60],[side*.085,-.045,-.76],.019,rawSteel);
 // Compact reverse-jointed legs. The thigh sweeps backwards; the shin returns forwards.
 const legs=[];
 for(const side of [-1,1]){
   const hip=new THREE.Group();hip.position.set(side*.53,1.88,0);robot.add(hip);
   cylX(hip,.23,.22,jointMetal,0,0,0);
   cylX(hip,.17,.25,gunmetal,side*.015,0,0);
   cylX(hip,.085,.28,rawSteel,side*.025,0,0);
   // Thigh: a substantial armoured upper segment, angled out and rearward.
   const thighA=[0,-.10,0],thighB=[side*.28,-.77,-.39];
   beam(hip,thighA,thighB,.27,.34,sageDark);
   beam(hip,[side*.015,-.15,.12],[side*.13,-.61,-.045],.20,.075,sage);
   beam(hip,[side*.02,-.17,-.14],[side*.14,-.61,-.30],.055,.06,rawSteel);
   // Reverse knee projects behind the leg, with paired clevis plates and pin.
   const knee=new THREE.Group();knee.position.set(...thighB);hip.add(knee);
   const kneeCore=new THREE.Mesh(new THREE.SphereGeometry(.145,16,12),jointMetal);knee.add(kneeCore);
   cylX(knee,.12,.29,rawSteel,0,0,0);
   for(const s of [-1,1]){
     const cheek=bodyBox(knee,.055,.25,.23,gunmetal,s*.13,0,-.015);
     cheek.rotation.z=-.12;
     const pin=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.045,12),rawSteel);
     pin.rotation.z=Math.PI/2;pin.position.set(s*.17,0,0);knee.add(pin);
   }
   // Shin angles forward below the backward knee.
   const shinA=[0,-.04,0],shinB=[-side*.18,-.88,.58];
   beam(knee,shinA,shinB,.13,.16,gunmetal);
   // Removable green shin armour sleeve on the forward face.
   const sleeve=beam(knee,[side*.015,-.12,.075],[-side*.035,-.62,.38],.23,.20,sage);
   beam(knee,[side*.015,-.12,.18],[-side*.035,-.60,.47],.17,.045,sageLight);
   label(knee,'09',-side*.035,-.40,.495,0,.045,0xc9c8ac);
   // Large visible piston spans the front of the reverse knee.
   rodBetween(knee,[-side*.11,-.12,.14],[-side*.07,-.59,.43],.035,rawSteel,.045);
   rodBetween(knee,[-side*.11,-.12,.14],[-side*.10,-.43,.29],.052,jointMetal,.052);
   tube(knee,[[-side*.04,-.16,-.08],[-side*.08,-.34,-.10],[-side*.06,-.53,.02],[-side*.03,-.66,.26]],.014,rubber,18);
   for(let j=0;j<3;j++){
     const clip=bodyBox(knee,.045,.045,.045,brass,-side*.02,-.25-j*.14,.12+j*.055);
   }
   // Two-axis ankle, broad low foot plate, two forward toes and rear heel spur.
   const ankle=new THREE.Group();ankle.position.set(...shinB);knee.add(ankle);
   cylX(ankle,.105,.20,jointMetal,0,-.015,0);
   bodyBox(ankle,.34,.10,.34,gunmetal,0,-.12,.08);
   bodyBox(ankle,.29,.035,.28,rawSteel,0,-.06,.09);
   for(const s of [-1,1]){
     const toe=bodyBox(ankle,.105,.075,.37,rawSteel,s*.105,-.17,.32);
     toe.rotation.x=-.12;
     const toeCap=bodyBox(ankle,.11,.07,.13,sageDark,s*.105,-.205,.55);
     toeCap.rotation.x=-.20;
   }
   bodyBox(ankle,.22,.08,.23,sageDark,0,-.16,-.17);
   rodBetween(ankle,[-.10,-.02,-.02],[-.10,-.15,.18],.022,brass);
   legs.push({hip,knee,side,ankle,thighB,shinB,plant:null,lastSwing:true});
 }
 // Scattered paint loss is concentrated on exposed edges, not evenly tiled.
 for(let i=0;i<15;i++){
   const x=-.76+((i*17)%150)/100,z=-.47+((i*29)%90)/100;
   const chip=bodyBox(shell,.025+(i%3)*.012,.014,.035+(i%2)*.02,i%4===0?rust:rawSteel,x,.20+(i%4)*.045,z);
   chip.rotation.y=(i%5)*.17;
 }
 for(const side of [-1,1])for(let i=0;i<3;i++){
   const rivet=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),rawSteel);
   rivet.position.set(side*.84,-.20,-.34+i*.28);shell.add(rivet);
 }
return {robot,body,shell,legs,originalArm,clawArm,clawFingers,originalJaws,originalFore,originalUpper,mountedArm,factoryUpper,factoryFore,doorAccessProbe,opticLight,optic,sensor,service,manipulator,
 materials:{sage,sageLight,sageDark,gunmetal,jointMetal,rawSteel,rubber,rust,brass,stencil,opticGlass,blackGlass},
 helpers:{bodyBox,cylX,rodBetween,beam,tube,label,hazardMark,wedge}};
}
