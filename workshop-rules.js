export const PROBE_RECIPE={motor:1,gear:2,chip:1,plate:1,wire:2};
export function stackParts(items){const groups=new Map();for(const item of items){if(!groups.has(item.type))groups.set(item.type,[]);groups.get(item.type).push(item)}return [...groups.values()]}
export function recipeStatus(items,recipe=PROBE_RECIPE){return Object.entries(recipe).map(([type,required])=>{const owned=items.filter(i=>i.type===type).length;return {type,required,owned,missing:Math.max(0,required-owned)}})}
export function canFabricate({items,discovered,installed,powered,atStation}){return discovered&&!installed&&powered&&atStation&&recipeStatus(items).every(i=>!i.missing)}
export const SERVICE_POSITION={x:-7.35,z:2.2,heading:-Math.PI/2};
// Staging reserves nothing: closing the tray cannot consume or lose inventory.
export function placeIngredient(staged,items,type,recipe=PROBE_RECIPE){
 if(!recipe[type])return staged;
 const count=staged[type]||0,owned=items.filter(i=>i.type===type).length;
 return count<recipe[type]&&count<owned?{...staged,[type]:count+1}:staged;
}
export function trayComplete(staged,recipe=PROBE_RECIPE){return Object.entries(recipe).every(([type,n])=>staged[type]===n)}

// The broken industrial claw.
//
// Two routes out of the workshop, and the claw is the fork between them. Strip
// it and its gears, control chip and wiring complete the Access Probe; recover
// it whole, repair it and fit it, and MU-1 forces the door instead. The parts
// the repair consumes are the same ones the probe needs, so the choice is real.
//
// Repair goes through the fabrication tray, like the probe: parts are staged
// physically and the station does the work. Fitting is a mount swap at the
// station, not a button that edits state from across the room.
export const CLAW_REPAIR={motor:1,wire:1};
export const CLAW_STRIP_PARTS=['gear','chip','wire'];
// The claw is 6.5 kg of actuator on one mount. It costs charge when MU-1
// actually moves it, not while she stands still, and again when it does work.
export const CLAW_HANDLING={speed:.78,moveDrain:.075,forceCost:15};
export function clawRepairStatus(items){return recipeStatus(items,CLAW_REPAIR)}
export function hasRepairParts(items){return clawRepairStatus(items).every(i=>!i.missing)}
// Every condition the game enforces, in one place, so the UI cannot be the rule.
export function canRepairClaw({items=[],staged={},recovered,repaired,powered,atStation}){
 return !!recovered&&!repaired&&!!powered&&!!atStation&&trayComplete(staged,CLAW_REPAIR)&&hasRepairParts(items);
}
export function canFitClaw({items=[],repaired,fitted,placed,powered,atStation}){
 return !!repaired&&!fitted&&!!placed&&!!powered&&!!atStation&&items.some(i=>i.type==='claw');
}
export function canFitGripper({items=[],fitted,placed,powered,atStation}){
 return !!fitted&&!!placed&&!!powered&&!!atStation&&items.some(i=>i.type==='gripper');
}
// Removes the repair parts and returns the remaining items; returns the input unchanged if a part is missing.
export function consumeRepairParts(items){if(!hasRepairParts(items))return items;const need={...CLAW_REPAIR};return items.filter(i=>{if(need[i.type]>0){need[i.type]--;return false}return true})}
// Extra drain per second from a fitted claw, proportional to how fast MU-1 is
// actually travelling. Standing still with the claw on costs nothing extra.
export function clawDrain(fitted,speedFraction=0){return fitted?CLAW_HANDLING.moveDrain*Math.max(0,Math.min(1,speedFraction)):0}
