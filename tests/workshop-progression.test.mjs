// Executes the shipped workshop transition functions. UI doubles are not visual coverage.
import vm from 'node:vm';import {readFileSync} from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
import {PROBE_RECIPE,CLAW_REPAIR,CLAW_STRIP_PARTS,canFabricate,placeIngredient,trayComplete,recipeStatus,canRepairClaw,canFitClaw,canFitGripper,consumeRepairParts,hasRepairParts} from '../workshop-rules.js';
const source=readFileSync(new URL('../workshop-system.js',import.meta.url),'utf8');
function setup(){const opens=[];const context=vm.createContext({canFabricate,placeIngredient,trayComplete,recipeStatus,CLAW_REPAIR,CLAW_STRIP_PARTS,canRepairClaw,canFitClaw,canFitGripper,consumeRepairParts,hasRepairParts,job:'probe',mountPlaced:false,clawRecovered:false,clawRepaired:false,clawFitted:false,opens,open(n){opens.push(n)},close(){},staged:{},probeCrafted:false,installPlaced:false,recipe:PROBE_RECIPE,inventory:[],specUnlocked:false,specReleased:false,probeInstalled:false,clawSalvaged:false,seed:17,mode:'craft',screenOpen:true,robot:{position:{x:-7.35,z:2.2}},workbench:{position:{x:-9,z:2.2}},isPowered:()=>true,scene:{remove(){},add(){}},interactables:[],catalogue:Object.fromEntries(['motor','gear','chip','plate','wire','card','claw','gripper'].map(k=>[k,{name:k.toUpperCase()}])),notify(){},sound(){},resetCraftView(){},updateUI(){},save(){},onCraftProbe:()=>true,onAccessCard(){},setShardVisible(){},refreshLockerModels(){},craftProgress:0,craftHolding:false,brokenClaw:{},loose:[],opened:[],lockerContents:[],setLockerOpen(){},setCellCount(){},cellCount:()=>0});
 for(const [from,to] of [[' function next()',' function startFresh()'],[' function atStation()',' function releaseHold()'],[' function handle(o)',' function releaseSpec()'],[' function releaseSpec()',' function update(dt)']]){let chunk=source.slice(source.indexOf(from),source.indexOf(to,source.indexOf(from)));if(from===' function handle(o)')chunk=chunk.slice(0,chunk.indexOf(" panel.addEventListener"));vm.runInContext(chunk,context)}context.activeRecipe=()=>context.job==='claw'?CLAW_REPAIR:PROBE_RECIPE;
 context.setJob=next=>{context.job=next;context.staged={}};
 return context}
test('physical shard unlock and broken claw salvage complete an attainable recipe',()=>{const c=setup();c.inventory=['motor','plate','wire','gear','wire'].map((type,i)=>({type,id:String(i)}));assert.equal(c.craftAvailable(),false);c.releaseSpec();assert.equal(c.specReleased,true);c.handle({userData:{workshopType:'shard'}});assert.equal(c.specUnlocked,true);c.handle({userData:{workshopType:'broken-claw'}});assert.deepEqual(c.opens,[-2],'examining the claw opens the choice, it does not strip it outright');assert.equal(c.inventory.length,5,'looking at the claw yields nothing');c.stripClaw();assert.equal(c.inventory.length,8);assert.equal(c.clawSalvaged,true);assert.equal(c.craftAvailable(),false);for(const [type,n] of Object.entries(PROBE_RECIPE))for(let i=0;i<n;i++)c.loadPart(type);assert.equal(c.craftAvailable(),true);c.fabricate();assert.equal(c.probeCrafted,true);assert.equal(c.probeInstalled,false);assert.equal(c.installProbe(),false);c.installPlaced=true;assert.equal(c.installProbe(),true);assert.equal(c.probeInstalled,true);assert.equal(c.inventory.length,1);assert.equal(c.inventory[0].type,'wire');assert.equal(c.craftAvailable(),false)});
test('duplicate claw interactions cannot yield unlimited components',()=>{const c=setup();const claw={userData:{workshopType:'broken-claw'}};c.handle(claw);c.stripClaw();c.handle(claw);c.stripClaw();assert.equal(c.inventory.length,3)});

// The claw route, run through the shipped functions rather than the panel.
function stocked(c){c.inventory=['motor','plate','wire','gear','wire'].map((type,i)=>({type,id:String(i)}))}
test('the claw can be recovered whole and still stripped afterwards',()=>{
 const c=setup();stocked(c);
 assert.equal(c.recoverClaw(),true);
 assert.equal(c.clawRecovered,true);
 assert.equal(c.inventory.filter(i=>i.type==='claw').length,1,'the claw is carried, 6.5 kg of it');
 assert.equal(c.recoverClaw(),false,'it cannot be recovered twice');
 assert.equal(c.stripClaw(),true,'an unrepaired claw can still be stripped, so the choice is not a trap');
 assert.equal(c.inventory.filter(i=>i.type==='claw').length,0);
 assert.equal(c.clawSalvaged,true);
});
test('repair spends staged parts and only works at a powered station',()=>{
 const c=setup();stocked(c);c.recoverClaw();c.setJob('claw');
 assert.equal(c.craftAvailable(),false,'nothing staged yet');
 for(const [type,n] of Object.entries(CLAW_REPAIR))for(let i=0;i<n;i++)c.loadPart(type);
 c.isPowered=()=>false;assert.equal(c.craftAvailable(),false,'a dead station cannot repair anything');
 c.isPowered=()=>true;c.robot.position.x=5;assert.equal(c.craftAvailable(),false,'the rule is distance, not a disabled button');
 c.robot.position.x=-7.35;assert.equal(c.craftAvailable(),true);
 c.fabricate();
 assert.equal(c.clawRepaired,true);
 assert.equal(c.inventory.filter(i=>i.type==='motor').length,0,'the servo went into the claw');
 assert.equal(c.inventory.filter(i=>i.type==='wire').length,1);
 assert.equal(c.stripClaw(),false,'a repaired claw holds the parts inside it');
});
test('fitting the claw is a swap, and it can be swapped back',()=>{
 const c=setup();stocked(c);c.recoverClaw();c.setJob('claw');
 for(const [type,n] of Object.entries(CLAW_REPAIR))for(let i=0;i<n;i++)c.loadPart(type);
 c.fabricate();
 assert.equal(c.fitClaw(),false,'the claw has to be placed in the mount first');
 c.mountPlaced=true;
 assert.equal(c.fitClaw(),true);
 assert.equal(c.clawFitted,true);
 assert.equal(c.inventory.filter(i=>i.type==='claw').length,0,'the claw is on the mount, not in the tray');
 assert.equal(c.inventory.filter(i=>i.type==='gripper').length,1,'the gripper came off and is carried');
 c.mountPlaced=true;
 assert.equal(c.fitGripper(),true);
 assert.equal(c.clawFitted,false);
 assert.equal(c.inventory.filter(i=>i.type==='claw').length,1);
});
test('a fitted claw does not stop MU-1 picking up small parts',()=>{
 const c=setup();stocked(c);c.recoverClaw();c.setJob('claw');
 for(const [type,n] of Object.entries(CLAW_REPAIR))for(let i=0;i<n;i++)c.loadPart(type);
 c.fabricate();c.mountPlaced=true;c.fitClaw();
 c.lockerContents=[[{type:'chip',id:'z'}],[],[],[]];
 const before=c.inventory.length;
 assert.equal(c.handle({userData:{workshopType:'locker-loot',index:0,itemId:'z'}}),true);
 assert.equal(c.inventory.length,before+1,'the second manipulator is still there');
});
test('the claw route survives a save and reload',()=>{
 const c=setup();stocked(c);c.recoverClaw();c.setJob('claw');
 for(const [type,n] of Object.entries(CLAW_REPAIR))for(let i=0;i<n;i++)c.loadPart(type);
 c.fabricate();c.mountPlaced=true;c.fitClaw();
 const snapshot=JSON.parse(vm.runInContext('JSON.stringify(serialize())',c));
 assert.equal(snapshot.clawFitted,true);
 c.data=snapshot;vm.runInContext('restore(data)',c);
 assert.equal(c.clawRecovered,true);assert.equal(c.clawRepaired,true);assert.equal(c.clawFitted,true);
 assert.equal(c.inventory.filter(i=>i.type==='gripper').length,1,'the stowed gripper comes back too');
});
test('a save that claims a fitted claw it never repaired is not believed',()=>{
 const c=setup();
 c.data={seed:1,inventory:[],lockerContents:[[],[],[],[]],opened:[],clawFitted:true,clawRepaired:true,clawRecovered:false,loose:[]};
 vm.runInContext('restore(data)',c);
 assert.equal(c.clawFitted,false);assert.equal(c.clawRepaired,false);
});
test('saved probe, shard and dismantling state survive workshop restore',()=>{const c=setup();const snapshot={seed:19,inventory:[{type:'wire',id:'leftover'}],lockerContents:[[],[],[],[]],opened:[true,true,true,false],specReleased:false,specUnlocked:true,probeInstalled:true,clawSalvaged:true,loose:[]};c.data=snapshot;vm.runInContext('restore(data)',c);const restored=JSON.parse(vm.runInContext('JSON.stringify(serialize())',c));for(const key of ['probeInstalled','specUnlocked','clawSalvaged'])assert.equal(restored[key],true);assert.deepEqual(restored.inventory,snapshot.inventory)});

test('fabricated but uninstalled probe survives save/load without auto-equipping',()=>{const c=setup();c.probeCrafted=true;c.specUnlocked=true;const snapshot=JSON.parse(vm.runInContext('JSON.stringify(serialize())',c));c.data=snapshot;vm.runInContext('restore(data)',c);assert.equal(c.probeCrafted,true);assert.equal(c.probeInstalled,false);assert.equal(c.installProbe(),false)});
test('installation requires the physical powered station and explicit placement',()=>{const c=setup();c.probeCrafted=true;c.installPlaced=true;c.isPowered=()=>false;assert.equal(c.installProbe(),false);c.isPowered=()=>true;c.robot.position.x=5;assert.equal(c.installProbe(),false);assert.equal(c.probeInstalled,false)});
