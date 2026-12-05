// Switchable presentation looks. A look is a full-screen grade applied after the scene renders;
// it never changes geometry, lighting logic or gameplay readability rules. 'standard' renders
// exactly as before (no post-process), so the original presentation is always one click away.
export const LOOKS=[
 {id:'standard',name:'STANDARD',note:'The current 0.2 presentation, untouched.'},
 {id:'ink',name:'INK & WASH',note:'Illustrated: inked silhouettes, stepped shading and a paper wash, after the style guide\'s vintage illustrated treatment.'},
 {id:'grime',name:'GRIME',note:'Grounded and oppressive: crushed shadows, sodium-warm grade, film grain and a heavy vignette.'},
 {id:'cassette',name:'CASSETTE',note:'Analogue monitor feed: phosphor-green tint, scanlines and soft bloom, like watching MU-1 on a station CRT.'}
];
export const LOOK_IDS=LOOKS.map(l=>l.id);
export function normaliseLook(id){return LOOK_IDS.includes(id)?id:'standard'}

const vertexShader='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fragmentShader=`
precision highp float;
uniform sampler2D tColor;uniform sampler2D tDepth;uniform vec2 resolution;uniform float cameraNear;uniform float cameraFar;uniform bool isOrtho;uniform int look;uniform float time;uniform float exposure;
varying vec2 vUv;
float linearDepth(vec2 uv){float d=texture2D(tDepth,uv).x;if(isOrtho)return cameraNear+d*(cameraFar-cameraNear);float z=d*2.-1.;return 2.*cameraNear*cameraFar/(cameraFar+cameraNear-z*(cameraFar-cameraNear));}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
// Depth and colour discontinuities give outlines that follow silhouettes rather than every texture speck.
float edge(vec2 uv,float px){vec2 o=px/resolution;float c=linearDepth(uv);float dx=abs(linearDepth(uv+vec2(o.x,0.))-linearDepth(uv-vec2(o.x,0.)));float dy=abs(linearDepth(uv+vec2(0.,o.y))-linearDepth(uv-vec2(0.,o.y)));float depthEdge=smoothstep(.035,.12,(dx+dy)/max(c,.001)*6.);
 float l1=luma(texture2D(tColor,uv+vec2(o.x,0.)).rgb),l2=luma(texture2D(tColor,uv-vec2(o.x,0.)).rgb),l3=luma(texture2D(tColor,uv+vec2(0.,o.y)).rgb),l4=luma(texture2D(tColor,uv-vec2(0.,o.y)).rgb);float colEdge=smoothstep(.18,.42,abs(l1-l2)+abs(l3-l4));return max(depthEdge,colEdge*.55);}
vec3 aces(vec3 x){x*=.6;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 toSRGB(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){
 vec3 hdr=texture2D(tColor,vUv).rgb;vec3 col=toSRGB(aces(hdr*exposure));
 if(look==1){
  // Ink & wash: posterise value into a few painted steps, pull hue toward the working palette, ink the edges.
  float l=luma(col);float steps=4.;float ls=floor(l*steps+.5)/steps;vec3 tint=col/max(l,.001);
  vec3 washed=mix(vec3(ls),ls*tint,.62);washed=mix(washed,washed*vec3(1.03,1.,.9),.5);
  float paper=noise(vUv*resolution/3.)*.06+noise(vUv*resolution/40.)*.08;vec3 paperCol=vec3(.86,.82,.7);
  washed=mix(washed,washed*paperCol+paper*.25,.35);
  float hatch=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)/5.))*step(l,.22)*.18;
  float e=edge(vUv,1.25);col=mix(washed-hatch,vec3(.07,.065,.055),e*.9);
 }else if(look==2){
  // Grime: crush shadows, warm the mids, desaturate and burn the edges of frame.
  float l=luma(col);col=mix(vec3(l),col,.62);col=pow(col,vec3(1.18));col*=vec3(1.08,.98,.82);
  col=mix(col,col*col*1.6,.25);vec2 c=vUv-.5;float v=1.-dot(c,c)*1.7;col*=clamp(v,0.,1.);
  float g=hash(vUv*resolution+fract(time)*91.)-.5;col+=g*.055;
  float e=edge(vUv,1.)*.35;col*=1.-e;
 }else if(look==3){
  // Cassette: green phosphor, scanlines, gentle bloom and a slight barrel curve.
  vec2 c=vUv-.5;vec2 uv=.5+c*(1.+dot(c,c)*.08);vec3 src=toSRGB(aces(texture2D(tColor,uv).rgb*exposure));
  vec3 bloom=vec3(0.);for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){bloom+=toSRGB(aces(texture2D(tColor,uv+vec2(i,j)*2.5/resolution).rgb*exposure));}bloom/=25.;
  float l=luma(src)*.85+luma(bloom)*.35;col=vec3(.62,.86,.48)*l+vec3(.02,.04,.02);
  col*=.82+.18*sin(gl_FragCoord.y*3.14159*.5);col*=1.-smoothstep(.42,.72,length(c));
  col+=(hash(uv*resolution+time)-.5)*.03;if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)col=vec3(0.);
 }
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;

export function createLookRenderer(THREE,renderer){
 let current='standard',target=null,material=null,quad=null,quadScene=null,quadCamera=null;
 const LOOK_INDEX={standard:0,ink:1,grime:2,cassette:3};
 function ensure(){
  const size=renderer.getDrawingBufferSize(new THREE.Vector2());
  if(target&&target.width===size.x&&target.height===size.y)return;
  target?.dispose();
  target=new THREE.WebGLRenderTarget(size.x,size.y,{type:THREE.HalfFloatType,samples:4});
  target.depthTexture=new THREE.DepthTexture(size.x,size.y);target.depthTexture.type=THREE.FloatType;
  if(!material){
   material=new THREE.ShaderMaterial({vertexShader,fragmentShader,depthTest:false,depthWrite:false,uniforms:{tColor:{value:null},tDepth:{value:null},resolution:{value:new THREE.Vector2()},cameraNear:{value:.1},cameraFar:{value:100},isOrtho:{value:true},look:{value:0},time:{value:0},exposure:{value:1}}});
   quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);quad.frustumCulled=false;quadScene=new THREE.Scene();quadScene.add(quad);quadCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  }
  material.uniforms.resolution.value.set(size.x,size.y);
 }
 return {
  get look(){return current},
  set look(id){current=normaliseLook(id)},
  render(scene,camera){
   if(current==='standard'){renderer.render(scene,camera);return}
   // A look is presentation only: if the grade cannot run on this device, fall back to the
   // standard presentation rather than leaving the player with a black screen.
   try{this.renderGraded(scene,camera)}catch(error){console.warn('Look "'+current+'" failed, reverting to STANDARD.',error);current='standard';renderer.setRenderTarget(null);renderer.render(scene,camera)}
  },
  renderGraded(scene,camera){
   ensure();
   // Tone mapping moves into the grade so the look shapes the final values, not a pre-clipped image.
   const toneMapping=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;
   renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);
   const u=material.uniforms;u.tColor.value=target.texture;u.tDepth.value=target.depthTexture;u.cameraNear.value=camera.near;u.cameraFar.value=camera.far;u.isOrtho.value=!!camera.isOrthographicCamera;u.look.value=LOOK_INDEX[current];u.time.value=performance.now()/1000;u.exposure.value=renderer.toneMappingExposure;
   renderer.render(quadScene,quadCamera);renderer.toneMapping=toneMapping;
  }
 };
}
