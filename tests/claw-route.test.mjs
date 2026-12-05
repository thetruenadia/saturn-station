// The industrial claw as a route out of the workshop, not a UI mode.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PROBE_RECIPE,recipeStatus,trayComplete,CLAW_REPAIR,CLAW_STRIP_PARTS,CLAW_HANDLING,
 canRepairClaw,canFitClaw,canFitGripper,consumeRepairParts,hasRepairParts,clawDrain} from '../workshop-rules.js';

const items=(...types)=>types.map((type,i)=>({id:'i'+i,type}));
const tray=recipe=>({...recipe});

// What the workshop guarantees: locker 106 holds nothing useful, 107 a servo
// motor, a plate and a loom, 108 a gear and a loom, 109 two random components.
const GUARANTEED=['motor','plate','wire','gear','wire'];

test('the seeding this audit depends on is still the seeding the workshop uses',()=>{
 const source=readFileSync(new URL('../workshop-system.js',import.meta.url),'utf8');
 assert.match(source,/lockerContents=\[\[generate\('card'\),generate\('camera'\),generate\('tin'\)\],\[generate\('motor'\),generate\('plate'\),generate\('wire'\)\],\[generate\('gear'\),generate\('wire'\)\],\[generate\(\),generate\(\)\]\]/,
  'the resource audit below is written against this seeding');
});

test('stripping the claw always completes the Access Probe',()=>{
 const stock=items(...GUARANTEED,...CLAW_STRIP_PARTS);
 assert.ok(recipeStatus(stock,PROBE_RECIPE).every(r=>!r.missing),
  'the probe must never depend on the two random components in locker 109');
});

test('recovering the claw whole always affords the repair',()=>{
 assert.ok(hasRepairParts(items(...GUARANTEED)),'the repair must be payable from guaranteed salvage alone');
});

test('the two routes are a real fork: repairing spends what the probe needs',()=>{
 const after=consumeRepairParts(items(...GUARANTEED));
 assert.equal(after.length,GUARANTEED.length-2);
 assert.ok(recipeStatus(after,PROBE_RECIPE).some(r=>r.missing),
  'if the repair left the probe buildable the choice would cost nothing');
});

test('a claw that has not been repaired can still be stripped, so the fork is not a trap',()=>{
 // Recovery consumes nothing, so the probe route survives it intact.
 const stock=items(...GUARANTEED,...CLAW_STRIP_PARTS);
 assert.ok(recipeStatus(stock,PROBE_RECIPE).every(r=>!r.missing));
});

test('repair needs the tray loaded, the station, and power — not just the parts',()=>{
 const base={items:items(...GUARANTEED),staged:tray(CLAW_REPAIR),recovered:true,repaired:false,powered:true,atStation:true};
 assert.equal(canRepairClaw(base),true);
 assert.equal(canRepairClaw({...base,staged:{}}),false,'parts must be physically staged');
 assert.equal(canRepairClaw({...base,atStation:false}),false,'must be at the maintenance station');
 assert.equal(canRepairClaw({...base,powered:false}),false,'station needs power');
 assert.equal(canRepairClaw({...base,recovered:false}),false,'nothing to repair');
 assert.equal(canRepairClaw({...base,repaired:true}),false,'cannot repair twice');
 assert.equal(canRepairClaw({...base,items:items('motor')}),false,'missing loom');
});

test('fitting and removing the claw are mount swaps at the station',()=>{
 const fit={items:items('claw'),repaired:true,fitted:false,placed:true,powered:true,atStation:true};
 assert.equal(canFitClaw(fit),true);
 assert.equal(canFitClaw({...fit,placed:false}),false,'the claw has to be put in the mount first');
 assert.equal(canFitClaw({...fit,atStation:false}),false);
 assert.equal(canFitClaw({...fit,items:[]}),false,'cannot fit a claw that is not carried');
 const off={items:items('gripper'),fitted:true,placed:true,powered:true,atStation:true};
 assert.equal(canFitGripper(off),true);
 assert.equal(canFitGripper({...off,fitted:false}),false);
 assert.equal(canFitGripper({...off,items:[]}),false,'the gripper has to be in the inventory to go back on');
});

test('the claw costs charge for movement, not for existing',()=>{
 assert.equal(clawDrain(false,1),0);
 assert.equal(clawDrain(true,0),0,'standing still with the claw fitted costs nothing extra');
 assert.equal(clawDrain(true,1),CLAW_HANDLING.moveDrain);
 assert.equal(clawDrain(true,.5),CLAW_HANDLING.moveDrain/2);
 assert.equal(clawDrain(true,3),CLAW_HANDLING.moveDrain,'clamped at full speed');
});

test('the claw does not take away what the other manipulator does',()=>{
 const source=readFileSync(new URL('../workshop-rules.js',import.meta.url),'utf8');
 assert.ok(!/clawBlocks/.test(source),
  'MU-1 has a second manipulator: a fitted claw must not block small-item handling');
 const system=readFileSync(new URL('../workshop-system.js',import.meta.url),'utf8');
 assert.ok(!/clawBlocks/.test(system));
});

test('the panel never assumes the locker line is on screen',()=>{
 // The claw panel replaces the mini panel's contents, so #workshop-locker is
 // not always there. Assuming it was threw "Cannot set properties of null" on
 // startup, which is the kind of failure a player sees before anything else.
 const source=readFileSync(new URL('../workshop-system.js',import.meta.url),'utf8');
 assert.ok(!/querySelector\('#workshop-locker'\)\.textContent/.test(source));
});
