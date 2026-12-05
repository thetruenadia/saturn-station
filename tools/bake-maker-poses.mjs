import {NodeIO} from '/tmp/node_modules/@gltf-transform/core/dist/index.js';
// Bakes posed copies of the Maker's static T-pose mesh. No skeleton: each pose is a one-off
// deformation applied to the vertices, with smooth falloff at the joints, then written out as
// its own mesh. Joint positions were measured from the mesh (see probe2.mjs).
const SRC='/home/user/repo/ss/assets/models/maker-preview.glb';
const J={shoulder:[.25,.49,0],elbow:[.58,.49,0],hip:[.12,-.15,0],knee:[.11,-.50,0],waist:[0,-.05,0],neck:[0,.60,0]};
const smooth=(e0,e1,x)=>{const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0)));return t*t*(3-2*t)};
function rot(v,pivot,axis,angle,w){
 if(w<=0)return v;
 const a=angle*w,c=Math.cos(a),s=Math.sin(a);
 const p=[v[0]-pivot[0],v[1]-pivot[1],v[2]-pivot[2]];
 const [ax,ay,az]=axis;const dot=p[0]*ax+p[1]*ay+p[2]*az;
 const cross=[ay*p[2]-az*p[1],az*p[0]-ax*p[2],ax*p[1]-ay*p[0]];
 const out=[0,0,0];
 for(let i=0;i<3;i++)out[i]=p[i]*c+cross[i]*s+axis[i]*dot*(1-c)+pivot[i];
 return out;
}
function rotDir(v,axis,angle,w){
 if(w<=0)return v;const a=angle*w,c=Math.cos(a),s=Math.sin(a);
 const [ax,ay,az]=axis;const dot=v[0]*ax+v[1]*ay+v[2]*az;
 const cross=[ay*v[2]-az*v[1],az*v[0]-ax*v[2],ax*v[1]-ay*v[0]];
 return [v[0]*c+cross[0]*s+ax*dot*(1-c),v[1]*c+cross[1]*s+ay*dot*(1-c),v[2]*c+cross[2]*s+az*dot*(1-c)];
}
const Z=[0,0,1],X=[1,0,0];
// Each pose is a list of joint rotations, applied from the extremities inwards.
function poseFns(p){
 const ops=[];
 for(const side of [-1,1]){
  const sgn=side; // -1 left (x<0), +1 right (x>0)
  // The arm weights must be gated by height as well as by side: the coat's
  // flared skirt reaches past x=0.30 at hip height, and without the gate the
  // shoulder rotation drags it out into a blade.
  const armW=(x,y)=>smooth(.22,.34,sgn*x)*smooth(.18,.26,y);
  const elbowW=(x,y)=>smooth(.52,.66,sgn*x)*smooth(.18,.26,y);
  const pivS=[sgn*J.shoulder[0],J.shoulder[1],0],pivE=[sgn*J.elbow[0],J.elbow[1],0];
  const s=side===1?p.armR:p.armL,e=side===1?p.elbowR:p.elbowL;
  // elbow first, then shoulder: a two-joint chain in rest space
  ops.push({pivot:pivE,axis:Z,angle:-sgn*e.down,w:elbowW});
  ops.push({pivot:pivE,axis:X,angle:e.fwd,w:elbowW});
  ops.push({pivot:pivS,axis:Z,angle:-sgn*s.down,w:armW});
  ops.push({pivot:pivS,axis:X,angle:s.fwd,w:armW});
  // The legs are gated radially about the leg's own axis for the same reason:
  // below the waist the coat skirt reaches r=0.26, the leg itself only r=0.19.
  // Below the knee there is no coat, and the boot reaches r=0.28, so the radial
  // gate is lifted there: gating the boot tore it apart along the swing.
  const near=(x,y,z)=>Math.max(smooth(.20,.15,Math.hypot(x-sgn*.11,z)),smooth(-.58,-.66,y));
  const legW=(x,y,z)=>smooth(-.30,-.42,y)*smooth(.02,.09,sgn*x)*near(x,y,z);
  const kneeW=(x,y,z)=>smooth(-.46,-.58,y)*smooth(.02,.09,sgn*x)*near(x,y,z);
  const l=side===1?p.legR:p.legL;
  ops.push({pivot:[sgn*J.knee[0],J.knee[1],0],axis:X,angle:l.knee,w:kneeW});
  ops.push({pivot:[sgn*J.hip[0],J.hip[1],0],axis:X,angle:l.hip,w:legW});
 }
 ops.push({pivot:J.waist,axis:X,angle:p.lean,w:(x,y)=>smooth(-.12,.12,y)});
 ops.push({pivot:J.neck,axis:[0,1,0],angle:p.headTurn,w:(x,y)=>smooth(.56,.66,y)});
 return ops;
}
const d=a=>a*Math.PI/180;
const POSES={
 // Leaning over the robot, both hands working at its chassis.
 // Stooped over the robot's chassis, both hands working at it. She is 1.72 m and
 // MU-1 stands about chest height, so this is a stoop, not a crouch.
 work:{armR:{down:d(68),fwd:d(44)},armL:{down:d(68),fwd:d(38)},elbowR:{down:d(6),fwd:d(70)},elbowL:{down:d(6),fwd:d(64)},
  legR:{hip:d(-6),knee:d(8)},legL:{hip:d(-4),knee:d(6)},lean:d(18),headTurn:d(-4)},
 // Standing, startled, looking towards the doorway.
 stand:{armR:{down:d(82),fwd:d(6)},armL:{down:d(80),fwd:d(-4)},elbowR:{down:d(4),fwd:d(26)},elbowL:{down:d(4),fwd:d(16)},
  legR:{hip:d(-2),knee:d(4)},legL:{hip:d(2),knee:d(3)},lean:d(-2),headTurn:d(26)},
 // Two walking frames, opposite arms and legs. The model is a single welded
 // surface — the coat skirt is fused to the legs — so a full running stride
 // tears the skirt into a sheet. The stride is kept small for that reason.
 runA:{armR:{down:d(80),fwd:d(22)},armL:{down:d(80),fwd:d(-18)},elbowR:{down:d(6),fwd:d(40)},elbowL:{down:d(6),fwd:d(28)},
  legR:{hip:d(-13),knee:d(10)},legL:{hip:d(11),knee:d(22)},lean:d(7),headTurn:d(0)},
 runB:{armR:{down:d(80),fwd:d(-18)},armL:{down:d(80),fwd:d(22)},elbowR:{down:d(6),fwd:d(28)},elbowL:{down:d(6),fwd:d(40)},
  legR:{hip:d(12),knee:d(24)},legL:{hip:d(-12),knee:d(9)},lean:d(7),headTurn:d(0)},
};
const io=new NodeIO();
for(const [name,pose] of Object.entries(POSES)){
 const doc=await io.read(SRC);
 const prim=doc.getRoot().listMeshes()[0].listPrimitives()[0];
 const P=prim.getAttribute('POSITION'),N=prim.getAttribute('NORMAL');
 const pa=Float32Array.from(P.getArray()),na=Float32Array.from(N.getArray());
 const ops=poseFns(pose);
 for(let i=0;i<pa.length;i+=3){
  let v=[pa[i],pa[i+1],pa[i+2]];let n=[na[i],na[i+1],na[i+2]];
  const rx=pa[i],ry=pa[i+1],rz=pa[i+2];
  for(const op of ops){
   const w=op.w(rx,ry,rz);
   if(w<=0.0005)continue;
   v=rot(v,op.pivot,op.axis,op.angle,w);
   n=rotDir(n,op.axis,op.angle,w);
  }
  pa[i]=v[0];pa[i+1]=v[1];pa[i+2]=v[2];
  const len=Math.hypot(n[0],n[1],n[2])||1;na[i]=n[0]/len;na[i+1]=n[1]/len;na[i+2]=n[2]/len;
 }
 P.setArray(pa);N.setArray(na);
 await io.write(`/tmp/bake/pose_${name}.glb`,doc);
 console.log('wrote',name);
}
