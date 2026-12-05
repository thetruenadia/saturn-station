import test from 'node:test';import assert from 'node:assert/strict';
import {openingDirective,CONTROL_STEPS} from '../opening-guidance.js';
const base={powerOn:true,hasNote:true,terminalBooted:true,specUnlocked:false,specReleased:false,hasProbe:false,salvagedClaw:false,recipeReady:false,doorOpen:false};
test('directives follow actual progression and exported shard takes priority',()=>{assert.match(openingDirective({...base,powerOn:false}),/Restore auxiliary power/);assert.match(openingDirective({...base,hasNote:false}),/Explore/);assert.match(openingDirective({...base,terminalBooted:false}),/Inspect/);assert.match(openingDirective(base),/export/);assert.match(openingDirective({...base,specReleased:true}),/collect the shard/);assert.match(openingDirective({...base,specUnlocked:true}),/examine it/);assert.match(openingDirective({...base,specUnlocked:true,salvagedClaw:true}),/missing components/);assert.match(openingDirective({...base,specUnlocked:true,salvagedClaw:true,recipeReady:true}),/Parts ready/);assert.match(openingDirective({...base,hasProbe:true,hasNote:false}),/Access Probe installed/);assert.match(openingDirective({...base,hasProbe:true,doorOpen:true}),/finish/)});
test('controls explain walking, orbit, zoom, reset and inventory without password-location spoilers',()=>{const text=CONTROL_STEPS.map(s=>s.text).join(' ');for(const term of ['W / A / S / D','drag','zoom','R','E','I','H'])assert(text.includes(term));assert(!/106|ETNA|locker/i.test(text));assert(!/locker|106/i.test(openingDirective({...base,hasNote:false})))});

test('fabricated probe prompts separate installation before door use',()=>{assert.match(openingDirective({...base,probeCrafted:true}),/confirm installation/)});

// The claw is a second way out, so the objective has to follow it too.
test('the claw route has directives of its own at every step',()=>{
 const claw={...base,specUnlocked:true};
 assert.match(openingDirective({...claw,clawRecovered:true}),/Repair it at the maintenance station/);
 assert.match(openingDirective({...claw,clawRecovered:true,clawRepaired:true}),/manipulator mount/);
 assert.match(openingDirective({...claw,clawRecovered:true,clawRepaired:true,clawFitted:true}),/force it open/);
 assert.match(openingDirective({...claw,clawFitted:true,doorOpen:true}),/finish/,'an open door ends the route whichever opened it');
 assert.match(openingDirective({...claw,clawRecovered:true,hasProbe:true}),/Repair it/,
  'a recovered claw is the live objective: the probe cannot be built from what is left');
});
