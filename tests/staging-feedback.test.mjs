// A part that will not go into the tray has to say why.
//
// Reported from the live build as "the crafting menu no longer lets you add
// duplicate parts". Duplicates do work; what does not is holding one gear when
// the specification wants two. The part stopped responding with no message,
// which reads as a refusal to accept two of the same thing.
import test from 'node:test';import assert from 'node:assert/strict';
import {PROBE_RECIPE,placeIngredient,stagingRefusal} from '../workshop-rules.js';
const items=(...types)=>types.map((type,i)=>({id:'i'+i,type}));

test('two of the same part can be staged when two are held',()=>{
 const held=items('gear','gear');
 let staged={};
 staged=placeIngredient(staged,held,'gear');
 assert.equal(staged.gear,1);
 assert.equal(stagingRefusal(staged,held,'gear'),null,'the second one is not refused');
 staged=placeIngredient(staged,held,'gear');
 assert.equal(staged.gear,2,'the recipe wants two gears and takes two');
});

test('being short of a part is reported as a shortfall, not as a full slot',()=>{
 const held=items('gear');
 const staged=placeIngredient({},held,'gear');
 assert.equal(staged.gear,1);
 assert.equal(stagingRefusal(staged,held,'gear'),'short');
});

test('a filled slot and a part outside the specification read differently',()=>{
 const held=items('gear','gear','tin');
 assert.equal(stagingRefusal({gear:PROBE_RECIPE.gear},held,'gear'),'slot-full');
 assert.equal(stagingRefusal({},held,'tin'),'not-in-recipe');
});

test('the handle stays grabbable while the specification still wants one',()=>{
 // The panel used to disable the handle at min(owned, required), so a player
 // short of a part could not drag it at all and got no explanation.
 const source=readFileSync(new URL('../workshop-system.js',import.meta.url),'utf8');
 assert.ok(!/Math\.min\(stack\.length,recipe\[item\.type\]\)/.test(source));
});
import {readFileSync} from 'node:fs';
