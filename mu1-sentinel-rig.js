import * as THREE from 'three';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';

// The source mesh faces glTF +Z. Its exported skin is already floor-aligned.
export async function installMU1Model({body,originalArm,mountedArm,clawArm,probe}){
 const {scene:model}=await new GLTFLoader().loadAsync(new URL('./assets/models/mu1-sentinel.glb',import.meta.url).href);
 const bones={};model.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
 for(const name of ['chest','upperArm_L','upperArm_R','forearm_L','forearm_R','hand_L','thigh_L','thigh_R','shin_L','shin_R','foot_L','foot_R']){
  if(!bones[name])throw new Error('MU1 skin missing '+name);
 }
 // Keep the gameplay arm objects as attachment/controller handles. Retire only
 // their old geometry, leaving equipment state, pickup and save logic intact.
 // The industrial claw is a fitted tool like the retrofit arm, not part of the
 // retired blockout, so it survives the hide pass and keeps its own visibility.
 body.traverse(o=>{if((o.isMesh||o.isLine)&&!isWithin(o,mountedArm)&&!isWithin(o,probe)&&!(clawArm&&isWithin(o,clawArm)))o.visible=false;});
 model.name='mu1-sentinel';body.add(model);
 model.updateMatrixWorld(true);
 const bodyRotation=body.getWorldQuaternion(new THREE.Quaternion());
 function socket(bone){
  const group=new THREE.Group();
  group.quaternion.copy(bone.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(bodyRotation));
  bone.add(group);return group;
 }
 const wristSocket=socket(bones.hand_L);wristSocket.add(probe);
 probe.position.set(0,-.06,.04);probe.rotation.set(0,0,0);probe.scale.setScalar(.62);
 // A level socket retains the retrofit's existing local animation axes.
 const toolSocket=socket(bones.chest);toolSocket.add(mountedArm);
 mountedArm.position.set(-.55,-.12,.02);mountedArm.scale.setScalar(.46);
 // The claw takes the other side of the chest, where the gripper arm used to be.
 if(clawArm){const clawSocket=socket(bones.chest);clawSocket.add(clawArm);
  clawArm.position.set(.78,.02,.3);clawArm.scale.setScalar(.62);}
 const rest={};for(const [name,bone] of Object.entries(bones))rest[name]=bone.quaternion.clone();
 const q=new THREE.Quaternion(),axis=new THREE.Vector3(1,0,0);
 function turn(name,angle){bones[name].quaternion.copy(rest[name]).multiply(q.setFromAxisAngle(axis,angle));}
 return {model,hand:bones.hand_L,update(phase,weight,reach){
  for(const [side,sign] of [['L',1],['R',-1]]){
   const swing=Math.sin(phase+(sign<0?Math.PI:0))*weight;
   turn('thigh_'+side,swing*.28);
   turn('shin_'+side,Math.max(0,-swing)*.36);
   turn('foot_'+side,-swing*.13);
   turn('upperArm_'+side,-swing*.13-reach*(side==='L'?.65:.18));
   turn('forearm_'+side,-reach*(side==='L'?.5:.1));
  }
 }};
}
function isWithin(object,ancestor){for(let o=object;o;o=o.parent)if(o===ancestor)return true;return false;}
