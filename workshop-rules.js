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
// Broken industrial claw: strip it for probe parts, or repair it and fit it in place of the gripper.
export const CLAW_REPAIR={motor:1,wire:1};
export const CLAW_STRIP_PARTS=['gear','chip','wire'];
export const CLAW_HANDLING={speed:.78,drain:1.6,forceCost:15};
export function canRepairClaw(items){return items.some(i=>i.type==='claw')&&Object.entries(CLAW_REPAIR).every(([type,n])=>items.filter(i=>i.type===type).length>=n)}
// Removes the repair parts and returns the remaining items; returns the input unchanged if a part is missing.
export function consumeRepairParts(items){if(!canRepairClaw(items))return items;const need={...CLAW_REPAIR};return items.filter(i=>{if(need[i.type]>0){need[i.type]--;return false}return true})}
// Only small, coarse-safe actions are blocked while the claw is fitted.
export function clawBlocks(workshopType){return ['locker-loot','loose','shard'].includes(workshopType)}
