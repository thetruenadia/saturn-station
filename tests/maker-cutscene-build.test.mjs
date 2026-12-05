// Builds the whole opening module and runs its timeline.
//
// This exists because a figure rewrite once removed a helper that the rest of
// the module still called, and nothing caught it until the live build threw
// "lap is not defined" on startup. Slicing the source, as the skip test does,
// cannot catch that: the module has to be constructed and stepped.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,rmSync} from 'node:fs';

const THREE_URL=process.env.THREE_MODULE||'three';
const src=new URL('../maker-opening.js',import.meta.url);
const temp=new URL('../.maker-opening.nodetest.mjs',import.meta.url);
writeFileSync(temp,readFileSync(src,'utf8').replace("from 'three'",`from '${THREE_URL}'`));

function element(){
 const node={children:[],classList:{add(){},remove(){}},style:{},dataset:{},hidden:false,disabled:false,textContent:'',
  set innerHTML(v){this._html=v},get innerHTML(){return this._html||''},
  append(...k){node.children.push(...k)},remove(){},addEventListener(){},
  querySelector(){return element()},querySelectorAll(){return []},getContext(){return new Proxy({},{get:()=>()=>({addColorStop(){}})})},width:0,height:0};
 return node;
}
globalThis.document={createElement:()=>element(),body:{classList:{add(){},remove(){}}},hidden:false,querySelector(){return null}};
globalThis.window={addEventListener(){},removeEventListener(){}};

const {createMakerOpening}=await import(temp.href);
const THREE=await import(THREE_URL);

function build(){
 const scene=new THREE.Group();
 const robot=new THREE.Group();robot.position.set(-7.6,0,4.8);
 let completed=0;
 const opening=createMakerOpening({scene,robot,leftLeaf:new THREE.Group(),rightLeaf:new THREE.Group(),
  viewport:element(),onComplete(){completed++},isSoundEnabled:()=>false});
 return {opening,scene,robot,completed:()=>completed};
}

test('the opening builds and runs its whole timeline without throwing',()=>{
 const {opening}=build();
 for(let t=0;t<=31;t+=.25)opening.update(.25);
 assert.equal(opening.elapsed,0,'time only advances once the boot button is pressed');
});

test('skipping restores the robot and ends the cutscene', ()=>{
 const {opening,robot,completed}=build();
 assert.equal(robot.visible,false,'the robot is hidden while its own optic is the camera');
 opening.skip();
 assert.equal(opening.active,false);
 assert.equal(robot.visible,true);
 assert.equal(completed(),1);
});

test.after(()=>rmSync(temp,{force:true}));
