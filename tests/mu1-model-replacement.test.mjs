import test from 'node:test';
import assert from 'node:assert/strict';
const THREE=await import(process.env.THREE_MODULE||'three');
import {hideLegacyMU1Geometry} from '../mu1-model-replacement.js';

function addMesh(parent,name){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial());
 mesh.name=name;parent.add(mesh);return mesh;
}

test('replacement hides every old MU-1 mesh, including legs outside the body group',()=>{
 const robot=new THREE.Group();
 const body=new THREE.Group();robot.add(body);
 const oldChassis=addMesh(body,'old-chassis');
 const originalArm=new THREE.Group();body.add(originalArm);
 const oldArm=addMesh(originalArm,'old-arm');
 const probe=new THREE.Group();originalArm.add(probe);
 const probeMesh=addMesh(probe,'access-probe');
 const mountedArm=new THREE.Group();body.add(mountedArm);
 const mountedArmMesh=addMesh(mountedArm,'mounted-arm');
 // The old procedural legs are siblings of body, which is why the previous body-only traversal missed them.
 const oldLegAssembly=new THREE.Group();robot.add(oldLegAssembly);
 const oldLeg=addMesh(oldLegAssembly,'old-leg');
 const oldFoot=addMesh(oldLegAssembly,'old-foot');

 const hidden=hideLegacyMU1Geometry(robot,{preserve:[mountedArm,probe]});
 assert.equal(oldChassis.visible,false);
 assert.equal(oldArm.visible,false);
 assert.equal(oldLeg.visible,false);
 assert.equal(oldFoot.visible,false);
 assert.equal(mountedArmMesh.visible,true,'the equipment attachment remains renderable');
 assert.equal(probeMesh.visible,true,'the access probe remains renderable');
 assert.equal(hidden,4);

 const replacement=new THREE.Group();body.add(replacement);
 const replacementMesh=addMesh(replacement,'replacement-model');
 assert.equal(replacementMesh.visible,true,'the imported model is added after legacy geometry is retired');
});
