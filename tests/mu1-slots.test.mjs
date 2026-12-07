import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MU1_SLOTS,SLOT_STATES,SLOT_REGIONS,SENTINEL_BONES,slotsByRegion,findSlot,slotStatus,slotAccepts,slotsFor,configurationSummary} from '../mu1-slots.js';

test('the scheme offers more than the two mounts the screen used to show',()=>{
 assert.ok(MU1_SLOTS.length>=8,'at least eight mounts');
 const ids=MU1_SLOTS.map(s=>s.id);
 assert.equal(new Set(ids).size,ids.length,'slot ids are unique');
 // The outline says MU-1 is not restricted to a human body plan, so the scheme
 // must reach past arms.
 const regions=new Set(MU1_SLOTS.map(s=>s.region));
 assert.ok(regions.size>=3,'mounts span more than one kind of component');
 for(const region of regions)assert.ok(SLOT_REGIONS.includes(region),region+' has a place in the reading order');
});

test('every mount that is open or fitted hangs from a bone the Sentinel skin actually has',()=>{
 for(const slot of MU1_SLOTS){
  if(slot.state===SLOT_STATES.SEALED)continue;
  assert.ok(slot.socket,slot.id+' names a socket');
  assert.ok(SENTINEL_BONES.includes(slot.socket),slot.id+' hangs from '+slot.socket+', which the rig provides');
 }
});

test('a sealed mount says why, and never claims a socket it has not got',()=>{
 const sealed=MU1_SLOTS.filter(s=>s.state===SLOT_STATES.SEALED);
 assert.ok(sealed.length,'the scheme is honest about what the chassis cannot carry yet');
 for(const slot of sealed){
  assert.ok(slot.reason,slot.id+' explains itself');
  const status=slotStatus(slot,{});
  assert.equal(status.status,SLOT_STATES.SEALED);
  // A sealed mount cannot be filled, whatever is dropped on it.
  assert.equal(slotAccepts(slot,'arm'),false);
  assert.equal(slotAccepts(slot,'claw'),false);
 }
});

test('the rig provides both wrists and a chest, so the scheme uses both sides',()=>{
 assert.ok(findSlot('wrist.left'),'left wrist');
 assert.ok(findSlot('wrist.right'),'right wrist');
 const chest=MU1_SLOTS.filter(s=>s.socket==='chest');
 assert.equal(chest.length,2,'two chest hardpoints, not one');
 assert.deepEqual(chest.map(s=>s.side).sort(),['left','right']);
});

test('the claw gets a mount of its own rather than the retrofit arm’s',()=>{
 const claw=slotsFor('claw');
 assert.equal(claw.length,1,'exactly one mount takes the claw');
 const arm=slotsFor('arm');
 assert.equal(arm.length,1,'exactly one mount takes the retrofit arm');
 assert.notEqual(claw[0].id,arm[0].id,'the two heavy tools do not share a mount');
 assert.equal(claw[0].socket,arm[0].socket,'both are chest hardpoints');
 assert.notEqual(claw[0].side,arm[0].side,'on opposite sides of the chest');
});

test('a fitting fills its mount and is reported by the summary',()=>{
 const empty=configurationSummary(MU1_SLOTS,{});
 const withArm=configurationSummary(MU1_SLOTS,{fittings:{'mount.chest.right':'arm'}});
 assert.equal(withArm.fitted,empty.fitted+1);
 assert.equal(withArm.open,empty.open-1);
 assert.equal(withArm.sealed,empty.sealed,'fitting something seals nothing');
 assert.equal(empty.fitted+empty.open+empty.sealed,MU1_SLOTS.length);
});

test('a fitted mount reports the component in it, not the mount’s own label',()=>{
 const slot=findSlot('mount.chest.right');
 const status=slotStatus(slot,{fittings:{'mount.chest.right':'arm'},components:{arm:{label:'INDUSTRIAL MANIPULATOR',note:'RETROFIT'}}});
 assert.equal(status.status,SLOT_STATES.FITTED);
 assert.equal(status.detail,'INDUSTRIAL MANIPULATOR');
 assert.equal(status.sub,'RETROFIT');
 assert.equal(slotStatus(slot,{}).detail,'EMPTY','and reads empty with nothing in it');
});

test('a mount only takes what it is declared to accept',()=>{
 assert.equal(slotAccepts(findSlot('mount.chest.right'),'arm'),true);
 assert.equal(slotAccepts(findSlot('mount.chest.right'),'cell'),false);
 assert.equal(slotAccepts(findSlot('dorsal'),'cell'),true);
 assert.equal(slotAccepts(findSlot('wrist.left'),'probe'),true);
});

test('regions group every mount, in the order the screen draws them',()=>{
 const groups=slotsByRegion();
 assert.deepEqual(groups.map(g=>g.region),SLOT_REGIONS.filter(r=>MU1_SLOTS.some(s=>s.region===r)));
 assert.equal(groups.flatMap(g=>g.slots).length,MU1_SLOTS.length,'no mount is dropped');
 // The two single-mount regions sit next to each other so they share one band.
 const singles=groups.filter(g=>g.slots.length===1).map(g=>groups.indexOf(g));
 if(singles.length===2)assert.equal(singles[1]-singles[0],1,'single-mount regions are adjacent');
});

test('the bone list matches the shipped Sentinel rig the game loads',()=>{
 // mu1-sentinel-rig.js refuses to install a skin missing any of these.
 const rig=readFileSync(new URL('../mu1-sentinel-rig.js',import.meta.url),'utf8');
 const required=rig.match(/for\(const name of \[([^\]]+)\]/)[1].match(/'([^']+)'/g).map(s=>s.slice(1,-1));
 for(const bone of required)assert.ok(SENTINEL_BONES.includes(bone),bone+' is in the slot module’s bone list');
});
