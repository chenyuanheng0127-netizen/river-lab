import {track} from './blocking.mjs';
import {buildChipHand} from './chip-hand.mjs';
import {buildConcourse} from './concourse.mjs';

const fps=24,seconds=144,frames=fps*seconds;
const route=[
 [0,-84,-.85],[14,-84,-.85],[22,-76.15,-.96],[31,-66.4,-.44],[34.5,-63.8,.18],
 [35.5,-63.65,.32],[38,-61.8,.45],[44.7,-55.4,.32],[47.2,-54.85,.49],[50,-54.7,.49],
 [57,-47.9,.21],[66,-38.2,-.25],[73.5,-30.8,-.04],[75.2,-30.04,.16],
 [97.7,-30.04,.16],[100.8,-28.14,.08],[106,-22.35,.15],[112,-15.26,.14],
 [116,-10.48,.04],[119,-7.17,-.32],[122.6,-3.62,-1.85],[125.5,-.22,-2.65],
 [127.2,1.78,-2.47],[128.8,2.92,-1.54],[130.0,2.89,-.49],[130.8,2.76,-.13],
 [131.5,2.94,-.03],[132.4,2.79,0],[144,2.79,0]
];
const turns=[[0,0],[28,0],[33,13],[38,4],[45,12],[48,28],[50,13],[53,-4],[69,0],[73.9,0],[75.2,22],[77.4,86],[96.2,86],[99,0],[112,0],[117,-4],[121,-23],[124,-16],[126,4],[128,39],[129.7,82],[130.8,138],[131.7,180],[144,180]];
const trip=[0];
for(let i=1;i<=frames;i++){const a=track(route,(i-1)/fps),b=track(route,i/fps);trip.push(trip[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
// Camera and look offsets are stage-aligned. Heights are measured from the set datum.
const cam=[
 [0,.157,-.033,1.719],[5,.157,-.033,1.719],[6.65,.14,-.59,1.74],[8.45,-.07,-1.53,1.58],[9.8,-.57,-1.73,1.49],[12.55,-1.78,-1.29,1.52],[15,-2.54,-.62,1.52],
 [24,-3.05,-.50,1.48],[31,-3.84,-1.04,1.43],[35,-3.35,-1.02,1.46],[40,-2.56,-.88,1.52],
 [46,-2.27,-.98,1.58],[49,-2.14,-.96,1.57],[53,-1.90,-1.37,1.48],[55.8,-.84,-1.95,1.52],[58,-1.92,-1.39,1.45],
 [65,-3.42,-.98,1.43],[71,-3.16,-.67,1.50],[74,-2.53,-.42,1.50],[77,-2.36,-.12,1.51],
 [80.7,-2.20,.34,1.55],[84,-2.15,.32,1.54],[88.4,-1.66,-.99,1.63],[91.1,-1.64,-.99,1.63],
 [95,-1.69,-.97,1.62],[98.3,-2.08,-.64,1.52],[101,-2.92,-.20,1.50],[110,-2.74,-.26,1.51],
 [115,-3.52,-.24,1.53],[119,-4.46,-.31,1.75],[122.6,-4.73,-.79,1.92],[125.3,-3.70,-1.41,1.93],
 [128,-1.37,-1.87,1.94],[130,.73,-2.42,1.89],[132,1.22,-1.23,1.85],[133.5,1.22,.38,1.83],[134.6,.53,.81,1.74],
 [135.7,.15,.82,1.65],[137.3,.025,.59,1.60],[138.6,.05,.40,1.60],[139.5,.045,.34,1.59],[144,.045,.34,1.59]
];
const aim=[
 [0,.394,-.204,1.327],[5,.394,-.204,1.327],[6.65,.281,-.12,1.395],[8.45,.115,-.06,1.475],[9.8,.09,-.08,1.35],[12.55,.10,-.03,1.31],[15,.12,.18,1.46],
 [24,.22,.26,1.40],[31,.45,.37,1.37],[35,.72,.64,1.39],[40,.25,.22,1.37],
 [46,.30,.76,1.38],[49,.30,.75,1.40],[53,.14,.06,1.36],[55.8,.18,-.12,1.30],[58,.12,.03,1.33],
 [65,.38,.24,1.43],[71,.39,.30,1.43],[74,.40,.44,1.42],[77,.18,.70,1.42],
 [80.7,.06,.68,1.41],[84,.07,.68,1.42],[88.4,.01,.88,1.50],[91.1,.02,.83,1.43],
 [95,.09,.68,1.32],[98.3,.26,.64,1.40],[101,.52,.33,1.42],[110,.54,.30,1.43],
 [115,1.70,.35,1.68],[119,3.3,.68,2.18],[122.6,.63,.67,1.49],[125.3,.48,.57,1.55],
 [128,.30,.18,1.74],[130,.04,.20,1.71],[132,-.14,.06,1.56],[133.5,-.10,.065,1.40],[134.6,-.13,.14,1.18],
 [135.7,-.21,.16,1.135],[137.3,-.428,.17,1.235],[138.6,-.459,.17,1.254],[139.5,-.461,.17,1.254],[144,-.461,.17,1.254]
];
const lens=[[0,12.6],[5,12.6],[7.5,24],[12,27],[31,29],[42,27],[74,27],[81,25],[93,24],[100,27],[116,29],[121,30],[128,27],[134,26],[138,16],[139.5,13],[144,13]];

export function createChipTake(ctx){
 const {T,V,s,blend,scene,structure,renderer,camera,hemi,key,rim,justin,zoey,heroChair,phone,cards,seam,leaves,
  mat,lamp,iron,silver,box,ball,rod,mesh,makeActor,pose,transformLocal}=ctx;
 buildConcourse(ctx);
 const rad=Math.PI/180;
 const world=(actor,x,y,z)=>transformLocal(actor,V(x,y,z));
 const localTarget=(actor,p,w=1)=>({p:transformLocal(actor,p),weight:w});
 const pulse=(a,b,c,d,t)=>s(a,b,t)*(1-s(c,d,t));
 // A folded hood has an opening, a rolled edge and a pointed back. A front
 // pouch has two angled, raised openings that locate both pocket actions.
 const cloth=mat(0x45515f),stitch=mat(0x6d7882),lining=mat(0x303b46);
 const hoodGeometry=new T.BufferGeometry(),vertices=[],indices=[];
 for(let row=0;row<4;row++)for(let i=0;i<=48;i++){
  const u=2*Math.PI*i/48,back=(1-Math.cos(u))/2;
  const rx=[.10,.138,.185,.109][row],ry=[.094,.155,.191,.139][row];
  vertices.push((-.065+rx*Math.cos(u))-(row===3?.058*back:0),ry*Math.sin(u),
   [1.465,1.51,1.458,1.394][row]-[.01,.05,.14,.245][row]*back);
  if(row&&i){const j=row*49+i;indices.push(j-50,j-1,j,j-50,j,j-49)}
 }
 hoodGeometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));hoodGeometry.setIndex(indices);hoodGeometry.computeVertexNormals();cloth.side=T.DoubleSide;
 mesh(hoodGeometry,cloth,V(),justin.body);
 const pouch=ball(V(.108,0,1.025),V(.065,.157,.114),cloth,justin.body);
 for(const k of [-1,1]){
  rod(V(.151,.084*k,1.101),V(.116,.148*k,1.002),.006,stitch,justin.body);
  rod(V(.090,k*.071,1.458),V(.153,k*.087,1.305),.0065,lining,justin.body);
  rod(V(.153,k*.087,1.305),V(.155,k*.088,1.294),.0075,silver,justin.body);
 }
 for(let i=0;i<24;i++){
  const p=k=>{const a=2*Math.PI*k/24,b=(1-Math.cos(a))/2;return V(-.065+.14*Math.cos(a),.155*Math.sin(a),1.513-.05*b)};
  rod(p(i),p(i+1),.007,cloth,justin.body);
 }
 rod(V(-.205,0,1.43),V(-.234,0,1.18),.0027,stitch,justin.body);
 const rightHand=buildChipHand(ctx,scene);
 const receivingHand=buildChipHand(ctx,scene);
 receivingHand.chip.visible=false;receivingHand.wrist.scale.set(.91,-.91,.91);
 zoey.limbs.find(l=>l.side===1).hand.visible=false;
 justin.limbs.find(l=>l.side===-1).hand.visible=false;
 const passOfficer=makeActor(0x606f73,{pass:true,scale:.99});
 passOfficer.root.position.set(-54.5,1.16,.028);passOfficer.root.rotation.z=-Math.PI/2;
 const mover=makeActor(0x61616c,{scale:.97});
 const cart=new T.Group();scene.add(cart);
 box(V(0,0,.489),V(.83,1.16,.75),iron,cart);
 for(const y of [-.52,.52])box(V(0,y,.49),V(.84,.024,.76),silver,cart);
 for(const x of [-.34,.34])for(const y of [-.44,.44])ball(V(x,y,.093),V(.074,.055,.077),lining,cart);
 rod(V(-.28,-.60,.89),V(.28,-.60,.89),.023,silver,cart);
 for(const [x,y,h,heading] of [[-78,3.17,.96,-1.2],[-68,3.42,1,2.3],[-65,3.79,.95,-2.1],[-46,-3.35,1,.8],[-37,3.04,.97,-1.2]]){
  const extra=makeActor(0x647079,{scale:h});extra.root.position.set(x,y,.02);extra.root.rotation.z=heading;pose(extra);structure.attach(extra.root);
 }
 const caller=makeActor(0x565d63,{pass:true,scale:.97});caller.root.position.set(-77.7,1.42,.025);caller.root.rotation.z=Math.PI+.22;
 const stagehand=makeActor(0x333e48,{scale:.98});stagehand.root.position.set(-10.30,1.27,.045);stagehand.root.rotation.z=-2.25;
 zoey.root.position.set(-30.00,1.23,.042);zoey.root.rotation.z=-Math.PI/2;
 const photo=new T.Group();scene.add(photo);box(V(),V(.064,.142,.093),iron,photo);
 const glass=mat(0x1b3640,.2,.4);rod(V(.028,0,.002),V(.114,0,.002),.041,iron,photo);
 rod(V(.114,0,.002),V(.117,0,.002),.034,glass,photo);
 const strap=[-1,1].map(()=>rod(V(),V(1,0,0),.005,lining,scene));
 cards.forEach(c=>c.visible=false);
 const positionAt=(keys,t)=>V(...track(keys,t));
 const rollStart=137;
 function render(frame){
  const t=frame/fps,[x,y]=track(route,t),sit=s(130.60,132.37,t),stageZ=.04+.31*s(-8.25,-6.85,x);
  const yaw=track(turns,t)[0]*rad;
  justin.root.position.set(x,y,stageZ);justin.root.rotation.z=yaw;
  const speed=Math.min(1,(trip[Math.min(frames,frame+1)]-trip[Math.max(0,frame-1)])*12/1.05);
  const g=s(8.85,11.55,t),openHand=blend(V(.30,-.207,1.267),V(.083,-.147,1.018),g);
  const endHand=blend(V(.084,-.145,.628),V(.37,-.17,.878),s(134.62,137.25,t));
  const meet=V(-29.84,.65,1.24),offering=s(91.9,94.18,t)*(1-s(96.3,97.7,t));
  const drawPhone=pulse(90.55,91.42,92.15,94.18,t);
  const cuff=pulse(53.3,54.6,55.5,57.2,t);
  const leftPass=pulse(44.4,46.3,48.6,50.35,t);
  const targets={};
  if(t<13.7)targets[-1]=localTarget(justin,openHand,1-s(11.71,13.7,t));
  if(cuff>0){targets[-1]=localTarget(justin,V(.27,-.265,1.14),cuff);targets[1]=localTarget(justin,V(.218-.035*s(54.7,55.4,t),-.214,1.152),cuff)}
  if(leftPass>0)targets[1]=localTarget(justin,V(.187,.061,1.26),leftPass);
  if(drawPhone>0||offering>0){
   const p=blend(world(justin,-.069,-.174,.86),meet,s(91.9,94.18,t));
   targets[-1]={p,weight:Math.max(drawPhone,offering)};
  }
  if(t>132.55)targets[-1]=localTarget(justin,endHand,s(132.55,134.18,t));
  const hands=pose(justin,{phase:trip[frame]*2*Math.PI/1.36,stride:speed,sit,
   nod:.33*(1-s(5.2,7.8,t))+.115*leftPass+.11*s(133.5,137,t),
   turn:.31*pulse(10.7,12.4,13.6,15.4,t)+.35*pulse(72.85,74.25,76.22,77.5,t)-.10*pulse(33,34,36,38,t),
   targets});
  const wrist=rightHand.wrist;
  wrist.position.copy(hands[-1]);
  const opening=1-s(11.6,13.4,t),ending=s(133.4,137,t);
  wrist.rotation.set(-.07*(opening+ending),1.27*(1-opening)*(1-ending)*(1-offering)+.13*g*opening,yaw,'ZYX');
  const active=(1-s(8.35,9.3,t))+s(136.6,137.15,t);
  const phase=t<100?Math.min(t,8.7):Math.max(0,t-rollStart);
  rightHand.animate(phase,active,.32*(1-active)+.55*offering);
  rightHand.chip.visible=t<11.18||t>=135.05;
  pouch.scale.z=.114*(1-.18*cuff);
  pose(caller,{turn:-.19*pulse(11,12,15,18,t),targets:{'1':localTarget(caller,V(.20,.21,1.38),pulse(10.6,11.85,14.1,16,t))}});
  const cartY=-3.78+7.1*s(30.2,38.7,t);cart.position.set(-62.5,cartY,.025);
  mover.root.position.set(-62.52,cartY-.92,.025);mover.root.rotation.z=Math.PI/2;
  pose(mover,{phase:(cartY+3.78)*2*Math.PI/1.36,stride:pulse(30.2,31,38,38.7,t),
   targets:{'-1':localTarget(mover,V(.35,-.24,.89)),1:localTarget(mover,V(.35,.24,.89))}});
  pose(passOfficer,{nod:.13*leftPass,targets:{'-1':localTarget(passOfficer,V(.30,-.10,1.26),leftPass)}});
  const shutter=s(75.62,75.77,t)-s(75.82,76.11,t),lower=s(76.4,78.1,t),beckon=s(77.9,79.9,t);
  const receive=blend(meet.clone().add(V(0,.135,.006)),V(-29.89,1.08,1.076),s(96.45,98.0,t));
  const zTarget=blend(world(zoey,.24,.066,1.51),receive,beckon);
  const zh=pose(zoey,{turn:-.12*pulse(72.4,74,77,78.5,t)+.22*s(97.7,99.9,t),
   nod:.11*pulse(77,79,93,95,t)+.05*s(98,99,t),
   targets:{1:{p:zTarget,weight:1},'-1':localTarget(zoey,blend(V(.171,-.060,1.53-.018*shutter),V(.154,-.10,1.04),lower))}});
  receivingHand.wrist.position.copy(zh[1]);receivingHand.wrist.rotation.set(1.25+1.62*beckon,.40-.49*beckon,zoey.root.rotation.z,'ZYX');
  receivingHand.animate(0,0,.45-.36*beckon+.33*s(95.1,96.1,t));
  photo.position.copy(zh[-1]).add(V(.036,-.042,.018));photo.rotation.set(0,.18*lower,zoey.root.rotation.z);
  strap.forEach((o,i)=>{const side=i*2-1;const a=world(zoey,.015,side*.087,1.465),b=photo.position.clone().add(V(.058*side,0,.04));
   o.position.copy(a).lerp(b,.5);const d=b.sub(a);o.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());o.scale.set(.005,d.length(),.005)});
  const owned=s(95.07,95.88,t);phone.visible=t>=91.42;
  phone.position.copy(blend(hands[-1].clone().add(V(.012,.084,.015)),zh[1].clone().add(V(0,-.052,.022)),owned));
  phone.rotation.set(.22-.34*owned,-.72,.13);
  const part=s(113.68,116.35,t);
  leaves.forEach((o,i)=>o.position.y=(i===0?-1:1)*(.858+1.02*part));seam.position.y=.045+1.02*part;
  pose(stagehand,{targets:{'1':localTarget(stagehand,V(.32,.26,1.50),pulse(112,113.9,116.6,118,t))}});
  heroChair.position.x=2.79+.34*(1-s(131.22,132.45,t));
  const darkness=s(99,102.6,t)*(1-s(114.8,117.8,t)),stage=s(115.0,118.6,t);
  hemi.intensity=1.18-.86*darkness-.16*stage;key.intensity=1.33-1.16*darkness+.44*stage;
  rim.intensity=.72-.30*darkness+.13*stage;renderer.toneMappingExposure=.99-.20*darkness+.06*stage;
  const eye=positionAt(cam,t),look=positionAt(aim,t);
  eye.x+=x;eye.y+=y;look.x+=x;look.y+=y;
  // The moving curtain leaves a central aisle; keep the operator on its centreline until clear.
  eye.y=T.MathUtils.lerp(eye.y,-.16,pulse(116.3,118.8,120.8,122.6,t));
  camera.near=.025+.155*(1-s(5.5,6.7,t));camera.fov=track(lens,t)[0];camera.updateProjectionMatrix();
  camera.position.copy(eye);camera.lookAt(look);
  renderer.render(scene,camera);
 }
 return {frames,render};
}
