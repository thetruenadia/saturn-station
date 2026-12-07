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

// Why a part will not go into the tray. The station refuses silently otherwise,
// and a player short of a second gear reads that as "it will not let me use two
// of the same" rather than "you have not found the other one yet".
export function stagingRefusal(staged,items,type,recipe=PROBE_RECIPE){
 const required=recipe[type];
 if(!required)return 'not-in-recipe';
 const placed=staged[type]||0,owned=items.filter(i=>i.type===type).length;
 if(placed>=required)return 'slot-full';
 if(placed>=owned)return 'short';
 return null;
}
