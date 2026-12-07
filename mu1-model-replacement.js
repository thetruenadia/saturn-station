// Retire the procedural MU-1 meshes without destroying the groups used by gameplay.
// The imported skinned model is added after this runs, so it is never hidden here.
export function hideLegacyMU1Geometry(root,{preserve=[]}={}){
 if(!root||typeof root.traverse!=='function')throw new TypeError('A Three.js Object3D root is required');
 const preserved=new Set(preserve.filter(Boolean));
 const isPreserved=object=>{
  for(let ancestor=object;ancestor;ancestor=ancestor.parent)if(preserved.has(ancestor))return true;
  return false;
 };
 let hidden=0;
 root.traverse(object=>{
  if(!(object.isMesh||object.isLine)||isPreserved(object))return;
  object.visible=false;
  hidden++;
 });
 return hidden;
}
