import * as T from 'three';
import {track,route,headings,camKeys,lookKeys,distance} from './blocking.mjs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const takeMode = new URLSearchParams(location.search).get('take');
const chipCut = takeMode === 'chip' || takeMode === 'director';
const directorCut = takeMode === 'director';
const pressOffset = chipCut ? -18 : 0;
// All blocking uses the stage plan in metres: east +X, media rail +Y, height +Z.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const Z=V(0,0,1), Y=V(0,1,0), pi=Math.PI, mix=T.MathUtils.lerp;
const clamp=x=>Math.max(0,Math.min(1,x));
const s=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const blend=(a,b,u)=>a.clone().lerp(b,u);
const scene=new T.Scene();
scene.background=new T.Color(0x121923);
scene.fog=new T.FogExp2(0x17202d, directorCut ? .012 : .025);
const camera=new T.PerspectiveCamera(27,1720/720,.025,95);
camera.up.copy(Z);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setSize(1720,720,false);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.02;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
document.querySelector('main').append(renderer.domElement);
const mat=(c, r=.76, m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const lamp=(c,intensity=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(intensity),toneMapped:false});
const iron=mat(0x272e39), silver=mat(0x9ba4aa,.44,.35), gold=mat(0x9b7950,.45,.25);
const fabric=mat(0x27303a), teal=lamp(0x75c3bd), honey=lamp(0xffdfac);
const structure=new T.Group();scene.add(structure);
const boxGeom=new T.BoxGeometry(), ballGeom=new T.SphereGeometry(1,20,14);
const tubeGeom=new T.CylinderGeometry(1,1,1,12), axis=new T.Quaternion().setFromUnitVectors(Y,Z);
function mesh(g,m,p,parent=structure){
 const o=new T.Mesh(g,m);o.position.copy(p);parent.add(o);return o;
}
function box(p,size,m,parent){const o=mesh(boxGeom,m,p,parent);o.scale.copy(size);return o}
function ball(p,size,m,parent){const o=mesh(ballGeom,m,p,parent);o.scale.copy(size);return o}
function tube(o,a,b,r,rz=r){
 const d=b.clone().sub(a);o.position.copy(a).lerp(b,.5);
 o.quaternion.setFromUnitVectors(Y,d.clone().normalize());o.scale.set(r,d.length(),rz);
 return o;
}
function rod(a,b,r,m,parent){return tube(mesh(tubeGeom,m,V(),parent),a,b,r)}
function disc(p,r1,r2,h,m,parent){
 const o=mesh(new T.CylinderGeometry(1,1,h,80),m,p,parent);
 o.quaternion.copy(axis);o.scale.set(r1,1,r2);return o;
}
function ring(p,rx,ry,r,m,parent){const o=mesh(new T.TorusGeometry(rx,r,8,104),m,p,parent);o.scale.y=ry/rx;return o}
function canvasMap(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function lettering(text,bg,fg,w=1024,h=96){
 return canvasMap(w,h,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;
 c.textAlign='center';c.textBaseline='middle';c.font='600 '+Math.floor(h*.63)+'px Helvetica Neue,Arial,sans-serif';
 c.fillText(text,w/2,h*.53,w*.96)});
}
function panel(p,w,h,texture,normal){
 const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}),p);
 o.up.copy(Z);o.lookAt(p.clone().add(normal));return o;
}
function light(p,c,power,range){const l=new T.PointLight(c,power,range,2);l.position.copy(p);scene.add(l);return l}
const hemi=new T.HemisphereLight(0xcad9ec,0x827868,1.25);
hemi.position.copy(Z);scene.add(hemi);
const key=new T.DirectionalLight(0xffe6c1,1.65);key.position.set(5,-3,10);scene.add(key);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.1,far:45});
key.position.set(3,-7,16);key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00035;key.shadow.normalBias=.012;
const rim=new T.DirectionalLight(0x9ecae9,.8);rim.position.set(-4,6,4);scene.add(rim);
light(V(-17,-1,2.7),0x94bddd,13,7);
const exchangeKey=new T.SpotLight(0xffcd9a,28,9,.96,.88,2);
exchangeKey.position.set(-11.35+pressOffset,1.8,3.2);exchangeKey.target.position.set(-12.25+pressOffset,.4,1.12);
exchangeKey.castShadow=true;exchangeKey.shadow.mapSize.set(1024,1024);exchangeKey.shadow.bias=-.0005;scene.add(exchangeKey,exchangeKey.target);
light(V(-13.5+pressOffset,-1.45,2.14),0x98bfd6,3.9,4);
light(V(-9.8,-.5,3),0xffcf8e,35,8);
light(V(1,-1,5),0xffe0b2,110,16);
light(V(3,3,3.4),0x98cfd1,28,9);

// Keep the surveyed Forma structures. Replace its three static Justin markers,
// block chairs, solid curtain opening and rectangular table with playable staging.
const gltf=await new GLTFLoader().loadAsync('/web/assets/cg/prologue/previz/set_whitebox.glb');
gltf.scene.rotation.x=pi/2;
const retain=/^(stage|stage_rim|bleacher_[ns][123]|press_desk|laptop[12]|plinth|cash|bracelet|rail_east|flag[1-4])$/;
gltf.scene.traverse(o=>{if(!o.isMesh)return;o.visible=retain.test(o.name);
 if(chipCut && /^(press_desk|laptop[12])$/.test(o.name))o.position.x+=pressOffset;
 if(o.visible){o.material=o.name==='stage_rim'?teal:o.name.startsWith('bleacher')?mat(0x38404a):o.name==='stage'?mat(0x51555c):o.material}
});
structure.add(gltf.scene);
box(V(-5,0,-.06),V(58,43,.12),mat(0x343b42));
box(V(-19,0,.01),V(18,3.6,.05),mat(0x4a5158));
// Folded masking and asymmetric practicals give the walk a distance scale.
function drape(parent,width,height,p,heading,material){
 const g=new T.PlaneGeometry(width,height,Math.ceil(width*12),6),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),v=a.getY(i);
 a.setXYZ(i,x,.064*Math.cos(x*19)+.018*Math.sin(x*37+v*.27),v);}
 g.computeVertexNormals();material.side=T.DoubleSide;
 const o=mesh(g,material,p,parent);o.rotation.z=heading;return o;
}
const drapeMat=mat(0x292e3a);
drape(structure,17,4.3,V(-20.5,-1.72,2.12),0,drapeMat);
drape(structure,13.25,4.3,V(-21.8,1.72,2.12),0,drapeMat);
drape(structure,5.4,4.3,V(-12.6,3.05,2.12),0,drapeMat);
for(const side of [-1,1])drape(structure,12,7,V(-10.45,side*7.52,3.5),pi/2,drapeMat);
// A real opening with a high-value vertical cue. The strip travels with the fold.
const seam=box(V(-10.53,.045,2.1),V(.014,.021,4.18),honey,scene);
const leaves=[-1,1].map(side=>drape(scene,1.65,6,V(-10.5,side*.86,3),pi/2,mat(0x242835)));
for(const x of [-24,-20,-16,-12]){
 box(V(x,-1.69,2.36),V(.7,.08,.14),iron);
 box(V(x,-1.637,2.36),V(.56,.022,.05),lamp(0xafcddd));
 box(V(x,0,3.22),V(.06,3.65,.08),iron);
}
for (const x of [-21.6,-18.8,-16.8]){
 box(V(x,-1.32,.45),V(1.04,.63,.78),mat(0x303a43));
 for(const dx of [-.47,.47])box(V(x+dx,-1.32,.46),V(.028,.65,.77),silver);
 box(V(x,-1.32,.83),V(1.06,.66,.03),silver);
}
// A bin and shallow silver sealing pouches sit on the backstage side of the rail.
const screen=lettering('RULE 64   /   DEVICES','#1c262c','#b6c3c7',512,80);
panel(V(-15.8,-1.3,1.25),.75,.13,screen,V(0,1,0));
box(V(-15.8,-1.2,.84),V(1.1,.42,.07),silver);box(V(-15.8,-1.2,.94),V(.42,.30,.13),iron);
for(const x of [-13.8,-12.7,-11.28]){
 disc(V(x+pressOffset,.7,.05),.13,.13,.075,iron);rod(V(x+pressOffset,.7,.06),V(x+pressOffset,.7,.96),.024,gold);ball(V(x+pressOffset,.7,.98),V(.045,.045,.045),gold);
}
for(const [a,b] of [[-13.8,-12.7],[-12.7,-11.28]]){
 const c=new T.QuadraticBezierCurve3(V(a+pressOffset,.7,.93),V((a+b)/2+pressOffset,.7,.71),V(b+pressOffset,.7,.93));
 mesh(new T.TubeGeometry(c,20,.028,8,false),mat(0x553039),V());
}
// Arena footprint and seating follow the bible. Broadcast light ring is revealed
// beyond the moving drape, before the camera descends toward seat seven.
const rampGeom=new T.BufferGeometry();
rampGeom.setAttribute('position',new T.Float32BufferAttribute([-8.3,-1.8,.042,-6.68,-1.8,.353,-6.68,1.65,.353,-8.3,1.65,.042],3));
rampGeom.setIndex([0,1,2,0,2,3]);rampGeom.computeVertexNormals();mesh(rampGeom,mat(0x50555b),V());
const felt=mat(0x355551),pad=mat(0x30363c),chairMat=mat(0x474c54);
disc(V(0,0,.64),1.84,.74,.53,iron);
disc(V(0,0,.976),2.45,1.16,.12,iron);
disc(V(0,0,1.043),2.47,1.18,.026,teal);
disc(V(0,0,1.087),2.49,1.20,.075,pad);
disc(V(0,0,1.13),2.31,1.035,.023,felt);
const feltLine=ring(V(0,0,1.145),2.04,.85,.008,gold);
if(chipCut)feltLine.scale.z=.09;
for(const r of [3.5,3.76]) ring(V(0,0,4.34),r,r,.035,silver);
const ringTex=lettering('MAIN EVENT     /     FINAL TABLE      •      WORLD SERIES OF POKER      •      ','#26383d','#ebd9b5',2048,100);
ringTex.wrapS=T.RepeatWrapping;ringTex.repeat.x=3;
const fascia=mesh(new T.CylinderGeometry(3.7,3.7,.32,120,1,true),new T.MeshBasicMaterial({map:ringTex,side:T.FrontSide}),V(0,0,4.57));
fascia.quaternion.copy(axis);
ring(V(0,0,4.39),3.7,3.7,.024,teal);ring(V(0,0,4.75),3.7,3.7,.02,honey);
for(let i=0;i<28;i++){
 const a=2*pi*i/28,x=3.62*Math.cos(a),y=3.62*Math.sin(a);
 rod(V(x,y,4.33),V(x,y,4.74),.017,iron);
 if(i%2===0){box(V(x,y,4.25),V(.22,.21,.12),iron);disc(V(x,y,4.177),.074,.074,.018,honey);}
 if(i%7===0)rod(V(x,y,4.75),V(x,y,8.0),.015,iron);
}
// Solid fascia masks the reverse side of the lettering. The compact central
// scoreboard is suspended from the truss, as in the arena master.
const innerFascia=mesh(new T.CylinderGeometry(3.67,3.67,.32,112,1,true),mat(0x26343e),V(0,0,4.57));
innerFascia.material.side=T.DoubleSide;innerFascia.quaternion.copy(axis);
const scoreTex=canvasMap(2048,384,(c,w,h)=>{
 c.fillStyle='#212934';c.fillRect(0,0,w,h);
 c.fillStyle='#b0a195';c.fillRect(0,28,w,3);c.fillStyle='#82b5af';c.fillRect(0,h-28,w,3);
 c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<4;i++){
  const x=(i+.5)*w/4;
  c.font='600 42px Helvetica Neue,Arial';c.fillStyle='#e8dfcc';c.fillText('WORLD SERIES OF POKER',x,135,452);
  c.font='500 27px Helvetica Neue,Arial';c.fillStyle='#99bcbf';c.fillText('MAIN EVENT   /   FINAL TABLE',x,205,420);
  c.font='500 19px Helvetica Neue,Arial';c.fillStyle='#d0c0a8';c.fillText('GGPOKER      •      CAESARS SPORTSBOOK',x,268,425);
 }
});
const scoreboard=mesh(new T.CylinderGeometry(1.76,1.76,.76,96,1,false),[new T.MeshBasicMaterial({map:scoreTex}),iron,iron],V(0,0,3.88));scoreboard.quaternion.copy(axis);
for(const z of [3.49,4.27])ring(V(0,0,z),1.76,1.76,.022,honey);
// Raking shafts start under the lens housings and dissolve before reaching felt.
const shaftMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 uniforms:{tint:{value:new T.Color(0xffddad)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 vUv;uniform vec3 tint;void main(){float a=.045*pow(vUv.y,1.8);gl_FragColor=vec4(tint,a);}'});
for(let i=0;i<10;i++){
 const a=i*pi/5;
 const top=V(3.62*Math.cos(a),3.62*Math.sin(a),4.18),bottom=V(2.72*Math.cos(a),2.72*Math.sin(a),.35);
 const beam=mesh(new T.CylinderGeometry(.047,.64,top.distanceTo(bottom),24,1,true),shaftMaterial,blend(bottom,top,.5));beam.quaternion.setFromUnitVectors(Y,top.clone().sub(bottom).normalize());
}
const wallTexture=lettering('WORLD SERIES OF POKER     /     FINAL TABLE','#33484d','#e4e2ce',1536,112);
const sponsor=lettering('GGPOKER      •      MAIN EVENT      •      CAESARS SPORTSBOOK','#302e3a','#cdc5bf',1536,100);
for(const side of [-1,1]){
 panel(V(0,side*16,4.45),17,1.18,wallTexture,V(0,-side,0));
 panel(V(0,side*15.95,3.43),17,.53,sponsor,V(0,-side,0));
}
panel(V(10.9,0,3.82),10.4,1.02,wallTexture,V(-1,0,0));
panel(V(10.88,0,3.02),10.4,.43,sponsor,V(-1,0,0));
// Instanced gallery silhouettes share geometry; contrast stays below the players.
const crowdPalette=[0x47505d,0x625e61,0x50605c,0x5e606d,0x6a625d].map(c=>new T.Color(c));
const gallery=[];
for(const side of [-1,1])for(let row=0;row<3;row++)for(let i=0;i<28;i++)
 gallery.push(V(-8.7+i*.64+.14*(row%2),side*(10.85+row*2),1.35+row*.80));
for(let i=0;i<21;i++)gallery.push(V(9.55+(i%2)*.35,-5+i*.49,1.09+(i%3)*.04));
function crowdPart(offset,scale,isHead){
 const inst=new T.InstancedMesh(ballGeom,mat(0xffffff),gallery.length),tmp=new T.Object3D();
 gallery.forEach((p,i)=>{tmp.position.copy(p).add(V(0,0,offset+.04*Math.sin(i*8.1)));tmp.scale.copy(scale);tmp.updateMatrix();inst.setMatrixAt(i,tmp.matrix);inst.setColorAt(i,isHead?new T.Color(0xa39a91).multiplyScalar(.59+(i%5)*.045):crowdPalette[i%5]);});structure.add(inst);
}
crowdPart(.25,V(.239,.178,.35),false);crowdPart(.69,V(.118,.112,.16),true);
function tripod(p){
 const top=p.clone().add(V(0,0,1.47));
 for(let i=0;i<3;i++){const a=i*2*pi/3;rod(p.clone().add(V(.4*Math.cos(a),.4*Math.sin(a),0)),top,.032,iron)}
 box(top.clone().add(V(0,0,.13)),V(.32,.53,.27),iron);box(top.clone().add(V(0,.30,.13)),V(.24,.22,.18),fabric);
 box(top.clone().add(V(.14,-.21,.29)),V(.038,.04,.025),lamp(0xed5d48));
}
tripod(V(-3.75,-5,0));tripod(V(4.9,-5.3,0));tripod(V(4.8,4.9,0));
// Merge only the static draw calls; no skinned/animated object is baked into the set.
function batchStatic(){
 structure.updateMatrixWorld(true);const batches=new Map();
 structure.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;
 let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g=g.applyMatrix4(o.matrixWorld);
 for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
 if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
 const a=batches.get(o.material)||[];a.push(g);batches.set(o.material,a);o.userData.batched=true;});
 const old=[];structure.traverse(o=>{if(o.userData.batched)old.push(o)});old.forEach(o=>o.removeFromParent());
 for(const [m,gs] of batches){const g=mergeGeometries(gs);if(!g)throw Error('set batch failed');mesh(g,m,V());gs.forEach(x=>x.dispose())}
}
const skin=mat(0xc2b4a2),hair=mat(0x302e33),soles=mat(0x626269),trousers=mat(0x41444b);
const shadowMap=canvasMap(96,96,(c,w,h)=>{
 const r=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);
 r.addColorStop(0,'rgba(18,20,25,.58)');r.addColorStop(.45,'rgba(18,20,25,.36)');r.addColorStop(1,'rgba(18,20,25,0)');c.fillStyle=r;c.fillRect(0,0,w,h);
});
const shadowMat=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
function silhouette(levels,m,parent){
 const g=new T.LatheGeometry(levels.map(([z,r])=>new T.Vector2(r,z)),32);
 const o=mesh(g,m,V(),parent);o.quaternion.copy(axis);return o;
}
function makeActor(color,{female=false,scale=1,breadth=1,glasses=false,pass=false}={}){
 const root=new T.Group(),body=new T.Group(),head=new T.Group();
 scene.add(root);root.add(body);body.add(head);root.scale.setScalar(scale);
 const cloth=mat(color, .82);
 if(directorCut){
  // Pure clean high-contrast color-coded cylinder-pillar blocking (8 functional colors, zero confusion with doors/walls!)
  const pillarMat=new T.MeshStandardMaterial({color,roughness:.62,metalness:.04,emissive:color,emissiveIntensity:.16});
  const r=.19*breadth, h=female?1.64:1.78;
  const cyl=mesh(new T.CylinderGeometry(r*.94,r,h,24),pillarMat,V(0,0,h*.5),body);
  cyl.quaternion.copy(axis);
  ball(V(0,0,h),V(r*.94,r*.94,.05),pillarMat,body);
  head.position.set(0,0,h-.16);
  const shade=mesh(new T.PlaneGeometry(1.15,.85),shadowMat,V(0,0,.009),root);
  const dummy=new T.Group();
  const limbs=[-1,1].map(side=>({side,upperArm:dummy,lowerArm:dummy,hand:dummy,thigh:dummy,shin:dummy,foot:dummy,sole:dummy}));
  return {root,body,head,limbs,shade,scale,pillar:true};
 }
 const neck=mat(0xac9e8f);
 const torso=silhouette([[.84,.12],[.89,.17],[.98,.18],[1.10,.178],[1.28,.22],[1.39,.237],[1.43,.21],[1.475,.107]],cloth,body);
 torso.scale.set(.73,1,breadth);
 ball(V(0,0,.94),V(.143,.169,.14),trousers,body);
 ball(V(.007,0,1.483),V(.083,.084,.117),neck,body);
 head.position.set(.012,0,1.505);
 const face=silhouette([[0,.051],[.022,.082],[.074,.109],[.139,.127],[.195,.13],[.249,.116],[.285,.088],[.30,.005]],skin,head);
 face.scale.set(1.03,1,.86);face.position.x=.006;
 ball(V(-.02,0,.225),V(.142,.12,.117),hair,head);
 const bridge=ball(V(.124,0,.13),V(.020,.019,.038),skin,head);bridge.rotation.y=.26;
 if(female)ball(V(-.097,0,.085),V(.094,.123,.207),hair,head);
 if(glasses){
  for(const side of [-1,1]){
   rod(V(-.026,side*.112,.16),V(.112,side*.089,.155),.006,iron,head);
   const frame=mesh(new T.TorusGeometry(.042,.005,6,20),iron,V(.119,side*.054,.153),head);
   frame.rotation.y=pi/2;frame.scale.set(.66,1,1);
  }
  rod(V(.12,-.017,.16),V(.12,.017,.16),.004,iron,head);
 }
 if(pass){
  for(const side of [-1,1])rod(V(.07,side*.066,1.469),V(.148,0,1.23),.009,female?teal:iron,body);
  box(V(.149,0,1.184),V(.018,.077,.101),mat(0xcecbbb),body);
 }
 const limbs=[];
 for(const side of [-1,1]){
  const ell=(material)=>mesh(ballGeom,material,V(),root);
  limbs.push({side,upperArm:ell(cloth),lowerArm:ell(female?skin:cloth),hand:ell(skin),thigh:ell(trousers),shin:ell(trousers),foot:ell(iron),sole:ell(soles)});
 }
 const shade=mesh(new T.PlaneGeometry(1.22,.88),shadowMat,V(0,0,.009),root);
 return {root,body,head,limbs,shade,scale};
}
// Bend the elbow/knee on a fixed side of its shoulder-to-wrist/hip-to-ankle line.
function joint(a,b,l1,l2,pole){
 const v=b.clone().sub(a),d=Math.max(.001,v.length());v.divideScalar(d);
 const reach=Math.min(d,l1+l2-.0001),along=(l1*l1-l2*l2+reach*reach)/(2*reach);
 const n=pole.clone().addScaledVector(v,-pole.dot(v)).normalize();
 return a.clone().addScaledVector(v,along).addScaledVector(n,Math.sqrt(Math.max(0,l1*l1-along*along)));
}
function segment(o,a,b,r,w){
 const delta=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(Y,delta.clone().normalize());o.scale.set(r,delta.length()*.55,w);
}
function transformLocal(actor,point){
 return point.clone().multiplyScalar(actor.scale).applyAxisAngle(Z,actor.root.rotation.z).add(actor.root.position);
}
function toLocal(actor,point){
 return point.clone().sub(actor.root.position).applyAxisAngle(Z,-actor.root.rotation.z).divideScalar(actor.scale);
}
function pose(actor,{phase=0,stride=0,sit=0,nod=0,turn=0,targets={}}={}){
 const {body,head}=actor;
 const bob=.020*stride*(.5-.5*Math.cos(phase*2)),drop=.392*sit;
 body.position.set(0,0,bob-drop);head.rotation.set(0,nod,turn);
 const hands={};
 if(actor.pillar){
  for(const side of [-1,1]){
   const target=targets[side];
   const idle=V(.18,side*.22,1.12+bob-drop);
   const wrist=target?idle.lerp(toLocal(actor,target.p),target.weight):idle;
   hands[side]=transformLocal(actor,wrist);
  }
  return hands;
 }
 for(const l of actor.limbs){
  const side=l.side,k=phase+(side===1?pi:0),swing=Math.cos(k),cycle=((k/(2*pi))%1+1)%1;
  const swingU=clamp((cycle-.5)*2),lift=Math.sin(pi*swingU);
  // One half-cycle in stance: the planted foot cancels the root translation.
  const stepX=.34-1.36*cycle+1.36*s(0,1,swingU);
  const hip=V(0,side*.102,.91+bob-drop);
  const ankle=V(mix(stride*stepX,.37,sit),side*.115,.104+.11*stride*lift);
  const knee=joint(hip,ankle,.445,.424,V(1,side*.07,.05));
  segment(l.thigh,hip,knee,.089,.096);segment(l.shin,knee,ankle,.062,.068);
  const shoe=ankle.clone().add(V(.055,0,-.039));
  l.foot.position.copy(shoe);l.foot.scale.set(.149,.07,.067);l.sole.position.copy(shoe).z-=.038;l.sole.scale.set(.15,.071,.024);
  const shoulder=V(0,side*.214,1.385+bob-drop);
  const idle=V(.022-.13*stride*swing,side*.254,.861+bob+.029*stride*Math.abs(swing));
  idle.lerp(V(.383,side*.154,.806),sit);
  const target=targets[side],wrist=target?idle.lerp(toLocal(actor,target.p),target.weight):idle;
  const elbow=joint(shoulder,wrist,.305,.303,V(-.65,side*.64,-.9));
  segment(l.upperArm,shoulder,elbow,.071,.073);segment(l.lowerArm,elbow,wrist,.055,.053);
  l.hand.position.copy(wrist);l.hand.scale.set(.051,.039,.056);
  hands[side]=transformLocal(actor,wrist);
 }
 return hands;
}
const justin=makeActor(directorCut?0x2E7DFF:0x545d6a,{glasses:true,pass:true});
const zoey=makeActor(directorCut?0x00BCD4:0x3b797c,{female:true,scale:.91,glasses:true,pass:true});
zoey.root.position.set(-12.09,1.23,.045);zoey.root.rotation.z=-pi/2;
const seats=[[-1.52,-1.41,0x4d5b72],[-2.64,0,0x454753],[-1.55,1.38,0x5b5268],[-.54,1.48,0x566456],[.54,1.48,0x555f70],[1.55,1.38,0x72615c],[2.79,0,0x545d6a],[1.57,-1.37,0x5a4e49],[.77,-1.52,0x514d56],[0,-1.62,0x7d8186]];
const chipMats=[mat(0xbaa170),mat(0x8b6968),mat(0x809696)],chipGeo=new T.CylinderGeometry(.039,.039,.014,16);
const nameTexture=lettering('07     JUSTIN CHEN','#303b40','#ebdec3',768,108);
let heroChair,dealer;
for(const [i,[x,y,c]] of seats.entries()){
 const a=Math.atan2(-y,-x),chair=new T.Group();
 (i===6?scene:structure).add(chair);chair.position.set(x,y,.35);chair.rotation.z=a;
 const seat=box(V(-.02,0,.47),V(.46,.43,.1),chairMat,chair);
 const back=box(V(-.244,0,.714),V(.07,.437,.48),chairMat,chair);back.rotation.y=-.085;
 rod(V(0,0,.075),V(0,0,.46),.046,silver,chair);disc(V(0,0,.04),.175,.175,.052,iron,chair);
 if(i===6)heroChair=chair;
 else{
  const seatCol=directorCut?(i===9?0xF5C400:0xFF6D00):c;
  const actor=makeActor(seatCol,{breadth:i===7?1.18:1,female:[2,5,9].includes(i),scale:.95+(i%3)*.04});
  actor.root.position.set(x,y,.35);actor.root.rotation.z=a;pose(actor,{sit:1,turn:(i%3-1)*.07,nod:.045});
  if(i===9)dealer=actor;else structure.attach(actor.root);
 }
 if(i===9)continue;
 const f=V(Math.cos(a),Math.sin(a),0),left=V(-Math.sin(a),Math.cos(a),0);
 const chipOrigin=V(x,y,1.154).addScaledVector(f,.71).addScaledVector(left,.29);
 for(let j=0;j<3;j++)for(let k=0;k<3+(i*3+j*5)%8;k++){
  const p=chipOrigin.clone().addScaledVector(f,.086*(j%2)).addScaledVector(left,.087*Math.floor(j/2));p.z+=.014*k;
  const o=mesh(chipGeo,chipMats[(j+Math.floor(k/4))%3],p);o.quaternion.copy(axis);
 }
}
const idPlate=panel(V(2.05,chipCut?-.43:.315,1.224),.47,.073,nameTexture,V(1,-.22,.75));
const phone=new T.Group();scene.add(phone);
box(V(),V(.084,.164,.015),silver,phone);box(V(0,0,.009),V(.077,.156,.004),lamp(0x182732),phone);
const cardBack=canvasMap(192,280,(c,w,h)=>{
 c.fillStyle='#ebe2d2';c.fillRect(0,0,w,h);c.fillStyle='#7d4c49';c.fillRect(8,8,w-16,h-16);
 c.strokeStyle='#aa7770';c.lineWidth=2;for(let y=-w;y<h+w;y+=12){c.beginPath();c.moveTo(8,y);c.lineTo(w-8,y+w-16);c.stroke();c.beginPath();c.moveTo(w-8,y);c.lineTo(8,y+w-16);c.stroke();}
 c.strokeStyle='#e4d0bd';c.strokeRect(12,12,w-24,h-24);
});
const cards=[0,1].map(()=>mesh(new T.PlaneGeometry(.084,.12),new T.MeshBasicMaterial({map:cardBack,side:T.DoubleSide}),V(),scene));
const takeCtx={
 T,V,s,blend,scene,structure,camera,renderer,hemi,key,rim,justin,zoey,heroChair,phone,cards,seam,leaves,
 mat,lamp,iron,silver,fabric,mesh,box,ball,rod,disc,ring,canvasMap,panel,lettering,light,drape,
 makeActor,pose,segment,transformLocal,ballGeom
};
const chipTake=directorCut
 ? (await import('./director-take.mjs')).createDirectorTake(takeCtx)
 : chipCut
 ? (await import('./chip-take.mjs')).createChipTake(takeCtx)
 : null;
batchStatic();
scene.traverseVisible(o=>{
 if(!o.isMesh||o.material.transparent||o.isInstancedMesh||o.material.isMeshBasicMaterial)return;
 o.receiveShadow=true;o.castShadow=true;
});

function renderLegacy(frame){
 const t=frame/24,[x,y]=track(route,t);const dist=distance[frame];
 const z=.04+.31*s(-8.25,-6.85,x),sit=s(27.48,28.66,t);
 justin.root.position.set(x,y,z);justin.root.rotation.z=track(headings,t)[0]*pi/180;
 const pace=Math.min(1,(distance[Math.min(720,frame+1)]-distance[Math.max(0,frame-1)])*12/1.1);
 const meet=V(-11.87,.67,1.266);
 const offer=s(7.3,8.75,t)*(1-s(11.4,12.54,t)),accept=s(10.0,10.87,t);
 const kept=V(-11.94,1.13,1.025);
 const receive=blend(meet.clone().add(V(0,.15,.006)),kept,s(11.45,12.58,t));
 const settle=s(28.34,29.84,t);
 const hands=pose(justin,{phase:dist*2*pi/1.36,stride:pace,sit,turn:.10*(s(5.65,6.9,t)-s(12,13.1,t)),nod:.115*(s(7.8,8.9,t)-s(11.65,12.5,t))+.16*sit,
  targets:{'-1':{p:meet,weight:offer},'1':{p:V(2.215,-.134,1.18),weight:settle}}});
 const zh=pose(zoey,{turn:.27*(s(7.4,8.72,t)-s(9.35,10.2,t)),nod:.17*(s(8.5,9.4,t)-s(12.4,13.1,t))+.12*s(13.5,15,t),
  targets:{'1':{p:receive,weight:accept}}});
 const owner=s(10.92,11.42,t);
 phone.position.copy(blend(hands[-1].clone().add(V(0,.076,.018)),zh[1].clone().add(V(0,-.074,.018)),owner));
 phone.rotation.set(.30*offer-.24*owner,-.48-.37*offer,.12+.32*(1-offer)*(1-owner));
 const parted=s(13.65,15.48,t);
 seam.position.y=.045+1.02*parted;
 const stageLight=s(14.75,16.8,t);
 hemi.intensity=mix(.33,1.00,stageLight);key.intensity=mix(.24,1.95,stageLight);
 rim.intensity=mix(.39,.86,stageLight);renderer.toneMappingExposure=mix(.80,1.04,stageLight);
 leaves.forEach((o,i)=>o.position.y=(i===0?-1:1)*(.858+1.02*parted));
 heroChair.position.x=2.79+.34*(1-s(27.93,28.86,t));
 const reach=s(27.5,28.32,t)-s(28.83,29.40,t);
 pose(dealer,{sit:1,targets:{'-1':{p:V(.30,-.87,1.20),weight:reach}}});
 cards.forEach((o,i)=>{const k=s(28.46+i*.24,29.34+i*.31,t);
 o.position.copy(blend(V(.29,-.91+.02*i,1.157),V(2.109+.035*i,-.12+.086*i,1.157+.001*i),k));o.rotation.z=mix(-.4+i*.09,.035+i*.16,k);});
 camera.position.fromArray(track(camKeys,t));camera.lookAt(V(...track(lookKeys,t)));
 renderer.render(scene,camera);
}
const slider=document.querySelector('input'),out=document.querySelector('output'),btn=document.querySelector('button');
const frames=chipTake?.frames ?? 720,render=chipTake?.render ?? renderLegacy;
slider.max=String(frames-1);
if(directorCut)document.title='序幕 · 七号位（导演版白模）';
else if(chipTake)document.title='序幕 · 七号位';
let current=0,playing=false,start=0;
function display(f){current=f;render(f);slider.value=f;out.textContent=Math.floor(f/24)+'s '+String(f%24).padStart(2,'0')+'f';}
slider.oninput=()=>{playing=false;btn.textContent='播放';display(Number(slider.value))};
function tick(now){if(!playing)return;const f=Math.min(frames-1,Math.floor((now-start)*.024));display(f);
 if(f===frames-1){playing=false;btn.textContent='重播'}else requestAnimationFrame(tick);}
btn.onclick=()=>{playing=!playing;btn.textContent=playing?'暂停':'播放';if(playing){start=performance.now()-(current===frames-1?0:current/24*1000);requestAnimationFrame(tick)}};
display(0);window.take={render,canvas:renderer.domElement,frames};
