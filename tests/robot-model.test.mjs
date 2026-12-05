// Builds the real MU-1 block from prototype-3d.js with three.js in Node.
// Geometry cannot be judged here, but a missing identifier, a broken helper call or a lost
// named mount would otherwise only show up as a blank screen in the browser.
import vm from 'node:vm';import {readFileSync} from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
const THREE=await import(process.env.THREE_MODULE||'three');
const {createAccessProbe}=await import('../access-probe.js');
const source=readFileSync(new URL('../prototype-3d.js',import.meta.url),'utf8');

function canvasStub(){
 const ctx=new Proxy({},{get:(_,k)=>k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}});
 return {width:0,height:0,getContext:()=>ctx};
}
function build(){
 const context=vm.createContext({THREE,createAccessProbe,document:{createElement:canvasStub},console});
 // Helpers first, then the robot block, exactly as the browser evaluates them.
 const helpers=['const mat=','function box(','function cylinder(','function wornPaint('];
 const from=source.indexOf(helpers[0]),to=source.indexOf('// Forward is +Z.');
 let chunk=source.slice(from,source.indexOf('\n',source.indexOf('const mat=')))+'\n';
 for(const h of helpers.slice(1)){const a=source.indexOf(h);const b=source.indexOf('\nfunction ',a+1);chunk+=source.slice(a,source.indexOf('\n}',a)+2)+'\n'}
 chunk+='const scene=new THREE.Group();\n';
 chunk+=source.slice(to,source.indexOf('robot.position.set(-9,0,6)'));
 chunk+='\nglobalThis.out={robot,shell,body,legs,originalArm,secondArm,clawArm,mountedArm,doorAccessProbe,originalJaws,originalHand,originalFore,factoryFore,optic,sensor,opticLight};';
 vm.runInContext(chunk,context);
 return context.globalThis?.out??vm.runInContext('out',context);
}

test('MU-1 builds without missing references and keeps its named mounts',()=>{
 const o=build();
 assert.equal(o.robot.isObject3D,true);
 for(const name of ['original-arm','second-arm','industrial-claw-arm','mounted-service-arm','door-access-probe'])
  assert(o.robot.getObjectByName(name),'missing mount '+name);
 // The recovered factory arm and the fitted claw start hidden; MU-1's own two arms do not.
 assert.equal(o.mountedArm.visible,false);
 assert.equal(o.clawArm.visible,false);
 assert.equal(o.originalArm.visible,true);
 assert.equal(o.secondArm.visible,true);
 assert.equal(o.doorAccessProbe.visible,false);
 // The probe rides on the left hand, so stowing that arm stows the probe with it.
 let p=o.doorAccessProbe,onLeft=false;while(p){if(p===o.originalArm)onLeft=true;p=p.parent}
 assert(onLeft,'access probe must hang off the left manipulator');
});

test('MU-1 has two forward-kneed legs with hips outboard of the chassis',()=>{
 const o=build();
 assert.equal(o.legs.length,2);
 for(const l of o.legs){
  assert.equal(l.kneeForward,true,'legs bend forward, as in the 3D model views');
  assert(Math.abs(l.hip.position.x)>.5,'hips sit outboard on the motor pods');
  assert(l.thighB[2]>0,'thigh sweeps forward');
  assert(l.shinB[2]<0,'shin returns under the body');
  assert(l.ankle&&l.knee);
 }
});

test('the chassis reads as one long low hull rather than a tall box',()=>{
 const o=build();
 for(const arm of [o.originalArm,o.secondArm,o.clawArm,o.mountedArm])arm.removeFromParent();
 o.robot.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(o.shell);
 const size=bounds.getSize(new THREE.Vector3());
 assert(size.z>size.x*1.5,'hull is elongated along the travel axis');
 assert(size.y<size.z*.75,'hull stays low');
});

test('the primary optic is offset to one side rather than centred', ()=>{
 const o=build();
 assert(Math.abs(o.optic.position.x)>.2);
 assert(o.optic.position.z>.3,'optic looks forward');
 assert(o.sensor.position.x*o.optic.position.x<0,'secondary sensor sits on the opposite side');
});
