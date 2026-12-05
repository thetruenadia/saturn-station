// Builds the Maker cutscene figure with three.js in Node, so a broken helper call or a lost
// joint shows up here rather than as an empty opening in the browser.
import test from 'node:test';import assert from 'node:assert/strict';
const THREE=await import(process.env.THREE_MODULE||'three');

function element(){
 const node={style:{},dataset:{},hidden:false,textContent:'',innerHTML:'',classList:{add(){},remove(){},contains:()=>false},
  append(){},remove(){},appendChild(){},setAttribute(){},addEventListener(){},
  querySelector:()=>element(),querySelectorAll:()=>[]};
 return node;
}
globalThis.document??={createElement:element,querySelector:()=>element(),body:element(),hidden:false};
globalThis.window??={addEventListener(){},removeEventListener(){}};

// maker-opening.js imports three by bare specifier (resolved by the page's import map),
// so for Node the import is rewritten to the module under test and loaded from a sibling file.
import {writeFileSync,unlinkSync,readFileSync} from 'node:fs';
const sibling=new URL('../.maker-opening.nodetest.mjs',import.meta.url);
writeFileSync(sibling,readFileSync(new URL('../maker-opening.js',import.meta.url),'utf8').replace(/from 'three'/,"from '"+(process.env.THREE_MODULE||'three')+"'"));
let createMakerOpening;
try{({createMakerOpening}=await import(sibling.href))}finally{unlinkSync(sibling)}

function build(){
 const scene=new THREE.Group();
 const robot=new THREE.Group();robot.position.set(-9,0,6);scene.add(robot);
 const leftLeaf=new THREE.Group(),rightLeaf=new THREE.Group();
 const opening=createMakerOpening({scene,robot,leftLeaf,rightLeaf,viewport:element(),onComplete(){}});
 return {scene,opening,robot};
}

test('the Maker figure builds and animates through the cutscene without errors',()=>{
 const {scene,opening}=build();
 let meshes=0;scene.traverse(o=>{if(o.isMesh)meshes++});
 // The blockout was a dozen boxes; the figure now carries coat, helmet, kit and hoses.
 assert(meshes>55,'Maker figure should be built from its full set of parts, got '+meshes);
 for(const t of [0,.5,6,13,19,24,26,30])opening.update(t===0?0:.5);
 assert.equal(opening.active,true);
 // Finishing and skipping touch every object the cutscene owns: a part dropped from the
 // build would only show up here, as the ReferenceError the player sees on startup.
 opening.skip();
 assert.equal(opening.active,false);
});

test('the Maker keeps a silhouette that is taller than it is wide',()=>{
 const {scene}=build();
 scene.updateMatrixWorld(true);
 const figure=scene.children.find(c=>c.children.some(g=>g.children.length>8));
 const bounds=new THREE.Box3().setFromObject(figure);
 const size=bounds.getSize(new THREE.Vector3());
 assert(size.y>size.x,'figure reads as a standing person');
 assert(size.y>1.6&&size.y<2.6,'roughly human height, got '+size.y.toFixed(2));
});
