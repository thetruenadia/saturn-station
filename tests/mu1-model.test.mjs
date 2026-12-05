// Builds MU-1 from its own module, the same code the game and the model preview use.
import test from 'node:test';import assert from 'node:assert/strict';
const THREE=await import(process.env.THREE_MODULE||'three');
const {createAccessProbe}=await import('../access-probe.js');
const {createMaintenanceUnit}=await import('../mu1-model.js');

function canvasStub(){
 const ctx=new Proxy({},{get:(_,k)=>k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}});
 return {width:0,height:0,getContext:()=>ctx};
}
globalThis.document??={createElement:canvasStub};
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const box=(p,w,h,d,m,x,y,z,cast=true)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;p.add(o);return o};
const cylinder=(p,r1,r2,h,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),m);o.position.set(x,y,z);o.rotation.x=rx;o.rotation.z=rz;p.add(o);return o};
const wornPaint=()=>mat(0x667865,.97,.08);
const build=()=>createMaintenanceUnit({THREE,box,cylinder,mat,wornPaint,createAccessProbe});

test('MU-1 builds from its module with the parts the game drives',()=>{
 const mu1=build();
 for(const key of ['robot','body','shell','legs','originalArm','originalJaws','originalFore','mountedArm','factoryFore','doorAccessProbe','opticLight'])
  assert(mu1[key],'missing '+key);
 assert.equal(mu1.legs.length,2);
 assert.equal(mu1.mountedArm.visible,false,'the recovered arm starts stowed');
 assert.equal(mu1.doorAccessProbe.visible,false,'the probe starts uninstalled');
 assert(mu1.robot.getObjectByName('mounted-service-arm'));
 assert(mu1.robot.getObjectByName('door-access-probe'));
});

test('MU-1 keeps the silhouette the art direction describes',()=>{
 const mu1=build();mu1.robot.updateMatrixWorld(true);
 const size=new THREE.Box3().setFromObject(mu1.robot).getSize(new THREE.Vector3());
 // "horizontal elongated worn sage chassis" and "two-legged walker": wider than tall it is not,
 // but the chassis itself must stay long and low rather than becoming an upright torso.
 // Measure the hull without the arms that hang off it.
 for(const arm of [mu1.originalArm,mu1.mountedArm,mu1.clawArm])arm.removeFromParent();
 mu1.robot.updateMatrixWorld(true);
 const shell=new THREE.Box3().setFromObject(mu1.shell).getSize(new THREE.Vector3());
 assert(shell.z>shell.y*1.5,`chassis stays elongated along the travel axis (z ${shell.z.toFixed(2)} vs y ${shell.y.toFixed(2)})`);
 assert(size.y>1.5,'the walker stands on its legs');
});
