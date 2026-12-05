// The Maker — imported model.
//
// The figure is a single static mesh, supplied by the project owner (see
// ASSET-CHANGES.md for provenance). It has no skeleton, so the opening's poses
// are separate baked meshes rather than animation: each file is the same mesh
// with its arms, legs, spine and neck rotated about measured joint positions.
// Only the standing pose carries the texture set; the other poses share it, so
// the material is loaded once and assigned to every pose.
//
// Source height is 1.9045 units. The owner set the Maker's height at 1.72 m.
export const MAKER_HEIGHT=1.72;
export const MAKER_SCALE=MAKER_HEIGHT/1.9045;

export const MAKER_POSES={
 stand:'./assets/models/maker-pose-stand.glb',
 work:'./assets/models/maker-pose-work.glb',
 walkA:'./assets/models/maker-pose-walkA.glb',
 walkB:'./assets/models/maker-pose-walkB.glb'
};

let sharedMaterial=null;

// Loads one pose. `loader` must already have the meshopt decoder set.
// The returned group stands on y=0 and is centred on x/z, at 1.72 m tall.
export async function loadMakerPose({THREE,loader,pose='stand',base=''}){
 const url=base+MAKER_POSES[pose].replace('./','');
 const gltf=await loader.loadAsync(url);
 const model=gltf.scene;
 const group=new THREE.Group();
 group.add(model);
 model.traverse(o=>{
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=true;
  if(o.material?.map)sharedMaterial=o.material;
  else if(sharedMaterial)o.material=sharedMaterial;
 });
 // Stand the pose on the floor and centre it, measured before scaling so that
 // every pose shares one scale and the figure does not change size mid-cutscene.
 const box=new THREE.Box3().setFromObject(model);
 model.position.y-=box.min.y;
 model.position.x-=(box.min.x+box.max.x)/2;
 model.position.z-=(box.min.z+box.max.z)/2;
 group.scale.setScalar(MAKER_SCALE);
 return group;
}

// The walk cycle: two baked poses alternating. Returns a function that shows the
// pose for a given time, so the stride rate lives with the model, not the scene.
export function makeWalkCycle(a,b,stride=0.28){
 a.visible=true;b.visible=false;
 return t=>{const phase=Math.floor(t/stride)%2===0;a.visible=phase;b.visible=!phase};
}
