// MU-1's component slots.
//
// The 0.23 outline makes modularity the theme rather than a loadout feature —
// "if a machine can replace every component of its body, what makes it the same
// machine?" — and says the unit "is not restricted to a human body plan". It
// does not enumerate slots, so this scheme is a proposal, not settled canon.
//
// Every slot here is measured against the rigged Sentinel skin
// (assets/models/mu1-sentinel.glb). That rig exposes fourteen joints and a
// single skinned mesh:
//
//   hips · chest · upperArm/forearm/hand ×2 · thigh/shin/foot ×2
//
// So a slot is only `open` when a bone exists to hang it from. Where the design
// wants a slot the asset cannot carry yet — optics, a separable chassis — the
// slot is `sealed` and says why, rather than being left out. A player reading
// this screen should be able to see the shape of the whole machine, including
// the parts of it that are not yet theirs to change.

export const SLOT_STATES={FITTED:'fitted',OPEN:'open',SEALED:'sealed'};

// `socket` is the glTF bone name the slot hangs from, or null when the asset
// has no mount for it. `side` disambiguates two slots sharing one bone: MU-1's
// own left and right, not the viewer's. On the rig, local −X is her right.
export const MU1_SLOTS=[
 {
  id:'wrist.left',region:'MANIPULATION',label:'LEFT WRIST / TOOL',socket:'hand_L',side:'left',
  state:SLOT_STATES.FITTED,fitted:'MAINTENANCE GRIPPER',note:'FACTORY FITTED',
  accepts:['probe'],
  // The Access Probe is the one modification the build can already install, and
  // it goes on this wrist at the maintenance station.
  modification:{id:'probe',label:'ACCESS PROBE / THIRD FINGER'},
 },
 {
  id:'wrist.right',region:'MANIPULATION',label:'RIGHT WRIST / TOOL',socket:'hand_R',side:'right',
  state:SLOT_STATES.OPEN,accepts:[],hint:'NO COMPONENT RECOVERED',
 },
 {
  id:'mount.chest.right',region:'MANIPULATION',label:'CHEST HARDPOINT / RIGHT',socket:'chest',side:'right',
  state:SLOT_STATES.OPEN,accepts:['arm'],hint:'DRAG COMPONENT HERE',
 },
 {
  id:'mount.chest.left',region:'MANIPULATION',label:'CHEST HARDPOINT / LEFT',socket:'chest',side:'left',
  // Held open deliberately. The industrial claw currently hangs from the same
  // socket as the retrofit arm and clips through it; this is the mount it
  // should take instead, so the two heavy tools stop fighting over one side.
  state:SLOT_STATES.OPEN,accepts:['claw'],hint:'HEAVY TOOL MOUNT',
 },
 {
  id:'dorsal',region:'CARRY',label:'DORSAL RACK',socket:'hips',side:null,
  state:SLOT_STATES.OPEN,accepts:['cell'],hint:'CARRIED LOAD',
 },
 {
  id:'optic.primary',region:'SENSING',label:'PRIMARY OPTIC',socket:null,side:null,
  state:SLOT_STATES.SEALED,reason:'NO SERVICEABLE MOUNT ON THIS CHASSIS',
 },
 {
  id:'sensor.aux',region:'SENSING',label:'AUXILIARY SENSOR BAY',socket:null,side:null,
  state:SLOT_STATES.SEALED,reason:'NO SERVICEABLE MOUNT ON THIS CHASSIS',
 },
 {
  id:'locomotion',region:'LOCOMOTION',label:'CHASSIS / LOCOMOTION',socket:'thigh_L',side:null,
  state:SLOT_STATES.SEALED,fitted:'ARTICULATED WALKING ASSEMBLY',
  reason:'SINGLE ASSEMBLY · NOT FIELD-SEPARABLE',
 },
];

// Reading order on the screen: what she works with, what she sees with, what
// she carries, what she stands on. The two single-mount regions sit last and
// adjacent so they share one band of the map.
export const SLOT_REGIONS=['MANIPULATION','SENSING','CARRY','LOCOMOTION'];

// The joints the shipped Sentinel skin actually provides. A slot naming a bone
// outside this list is a slot the model cannot carry, and the tests say so.
export const SENTINEL_BONES=['hips','chest','upperArm_L','forearm_L','hand_L','upperArm_R','forearm_R','hand_R','thigh_L','shin_L','foot_L','thigh_R','shin_R','foot_R'];

export function slotsByRegion(slots=MU1_SLOTS){
 return SLOT_REGIONS.map(region=>({region,slots:slots.filter(s=>s.region===region)})).filter(g=>g.slots.length);
}
export function findSlot(id,slots=MU1_SLOTS){return slots.find(s=>s.id===id)||null}

// Live state for one slot, given what the unit currently owns and has fitted.
// `fittings` maps a slot id to the component id occupying it, so a system that
// installs something (the claw route, the probe) declares one entry rather than
// adding a slot of its own.
export function slotStatus(slot,{fittings={},components={}}={}){
 const occupant=fittings[slot.id];
 if(slot.state===SLOT_STATES.SEALED)return {...slot,occupant:null,status:SLOT_STATES.SEALED,detail:slot.fitted||'SEALED',sub:slot.reason};
 if(occupant){
  const component=components[occupant]||{};
  return {...slot,occupant,status:SLOT_STATES.FITTED,detail:component.label||occupant.toUpperCase(),sub:component.note||'COMPONENT INSTALLED'};
 }
 if(slot.state===SLOT_STATES.FITTED)return {...slot,occupant:null,status:SLOT_STATES.FITTED,detail:slot.fitted,sub:slot.note||''};
 return {...slot,occupant:null,status:SLOT_STATES.OPEN,detail:'EMPTY',sub:slot.hint||''};
}

export function slotAccepts(slot,componentType){
 return slot.state!==SLOT_STATES.SEALED&&Array.isArray(slot.accepts)&&slot.accepts.includes(componentType);
}
// Where a component can go, for a drag that has not yet been dropped.
export function slotsFor(componentType,slots=MU1_SLOTS){return slots.filter(s=>slotAccepts(s,componentType))}

// Headline counts for the screen: how much of the machine is actually hers to change.
export function configurationSummary(slots=MU1_SLOTS,state){
 let fitted=0,open=0,sealed=0;
 for(const slot of slots){
  const s=slotStatus(slot,state);
  if(s.status===SLOT_STATES.SEALED)sealed++;else if(s.status===SLOT_STATES.FITTED)fitted++;else open++;
 }
 return {fitted,open,sealed,total:slots.length};
}
