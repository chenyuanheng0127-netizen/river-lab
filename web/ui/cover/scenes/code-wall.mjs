// 屏幕墙. The chair faces the rack on -Z. Dimensions below are in metres.
export const meta = { id: 'code-wall', name: '屏幕墙', duration: 22 };

const TAU = Math.PI * 2;
const gauss = (x, w) => Math.exp(-(x * x) / (w * w));

export async function create({ THREE, kit, renderer, LOOK, hand: H, loadHand, yieldFrame }) {
  const { clamp, smooth, lerp, drift, rng } = kit;
  const rand = rng(3119);
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070e14');
  const env = kit.makeEnvironment(renderer, [
    { color: '#a6cbd4', intensity: 8, position: [-.6, 1.5, -2.1], size: [1.15, .32] },
    { color: '#789cbb', intensity: 4, position: [1.4, .8, -2], size: [.6, 1.1] },
    { color: '#ffbe82', intensity: 6, position: [.9, 1.55, -1.4], size: [.52, .37] },
    { color: '#9ab6cd', intensity: 2.3, position: [-1.8, 1.3, .4], size: [.22, 1.2] },
  ], { ambient: '#18202a' });
  scene.environment = env;
  scene.environmentIntensity = .56;
  const camera = new THREE.PerspectiveCamera(39, 1.6, .03, 16);
  const look = { ...LOOK, aperture: .009, maxBlur: .015, exposure: 1.12, contrast: .29, split: .42, bloom: .22, halation: .24, vignette: .49, grain: .044 };
  const group = (parent = scene) => { const g = new THREE.Group(); parent.add(g); return g; };
  function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); parent.add(m); return m;
  }
  const surface = (color, roughness = .65, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
  function tube(parent, pts, radius, mat, steps = 18, sides = 7) {
    return mesh(parent, new THREE.TubeGeometry(curve(pts), steps, radius, sides, false), mat);
  }
  // (u,v) are longitudinal distance and angle. Preserve the UV seam but average its normals.
  function grid(rows, cols, point, { flip = false, closed = false } = {}) {
    const pos = [], uv = [], ix = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const u = i / rows, v = j / cols;
      pos.push(...point(u, v)); uv.push(v, u);
      if (i === rows || j === cols) continue;
      const a = i * (cols + 1) + j, b = a + cols + 1;
      ix.push(...(flip ? [a,a+1,b,a+1,b+1,b] : [a,b,a+1,a+1,b,b+1]));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(ix); g.computeVertexNormals();
    if (closed) {
      const n = g.attributes.normal;
      for (let i = 0; i <= rows; i++) {
        const a = i * (cols + 1), b = a + cols;
        const norm = V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,b)).normalize();
        n.setXYZ(a,...norm.toArray()); n.setXYZ(b,...norm.toArray());
      }
    }
    return g;
  }
  function profile(knots, t) {
    const i = knots.findIndex(k => k[0] >= t);
    if (i <= 0) return knots[i < 0 ? knots.length - 1 : 0][1];
    const a = knots[i - 1], b = knots[i];
    return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
  }
  // A low chamfer on moulded enclosures. Thicker back shells are separate from the glass.
  function slabGeo(w, h, d, r) {
    r = Math.min(r, w / 3, h / 3, d * .45);
    const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
    s.moveTo(-x,-y); s.lineTo(x,-y); s.lineTo(x,y); s.lineTo(-x,y); s.closePath();
    const g = new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:1});
    g.translate(0,0,-d/2+r); return g;
  }
  const slab = (p,w,h,d,r,mat,x,y,z) => mesh(p,slabGeo(w,h,d,r),mat,x,y,z);
  const batches = [];
  function batch(p, geo, mat, transforms) {
    const m = new THREE.InstancedMesh(geo,mat,transforms.length);
    const obj = new THREE.Object3D();
    transforms.forEach(([x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1],i) => {
      obj.position.set(x,y,z); obj.rotation.set(rx,ry,rz); obj.scale.set(sx,sy,sz);
      obj.updateMatrix(); m.setMatrixAt(i,obj.matrix);
    });
    p.add(m); batches.push(m); return m;
  }

  const wool = kit.clothMaterial(renderer,{color:'#343c45',repeat:17,sheen:.30});
  wool.normalScale.set(.27,.27);
  wool.map = kit.bake(renderer,{size:1024,srgb:true,body:`vec4 bake(vec2 uv) {
    vec2 p=uv*vec2(260.,690.); float ridge=sin((p.x+floor(p.y)*.48)*3.14159);
    float fleck=vnoise(uv*vec2(750.,960.),960.);
    float slub=fbm(uv*vec2(1.,3.),24.);
    float faintStripe=pow(max(0.,cos(uv.x*6.28318*43.)),12.);
    return vec4(vec3(.67+.13*ridge+.28*fleck+.16*slub+.20*faintStripe),1.);
  }`});
  const seamYarn = surface('#253039',.98);
  const lower = group(), raised = group();
  // Sweep the cloth through the bend in one piece. The frame follows its horizontal bearing;
  // the underside compresses while a few long bias folds fan out from the kneecap.
  function trouser(parent, points, widths, heights, detail) {
    const path = curve(points);
    const ring = (u,a) => {
      const c = path.getPoint(u), t = path.getTangent(u), across = V().crossVectors(t,V(0,1,0)).normalize();
      const top = V().crossVectors(across,t).normalize();
      const h = profile(heights,u), w = profile(widths,u);
      const ca = Math.cos(a), sa = Math.sin(a);
      const front = Math.max(0,sa), back = Math.max(0,-sa);
      const knee = detail ? .51 : .52;
      const angle = Math.atan2(ca,sa);
      let f = .0033*Math.cos(3*a+u*7)+.002*Math.sin(5*a-u*12);
      f += .008*gauss(u-knee,.165)*Math.sin(79*u+4*ca+2*Math.sin(2*a))*back;
      for (const [at,skew,amp] of [[.33,.066,.006],[.42,-.077,.0075],[.60,.042,.005],[.71,-.098,.004]]) {
        const d = u-at-skew*Math.sin(a+.35);
        f += amp*(gauss(d,.023)-.8*gauss(d+.024,.021))*(.28+.72*Math.abs(ca));
      }
      f += .008*gauss(u-.94,.08)*Math.sin(74*u+2.8*sa+.7*ca);
      f += .0065*gauss(angle-.13*Math.sin(u*10),.145)*front*(.5+.5*Math.sin(u*Math.PI));
      c.addScaledVector(across,(w+f)*ca).addScaledVector(top,(h+f)*sa);
      c.addScaledVector(t,.006*gauss(1-u,.03)*Math.cos(2*a-.6));
      return c.toArray();
    };
    const cloth = mesh(parent,grid(detail?148:84,detail?52:36,(u,v)=>ring(u,TAU*v),{closed:true}),wool);
    cloth.castShadow=cloth.receiveShadow=true;
    const hem = Array.from({length:49},(_,j)=>ring(.993,TAU*j/48));
    tube(parent,hem,.0014,seamYarn,60);
    const inseam=Array.from({length:37},(_,j)=>ring(j/36,3.43+.1*Math.sin(j/36*4)));
    tube(parent,inseam,.00075,seamYarn,64);
  }
  trouser(lower,[[.01,.39,.34],[.062,.47,-.04],[.144,.617,-.356],[.144,.39,-.53],[.11,.16,-.61]],
    [[0,.12],[.25,.099],[.5,.080],[.76,.068],[1,.055]],[[0,.11],[.27,.098],[.47,.084],[.55,.079],[.78,.058],[1,.048]],false);
  trouser(raised,[[.15,.43,.32],[.235,.53,.105],[.299,.705,-.115],[.28,.75,-.19],[.222,.738,-.278],[.149,.71,-.39],[.08,.695,-.49]],
    [[0,.121],[.30,.099],[.48,.077],[.56,.069],[.68,.075],[.79,.068],[1,.052]],
    [[0,.114],[.30,.085],[.46,.073],[.52,.064],[.67,.069],[.83,.056],[1,.048]],true);

  const shoe = group(raised);
  shoe.rotation.set(.65,.69,.25,'YXZ');
  const ankleCentre=V(.010,.671,-.564);
  shoe.position.copy(ankleCentre).sub(V(0,.077,-.003).applyQuaternion(shoe.quaternion));
  const leather = kit.leatherMaterial(renderer,{color:'#392620',repeat:[4.2,2.6],gloss:.88});
  leather.normalScale.set(.29,.29); leather.roughness=.41; leather.clearcoatRoughness=.29;
  const toeLeather=leather.clone(); toeLeather.roughness=.39; toeLeather.clearcoat=.26;
  const polish=kit.bake(renderer,{size:256,body:`vec4 bake(vec2 uv){
    float n=fbm(uv*vec2(.7,1.9),4.);return vec4(vec3(.60+.40*n),1.);
  }`});
  toeLeather.roughnessMap=polish;
  leather.envMapIntensity=.73; toeLeather.envMapIntensity=.77;
  const edgeLeather=kit.leatherMaterial(renderer,{color:'#241f1c',repeat:[5,1],gloss:.45});
  const weltMat=surface('#49392b',.57), rubber=surface('#171a1b',.85), laceMat=surface('#55473b',.83);
  const stitch=surface('#5f5146',.92), hardware=kit.metalMaterial(renderer,{color:'#827869',roughness:.43});
  // A 298 mm asymmetric last. z = .062 at heel, -.236 at toe, ankle near z = 0.
  const W=[[0,.004],[.025,.022],[.071,.035],[.16,.039],[.34,.035],[.46,.038],[.60,.048],[.70,.052],[.79,.049],[.88,.042],[.94,.033],[.981,.020],[1,.002]];
  const Ht=[[0,.065],[.06,.072],[.18,.076],[.32,.09],[.41,.095],[.48,.077],[.55,.055],[.68,.04],[.8,.034],[.90,.031],[.97,.022],[1,.009]];
  const opening=[[0,0],[.04,0],[.095,.016],[.16,.026],[.23,.03],[.30,.028],[.38,.021],[.48,.014],[.55,.009],[.61,0],[1,0]];
  const halfW=t=>profile(W,t), zAt=t=>.062-.298*t, center=t=>-.009*Math.sin(Math.PI*t)*t;
  const bed=t=>.014+.010*gauss(t-.18,.25)+.014*Math.pow(t,7);
  function upper(t,a) {
    const curl=.0026*(Math.cos((t-.62)*93+.95*Math.sin(2*a))+.36*Math.cos(t*185+a))*gauss(t-.635,.077);
    return [center(t)+halfW(t)*Math.cos(a),bed(t)+(profile(Ht,t)+curl*.68)*Math.pow(Math.max(0,Math.sin(a)),.72),zAt(t)];
  }
  const cut=t=>Math.acos(clamp(profile(opening,t)/halfW(t),0,1));
  for (const side of [-1,1]) {
    const angle=(t,v)=>side===1?v*cut(t):Math.PI-v*cut(t);
    const quarter=mesh(shoe,grid(76,24,(t,v)=>upper(t,angle(t,v)),{flip:side===-1}),leather);
    quarter.castShadow=quarter.receiveShadow=true;
    tube(shoe,Array.from({length:34},(_,i)=>{const t=.025+.56*i/33;return upper(t,angle(t,1));}),.0019,edgeLeather,44);
    tube(shoe,Array.from({length:21},(_,i)=>{const s=i/20,t=.55-.35*s;return upper(t,angle(t,.87-.64*Math.sin(s*1.75)));}),.0011,stitch,26);
  }
  mesh(shoe,grid(32,22,(u,v)=>{const t=.299+.315*u,p=upper(t,.5*Math.PI+(v-.5)*1.62);p[1]-=.003;return p;}),edgeLeather);
  mesh(shoe,grid(28,30,(u,v)=>{const t=.765+.235*u,p=upper(t,v*Math.PI);p[1]+=.00085;p[0]+=.00055*Math.cos(v*Math.PI);return p;}),toeLeather);
  tube(shoe,Array.from({length:25},(_,i)=>upper(.765,i/24*Math.PI)),.00105,edgeLeather,32);
  const perforations=[], along=V(), aPoint=V(), bPoint=V(), upAxis=V(0,1,0), rotation=new THREE.Euler();
  // Saddle stitches follow the curved cap, leaving a gap between successive bites.
  for(let i=1;i<43;i++){
    const a=Math.PI*i/44;
    aPoint.fromArray(upper(.777,a-.018));bPoint.fromArray(upper(.777,a+.018));
    along.subVectors(bPoint,aPoint);const length=along.length();
    rotation.setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(upAxis,along.normalize()));
    aPoint.lerp(bPoint,.5);aPoint.y+=.0012;aPoint.x+=.0006*Math.cos(a);
    perforations.push([...aPoint.toArray(),rotation.x,rotation.y,rotation.z,1,length,1]);
  }
  batch(shoe,new THREE.CylinderGeometry(.00045,.00045,1,6),stitch,perforations);
  const eyelets=[];
  for(let j=0;j<5;j++){
    const t=.332+.051*j;
    const row=[-1,1].map(sign=>{
      const a=sign>0?cut(t)-.10:Math.PI-cut(t)+.10;
      const p=upper(t,a); p[1]+=.001;
      eyelets.push([...p,-Math.PI/2,0,-sign*.31]); return p;
    });
    const [a,b]=row, mid=V(...a).lerp(V(...b),.52); mid.y=upper(t,Math.PI/2)[1]+.001;
    const l=upper(t,Math.PI*.67),r=upper(t,Math.PI*.33);
    l[1]+=.0012;r[1]+=.0012;
    tube(shoe,[a,l,mid.toArray(),r,b],.0016,laceMat,20,8);
  }
  batch(shoe,new THREE.TorusGeometry(.00235,.00065,6,12),hardware,eyelets);
  for (const s of [-1,1]) tube(shoe,[[s*.014,.103,-.043],[s*.031,.109,-.022],[s*.042,.092,-.030],[s*.03,.088,-.047],[s*.014,.103,-.043],[s*.039,.073,-.065]],.0014,laceMat,30);
  // Welt, leather midsole, rubber bottom and heel lift follow the same outline.
  function soleBand(parent,start,end,bottom,top,margin,mat) {
    mesh(parent,grid(56,10,(u,v)=>{
      const t=lerp(start,end,u),a=v*TAU,side=Math.cos(a),up=Math.sin(a);
      return [center(t)+(halfW(t)+margin)*Math.sign(side)*Math.pow(Math.abs(side),.20),
        bed(t)+lerp(bottom,top,.5+.5*Math.sign(up)*Math.pow(Math.abs(up),.22)),zAt(t)];
    },{closed:true}),mat);
  }
  soleBand(shoe,0,1,-.007,.001,.0037,weltMat);
  soleBand(shoe,0,1,-.011,-.005,.0032,edgeLeather);
  soleBand(shoe,0,1,-.014,-.01,.0031,rubber);
  soleBand(shoe,.006,.275,-.025,-.011,.002,rubber);
  const sock=kit.clothMaterial(renderer,{color:'#4e5153',repeat:3,sheen:.22});
  const intoShoe=(y)=>V(0,y,-.003).applyQuaternion(shoe.quaternion).add(shoe.position).toArray();
  const anklePath=curve([[.096,.699,-.465],[.061,.696,-.501],[.042,.690,-.536],intoShoe(.083),intoShoe(.046)]);
  mesh(raised,grid(34,56,(u,v)=>{
    const t=anklePath.getTangent(u),a=TAU*v,p=anklePath.getPoint(u);
    const h=V().crossVectors(t,V(0,1,0)).normalize(),up=V().crossVectors(h,t);
    const rib=.00060*Math.cos(a*34)+.0007*Math.sin(u*14+3*Math.sin(a));
    return p.addScaledVector(h,(.0325+rib)*Math.cos(a)).addScaledVector(up,(.035+rib)*Math.sin(a)).toArray();
  },{closed:true}),sock);
  kit.mergeStatic(shoe);
  await yieldFrame?.();

  const jacket=kit.clothMaterial(renderer,{color:'#18232a',repeat:3.3,sheen:.31});
  const shirt=kit.clothMaterial(renderer,{color:'#807f76',repeat:4,sheen:.18});
  const hand=new H.Hand(await loadHand(),{material:H.skinMaterial(renderer,{tone:'#c19c87',roughness:.59})});
  const sleeve=H.makeSleeve({jacket,shirt,length:.63,cuff:.012});
  hand.root.add(sleeve); scene.add(hand.root);
  hand.cup=.26;
  hand.set('index',{a:.16,b:.35,c:.23,s:-.03});
  hand.set('middle',{a:.35,b:.65,c:.43,s:.04});
  hand.set('ring',{a:.41,b:.74,c:.48,s:-.04});
  hand.set('pinky',{a:.47,b:.82,c:.55,s:-.09});
  hand.set('thumb',{a:.23,b:.60,c:.4,s:-.28});
  hand.apply(); hand.root.updateMatrixWorld(true);
  const cig=group(hand.root), axis=V(-.83,.45,-.325).normalize();
  // Solve once in the wrist frame. Wrist, cylinder and pad targets share one rigid transform
  // during the drag, so the world-space contact is invariant, even on a discontinuous seek.
  const pads=[9,14].map(b=>V(0,-.0064,-.004).applyMatrix4(hand.bones[b].matrixWorld));
  const centre=pads[0].clone().lerp(pads[1],.5);
  const diff=pads[0].clone().sub(pads[1]);
  const normal=diff.clone().addScaledVector(axis,-diff.dot(axis)).normalize();
  const radius=.00385;
  const targets=pads.map((p,i)=>centre.clone().addScaledVector(axis,p.clone().sub(centre).dot(axis)).addScaledVector(normal,i?-radius:radius));
  for(let i=0;i<4;i++) {
    hand.reach('index',targets[0],{pad:1,iterations:12});
    hand.reach('middle',targets[1],{pad:1,iterations:12});
  }
  hand.apply(); hand.root.updateMatrixWorld(true);
  cig.position.copy(centre); cig.quaternion.setFromUnitVectors(V(0,1,0),axis);
  const paper=surface('#ddd4c1',.91), filter=surface('#ba814d',.84);
  paper.map=kit.bake(renderer,{size:256,srgb:true,body:`vec4 bake(vec2 uv){return vec4(vec3(.94+vnoise(uv*132.,132.)*.06-.045*pow(max(0.,cos(uv.y*6.283*36.)),8.)),1.);}`});
  paper.emissive.set('#697676'); paper.emissiveIntensity=.30;
  filter.map=kit.bake(renderer,{size:128,srgb:true,body:`vec4 bake(vec2 uv){float n=fbm(uv,36.);return vec4(vec3(.68+.6*n+.17*step(.78,n)),1.);}`});
  function rolled(lo,hi,r,mat) {
    return mesh(cig,kit.lathe([[0,lo],[r*.96,lo],[r,lo+.0003],[r,hi-.0003],[r*.96,hi],[0,hi]],28),mat);
  }
  rolled(-.027,-.008,radius,filter); rolled(-.008,.043,radius,paper);
  const ashMat=surface('#aba79e',1);
  ashMat.map=kit.bake(renderer,{size:256,srgb:true,body:`vec4 bake(vec2 uv){
    float v=fbm(uv*vec2(1.,.6),17.); float split=pow(.5+.5*sin(uv.y*49.+v*15.),8.);
    return vec4(vec3(.32+.76*v-.38*split),1.);
  }`});
  const coal=new THREE.MeshBasicMaterial({color:new THREE.Color(5.7,1.01,.13)});
  const hot=mesh(cig,grid(7,32,(u,v)=>{
    const a=v*TAU,r=radius*(.98-.035*Math.sin(a*5.)+.021*Math.sin(a*9.+u));
    return [r*Math.sin(a),.042+u*.0033+.00062*Math.sin(a*4.+.72*Math.cos(a*3.)),r*Math.cos(a)];
  },{closed:true,flip:true}),coal);
  coal.map=kit.bake(renderer,{size:128,srgb:true,body:`vec4 bake(vec2 uv){
    float v=fbm(uv*vec2(1.,.18),23.);
    return vec4(vec3(.28+.72*smoothstep(.29,.69,v)),1.);
  }`});
  mesh(cig,grid(22,30,(u,v)=>{
    const a=TAU*v,r=radius*(.93+.08*Math.sin(a*3+u*7)-.26*u**3);
    return [Math.sin(a)*r,.044+u*(.009+.0016*Math.cos(a*3.)),Math.cos(a)*r];
  },{closed:true,flip:true}),ashMat);
  rolled(.0514,.0521,.0029,ashMat);
  const smoke=kit.smokePlume({height:.30,width:.062,color:'#b5d4de',strength:.17,seed:4.9});
  // An initially laminar thread splits into filaments as the rising column entrains air.
  smoke.material.fragmentShader=`
    varying vec2 vUv; varying float vRise;
    uniform float uTime,uStrength,uSeed; uniform vec3 uColor;
    ${kit.NOISE_GLSL}
    void main(){
      float y=vRise, t=uTime*.20+uSeed;
      float turb=smoothstep(.13,.70,y);
      float curl=fbm(vec2(y*1.6-t*.52,1.37),3.)-.50;
      float centre=.5+(.09+.42*turb)*sin(y*16.-t*1.9+7.*curl);
      float phase=y*24.-t*3.4+10.*curl;
      float width=.041+.13*turb;
      float x=(vUv.x-centre)/width;
      float fil=exp(-x*x)*(.91-.51*turb);
      float edge=(vUv.x-centre-.20*turb*sin(phase))/width;
      fil+=exp(-edge*edge*2.4)*turb*(.40+.37*cos(phase));
      float uneven=fbm(vec2(vUv.x+.2*sin(phase),y*2.8-t*.7),7.);
      fil*=1.-turb*.58*smoothstep(.39,.60,uneven);
      float fade=smoothstep(0.,.024,y)*(1.-smoothstep(.49,1.,y));
      gl_FragColor=vec4(uColor*uStrength*fil*fade*(.42+1.27*uneven),1.);
    }`;
  scene.add(smoke);
  const emberLight=new THREE.PointLight('#ff964d',.0014,.16,2); cig.add(emberLight); emberLight.position.y=.044;

  // Built in staggered bays, with the left return swung away from the light.
  const steel=kit.metalMaterial(renderer,{color:'#565e62',roughness:.42});
  const charcoal=surface('#252c2e',.52), inset=surface('#111b20',.37), cable=surface('#272a2a',.66);
  const wood=kit.woodMaterial(renderer,{color:'#332e2a',repeat:[2,1],gloss:.47});
  const furnishingsStart=scene.children.length;
  const wallMat=surface('#283138',.94);
  wallMat.map=kit.bake(renderer,{size:512,srgb:true,body:`vec4 bake(vec2 uv){float v=fbm(uv,7.)*.65+fbm(uv,150.)*.35;return vec4(vec3(.51+v*.59),1.);}`});
  slab(scene,11,4.5,.09,.012,wallMat,0,1.25,-2.43);
  const floor=mesh(scene,new THREE.PlaneGeometry(15,15),surface('#1b2020',.9),0,-.01,-1);
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
  slab(scene,.10,4.5,7,.008,wallMat,-3.0,1.25,-.3);
  const risers=[];
  for(const x of [-2.31,-2.27,-2.23])risers.push([x,1.57,-2.36]);
  batch(scene,new THREE.CylinderGeometry(.009,.009,3.5,10),steel,risers);
  const desk=slab(scene,3.45,.042,.75,.007,wood,.41,.599,-1.64); desk.receiveShadow=true;
  const supports=[];
  for(const x of [-1.10,.04,.94,1.94])for(const z of [-1.92,-1.38])supports.push([x,.30,z]);
  batch(scene,slabGeo(.033,.55,.043,.0025),steel,supports);
  const apron=slab(scene,3.34,.039,.024,.003,wood,.42,.568,-1.302);
  apron.receiveShadow=true;
  const chairLeather=kit.leatherMaterial(renderer,{color:'#251d1a',repeat:[5,3],gloss:.60});
  chairLeather.normalScale.set(.31,.31); chairLeather.roughness=.61;chairLeather.sheen=.13;chairLeather.envMapIntensity=.42;
  const chairArms=[];
  for(const side of [-1,1]){
    const p=group();chairArms.push(p);p.position.set(side*.396,.517,.17);
    const shape=(u,v)=>{
      const a=TAU*v,round=.75+.25*Math.sin(clamp(u/.11)*Math.PI*.5);
      return [Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)),.75)*.067*round,
        Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.72)*(.15+.015*u)*round+.029*u-.012*Math.sin(u*Math.PI),
        -.42+.71*u];
    };
    mesh(p,grid(60,46,shape,{flip:true,closed:true}),chairLeather);
    tube(p,Array.from({length:25},(_,i)=>shape(i/24,side===1?.35:.15)),.003,edgeLeather,45);
  }
  const screenClock={value:0},screenGain={value:1}, reflectingPanels=[];
  // On the worn desk varnish the bottom row resolves into soft bands. Trace just those
  // glass rectangles from the tabletop; the camera drift changes their foreshortening.
  const prevWoodCompile=wood.onBeforeCompile;
  wood.onBeforeCompile=shader=>{
    prevWoodCompile?.call(wood,shader);
    shader.uniforms.panelInverse={value:reflectingPanels};
    shader.uniforms.panelGain=screenGain;
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 deskPoint;')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\ndeskPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 deskPoint; uniform mat4 panelInverse[4]; uniform float panelGain;`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        vec3 sight=reflect(normalize(deskPoint-cameraPosition),vec3(0.,1.,0.));
        vec3 reflection=vec3(0.);
        for(int i=0;i<4;i++){
          vec3 start=(panelInverse[i]*vec4(deskPoint,1.)).xyz;
          vec3 ray=(panelInverse[i]*vec4(sight,0.)).xyz;
          float len=-start.z/min(-.0001,ray.z);
          vec2 q=start.xy+ray.xy*len;
          float mask=(1.-smoothstep(.33,.7,abs(q.x)))*(1.-smoothstep(.34,.72,abs(q.y)))*step(0.,len);
          vec3 radiance=i==2?vec3(.38,.15,.038):vec3(.066,.17,.19);
          reflection+=mask*radiance*(.7+.3*cos(q.y*48.+cos(q.x*8.)));
        }
        totalEmissiveRadiance+=reflection*panelGain*.62*smoothstep(.61,.62,deskPoint.y);
      `);
  };
  wood.customProgramCacheKey=()=>'code-wall-wood';
  // A mipmapped, seeded monospace character ROM. Stroke joins survive minification during
  // the pull. The family resembles terminal type but no panel ever spells out prose.
  const glyphs=kit.canvasTexture(256,256,(g,w,h)=>{
    g.fillStyle='black';g.fillRect(0,0,w,h);
    g.font='11px Menlo, monospace';g.textBaseline='middle';g.textAlign='center';g.fillStyle='white';
    const alphabet='{}[]()_=>/.;|%:~0123456789abcdefklmnprstuvwxyz';
    for(let k=0;k<256;k++) g.fillText(alphabet[Math.floor(rand()*alphabet.length)],(k%16)*16+8,Math.floor(k/16)*16+8);
  },{srgb:false});
  const frag=`
    uniform sampler2D fontMap;
    uniform float time, gain;
    varying vec2 vUv; varying vec3 vView; varying vec3 vNormal; varying vec3 vMonitor; varying vec2 vDims;
    float h(float x){return fract(sin(mod(x,1871.)*12.345+vMonitor.x*9.23)*13457.113);}
    float glyph(vec2 cell, vec2 p){
      float v=floor(h(cell.x+cell.y*73.)*256.);
      vec2 tile=vec2(mod(v,16.),15.-floor(v/16.));
      return texture2D(fontMap,(tile+vec2(.22+p.x*.56,p.y*.92+.04))/16.,-.65).r;
    }
    vec3 code(vec2 p,vec2 count,float mode){
      float crawl=floor(time*(.9+fract(vMonitor.x*.27)*2.3))*1.;
      vec2 xy=p*count-vec2(0.,crawl);
      vec2 cell=floor(xy); float row=cell.y;
      float section=floor(row/5.); float start=2.+floor(h(section)*4.)*2.;
      float end=start+count.x*(.10+.56*h(row+17.));
      vec3 phosphor=mix(vec3(.22,.58,.63),vec3(.81,.67,.48),smoothstep(.37,.93,h(floor(cell.x/7.)+section*11.)));
      if(mode==1.) {start=1.;end=count.x*(.68+.29*h(row));phosphor=mix(vec3(.12,.45,.44),vec3(.64,.79,.68),step(.16,fract(cell.x/11.)));}
      if(mode==2.) {start=2.;end=count.x*.96;phosphor=mix(vec3(.34,.59,.76),vec3(.66,.75,.77),h(floor(cell.x/3.))); }
      float word=step(.12,h(floor(cell.x/(2.+floor(h(row)*4.)))+row*11.));
      float ink=glyph(cell,fract(xy))*step(start,cell.x)*step(cell.x,end)*word;
      if(mode==2.) ink*=step(.6,mod(cell.x,3.));
      float nums=glyph(cell,fract(xy))*step(cell.x,1.)*.24;
      return phosphor*(ink+nums)*(.27+.73*step(.16,h(row+53.)));
    }
    void main(){
      float seed=vMonitor.x, kind=vMonitor.y, power=vMonitor.z;
      vec2 dims=vDims, uv=vUv, p=(uv-.035)/.93;
      float m=step(0.,min(p.x,p.y))*step(max(p.x,p.y),1.);
      vec3 base=mix(vec3(.008,.015,.021),vec3(.035,.081,.09),fract(seed*.38)), ink=vec3(0.);
      float cols=clamp(dims.x*106.,32.,99.), rows=clamp(dims.y*72.,18.,58.);
      if(kind==3.) {
        vec2 q=(p-vec2(.025,.125))/vec2(.69,.77);
        if(min(q.x,q.y)>0. && max(q.x,q.y)<1.){
          vec2 c=floor(q*13.); float prob=clamp(.87-c.x*.047-(12.-c.y)*.034+(.5-h(c.x+c.y*13.))*.31,0.,1.);
          float refine=step(h(c.x+c.y*13.),fract(time/13.))*.14;
          vec2 f=fract(q*13.); float mask=smoothstep(.02,.10,min(f.x,f.y));
          ink=mix(vec3(.053,.033,.024),vec3(.90,.33,.075),pow(prob+refine,2.1))*mask;
          ink+=vec3(.7,.35,.18)*step(abs(c.x-(12.-c.y)),.1)*.4;
        }else if(p.x>.75) ink=code(vec2((p.x-.75)*4.,p.y),vec2(12.,rows),1.)*vec3(.82,.51,.30);
        base=vec3(.034,.023,.019);
      }else if(kind==4.) {
        float cursor=fract(.21+time*.038);
        float f=.28+p.x*.28+.09*sin(p.x*11.)+.048*sin(p.x*31.)+.035*h(floor(p.x*97.));
        float stroke=1.-smoothstep(.002,.013,abs(p.y-f));
        vec2 gr=fract(p*vec2(12.,8.));
        ink=vec3(.045,.090,.096)*step(min(gr.x,gr.y),.033);
        ink+=vec3(.23,.73,.65)*(stroke+.13*step(p.y,f))*step(p.x,cursor);
        if(p.y>.84)ink+=code(p,vec2(cols,rows),1.);
        if(p.y<.13)ink+=vec3(.17,.33,.37)*step(p.y,h(floor(p.x*81.))*.115)*step(.15,fract(p.x*81.));
      }else if(kind==5.) {
        vec2 q=p*vec2(27.,14.),c=floor(q);float n=h(c.y+floor(time*.38));
        ink=vec3(.19,.49,.55)*step(c.x/27.,n)*step(.21,fract(q.y))*step(.09,fract(q.x))*(.27+.63*h(c.x+c.y));
      }else if(kind==6. && mod(time+1.9,9.)<2.7) {
        ink=vec3(.8,.83,.71)*step(p.x,.035)*step(.92,p.y)*step(p.y,.941)*step(.44,fract(time*1.5));
      }else{
        ink=code(p,vec2(cols,rows),kind);
        if(kind==0. && p.x>.77){
          ink=vec3(.016,.037,.052)+code(vec2((p.x-.78)*4.5,p.y),vec2(18.,rows*1.24),2.)*.49;
        }
        if(kind==1. && p.y<.23){
          float k=floor(p.x*63.);
          ink=vec3(.10,.22,.22)*step(p.y,.02+.16*h(k+floor(time*.58)))*step(.13,fract(p.x*63.));
        }
        if(kind==7.)ink*=vec3(1.7,.67,.24);
      }
      float line=1.-smoothstep(.002,.007,abs(p.y-.965));
      ink+=vec3(.14,.26,.27)*line;
      float incidence=clamp(dot(normalize(vView),normalize(vNormal)),0.,1.);
      float face=.63+.37*incidence;
      vec3 reflected=reflect(-normalize(vView),normalize(vNormal));
      float glass=(.008+.026*pow(1.-incidence,2.))*exp(-pow((uv.x+.29*uv.y+reflected.x*.56-.8)*4.,2.));
      vec3 outCol=(base+ink*m*1.5+glass*vec3(.62,.83,1.))*face*power*gain;
      gl_FragColor=vec4(outCol,1.);
    }`;
  const panels=[
    [-1.58,1.04,.51,.39,2,.018],[-1.52,1.52,.55,.34,6,.028],
    [-.91,.99,.56,.32,1,.052],[-.94,1.40,.57,.36,0,.085],[-.94,1.81,.60,.34,5,.05],
    [-.42,1.16,.29,.61,2,.22],[-.36,1.70,.5,.32,1,.37],
    [.135,.931,.72,.29,0,.85],[.126,1.299,.71,.35,1,.87],[.17,1.713,.72,.36,4,1.35],
    [.778,.968,.49,.37,3,1.38],[.775,1.39,.48,.34,2,1.03],[.793,1.792,.49,.37,0,.65],
    [1.25,1.13,.325,.68,6,.85],[1.31,1.694,.38,.36,5,.81],
    [1.819,.933,.70,.32,4,1.30],[1.824,1.322,.71,.35,7,1.03],[1.872,1.746,.77,.405,1,1.10],
    [2.55,1.115,.57,.57,5,.86],[2.63,1.64,.60,.39,0,.81],
  ];
  const monitorStart=scene.children.length;
  const leds=[],arms=[],spines=[],bricks=[],glassAnchors=[],glassSources=[],ports=[],straps=[];
  for(let i=0;i<panels.length;i++){
    const [x,y,w,h,k,power]=panels[i],g=group();
    g.position.set(x,y,-2.03+.085*x*x+.035*x+.018*Math.sin(2*i));
    g.rotation.set(-.034+.045*Math.sin(i*2.1),-.18*x-.035+.035*Math.cos(i),.012*Math.sin(i*4.3),'YXZ');
    const old=i===0||i===10||i===16,lip=old?.019:.010;
    slab(g,w+lip*2,h+lip*2,old?.069:.039,.005,charcoal,0,-lip*.25,old?-.015:0);
    if(old){
      slab(g,w+.016,.016,.013,.003,steel,0,-h*.5-.008,.017);
      const controls=[];for(let j=0;j<5;j++)controls.push([w*.21+.012*j,-h*.5-.008,.025]);
      batch(g,slabGeo(.006,.002,.002,.0005),inset,controls);
    }
    slab(g,w+.006,h+.006,.012, .0025,inset,0,0,.021);
    // Anchor node carries the exact transform + (w, h) scale for our single instanced screen mesh.
    const anchor=new THREE.Object3D();
    anchor.position.set(0,0,.029); anchor.scale.set(w,h,1); g.add(anchor);
    glassAnchors.push({anchor,seed:i+1,kind:k,power,w,h});
    if([2,7,10,13].includes(i))glassSources.push(anchor);
    g.updateMatrixWorld(true);
    const base=g.localToWorld(V(w*.35,-h/2-.003,.026)); leds.push({position:base.toArray(),color:'#94cac7',power:power*.57,size:.0019});
    arms.push([x-.075,y,-2.20,0,0,.24,1,1,1]);bricks.push([x-.09,y-h*.34,-2.16]);
    const start=g.localToWorld(V(-w*.30,-h*.48,-.018)),end=g.localToWorld(V(w*.29,-h*.48,-.016));
    ports.push({start,end});
  }
  // Snake through the three tiers. The slack lives below each chin. The ferrite bead
  // and faded service tape sit on the low point, visible above the work surface.
  const chain=[0,2,5,7,10,13,15,18,16,11,8,3,1,4,6,9,12,14,17,19];
  for(let j=1;j<chain.length;j++){
    const prev=ports[chain[j-1]],next=ports[chain[j]];
    const right=prev.end.x<next.start.x;
    const from=right?prev.end:prev.start,to=right?next.start:next.end;
    const mid=from.clone().lerp(to,.48);
    mid.y=Math.min(from.y,to.y)-.051-.046*rand();mid.z=Math.min(from.z,to.z)-.010;
    tube(scene,[from.toArray(),[from.x,from.y-.044,from.z-.012],mid.toArray(),[to.x,to.y-.038,to.z-.017],to.toArray()],.0047,cable,26,7);
    straps.push([...mid.toArray(),0,0,Math.PI*.5+.16*Math.sin(j)]);
  }
  batch(scene,new THREE.CylinderGeometry(.006,.006,.018,9),surface('#898477',.81),straps);
  batch(scene,slabGeo(.23,.042,.07,.005),steel,arms);
  batch(scene,slabGeo(.12,.074,.053,.006),inset,bricks);
  for(const x of [-1.64,-.91,-.43,.10,.78,1.29,1.86,2.62])spines.push([x,1.19,-2.24]);
  batch(scene,new THREE.CylinderGeometry(.018,.018,1.66,14),steel,spines);
  for(const y of [.75,1.18,1.55,1.87])tube(scene,[[-2.1,y,-2.245],[.1,y,-2.25],[2.91,y,-2.23]],.015,steel,12);
  for(const x of [-.44,.135,.78,1.25,1.82]){
    for(let n=0;n<3;n++) tube(scene,[[x+.016*n,.86,-1.98],[x+.033*n,.71,-1.98],[x+.08+.04*n,.67,-2.02],[x+.19+.018*n,.73,-2.1],[x+.23,.91,-2.16]],.004+n*.00055,cable,28);
  }
  // A shallow horseshoe of screens, receding to the shadowed return on the left.
  const monitorObjects=scene.children.slice(monitorStart), bank=group();
  bank.position.set(.015,.64,-2.04);bank.scale.set(.84,.79,.96);
  for(const o of monitorObjects){o.position.sub(V(0,.64,-2.04));bank.add(o);}
  for(const led of leds) led.position=V(...led.position).sub(V(0,.64,-2.04)).multiply(bank.scale).add(bank.position).toArray();
  const keys=[],kbd=group();
  kbd.position.set(.28,.630,-1.53); kbd.rotation.y=-.15;
  slab(kbd,.467,.019,.157,.007,charcoal,0,0,0);
  for(let row=0;row<6;row++)for(let col=0;col<22;col++){
    if(col===15||row===5&&col>=4&&col<10)continue;
    keys.push([-.211+col*.019,.014+(5-row)*.0018,-.058+row*.021,0,0,0,row===5&&col===10?6.7:1,1,1]);
  }
  batch(kbd,slabGeo(.0165,.012,.016,.002),inset,keys);
  const mug=group(); mug.position.set(-.095,.620,-1.58);
  const glaze=surface('#516368',.31);
  mesh(mug,kit.lathe([[0,0],[.032,0],[.037,.005],[.041,.082],[.040,.091],[.037,.092],[.035,.087],[.034,.014],[0,.011]]),glaze);
  mesh(mug,kit.lathe([[.040,.089],[.0405,.0905],[.0395,.0918],[.0375,.0921]]),surface('#879899',.3));
  mesh(mug,kit.lathe([[0,.073],[.036,.073],[.037,.074]]),surface('#100e0b',.14));
  tube(mug,[[.037,.073,0],[.063,.076,.001],[.074,.061,.003],[.07,.036,.003],[.05,.021,.003],[.037,.025,0]],.0057,glaze,28,9);
  // A mouse and its cord, desk notes and a loaded power strip. Low enough
  // to catch the screens just along their top edges when the focus rolls back.
  const mouse=group();mouse.position.set(.607,.626,-1.466);mouse.rotation.y=-.32;
  const mouseShape=(u,v)=>{
    const a=TAU*v,r=Math.pow(Math.max(.00001,Math.sin(u*Math.PI)),.52);
    return [.032*r*Math.cos(a)*(1+.08*Math.cos(u*TAU)),.011+.018*r*Math.sin(a)*(1.1-u*.29),.106*(u-.5)];
  };
  mesh(mouse,grid(27,30,mouseShape,{closed:true,flip:true}),charcoal);
  tube(mouse,[[0,.018,-.052],[.001,.025,-.030],[.002,.030,-.015]],.0008,inset,12);
  tube(scene,[[.63,.637,-1.51],[.70,.623,-1.60],[.73,.623,-1.74],[.57,.623,-1.80],[.44,.627,-1.93]],.0025,cable,28);
  tube(scene,[[.35,.638,-1.60],[.28,.623,-1.73],[.17,.627,-1.77],[.075,.623,-1.94]],.003,cable,24);
  const paperStock=surface('#a7aba1',.94),indexCards=[];
  for(let n=0;n<3;n++)indexCards.push([-.34+.008*n,.6206+.0013*n,-1.55+.021*n,0,-.18+.065*n,0]);
  batch(scene,slabGeo(.13,.0011,.075,.0003),paperStock,indexCards);
  const cardLines=[];for(let i=0;i<7;i++)cardLines.push([-.329+.002*i,.624,-1.537+.0054*i,0,-.05,0,.50+.35*rand(),1,1]);
  batch(scene,slabGeo(.10,.0007,.0013,.0002),charcoal,cardLines);
  const rail=group(); rail.position.set(-.36,.642,-1.813);rail.rotation.y=.04;
  slab(rail,.282,.044,.088,.006,charcoal,0,0,0);
  const plugs=[];for(let i=0;i<5;i++)plugs.push([-.108+i*.053,.027,.002]);
  batch(rail,slabGeo(.030,.015,.043,.003),inset,plugs);
  for(let i=0;i<3;i++)tube(rail,[[-.108+i*.053,.032,0],[-.108+i*.05,.052,-.022],[-.12+i*.037,.033,-.079],[-.13+i*.047,-.03,-.16]],.0033,cable,20);
  const ashtray=group();ashtray.position.set(.80,.620,-1.63);
  const ceramic=surface('#332d28',.23);
  mesh(ashtray,kit.lathe([[0,0],[.049,0],[.055,.003],[.062,.021],[.061,.027],[.054,.027],[.049,.015],[.041,.010],[0,.009]]),ceramic);
  const spent=mesh(ashtray,kit.lathe([[0,0],[.0037,0],[.0038,.017],[0,.017]],14),filter,.001,.014,.004);
  spent.rotation.set(.09,.65,1.47,'YZX');
  const dust=[];
  for(let i=0;i<44;i++){
    const a=rand()*TAU,r=.039*Math.sqrt(rand()); dust.push([Math.cos(a)*r,.0107+rand()*.001,Math.sin(a)*r,0,a,0,.6+rand(),.3+rand()*.5,.55+rand()]);
  }
  batch(ashtray,new THREE.IcosahedronGeometry(.0017,0),ashMat,dust);
  const aoField=new kit.ContactShadowField();
  for(const [x,z,r,sx,sz] of [[-.095,-1.58,.070,1,1],[.28,-1.53,.15,1.8,.71],[.607,-1.466,.065,.65,1.1],[.80,-1.63,.074,1,1]]){
    aoField.add(x,.6203,z,r*sx,.61,r*sz);
  }
  scene.add(aoField.build());
  const kvm=slab(scene,.16,.069,.11,.006,charcoal,-1.22,.655,-1.977);
  kvm.receiveShadow=true;
  const rack=group(); rack.position.set(-.33,.353,-1.48);
  slab(rack,.55,.44,.44,.012,charcoal,0,0,0);
  const units=[],vents=[],screws=[];
  for(let j=0;j<7;j++){
    const y=-.172+j*.054;units.push([0,y,.226]);
    for(let n=0;n<25;n++)vents.push([-.178+n*.012,y+.003,.238]);
    for(const x of [-.246,.245])screws.push([x,y,.239,Math.PI/2]);
    for(let n=0;n<4;n++)leds.push({position:[-.17+n*.018,.353+y,-1.236],color:n===3?'#efb071':'#77c7b4',power:1.3+rand()*2.2,size:.0028});
  }
  batch(rack,slabGeo(.523,.049,.014,.002),steel,units);
  batch(rack,slabGeo(.005,.021,.005,.0015),inset,vents);
  batch(rack,new THREE.CylinderGeometry(.003,.003,.002,8),hardware,screws);
  leds.push({position:[-1.26,.68,-1.92],color:'#edaa65',power:.9,size:.004});
  const practicals=kit.bokehPoints(leds,look,{softness:.34});
  practicals.material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('vEdge = size;',`
      if(position.z > -1.4){
        float counter=floor(uTime*(.57+fract(aData.y)*1.31)+aData.y);
        float packet=fract(sin(counter*8.31+aData.y*13.17)*415.32);
        vColor*=mix(.018,.37,step(.66,packet));
      }
      vEdge=size;`);
  };
  scene.add(practicals);
  const furniture=scene.children.slice(furnishingsStart).filter(o=>!chairArms.includes(o));
  const room=group(); room.position.set(-.035,0,-1.85); room.rotation.y=-.32;
  for(const o of furniture){o.position.z+=1.85;room.add(o);}
  scene.updateMatrixWorld(true);
  // Collapse all 20 monitors into ONE InstancedMesh draw call (identical shader & desk reflection).
  const screenGeo=new THREE.PlaneGeometry(1,1);
  const monArr=new Float32Array(glassAnchors.length*3), dimArr=new Float32Array(glassAnchors.length*2);
  const screenMat=new THREE.ShaderMaterial({
    uniforms:{fontMap:{value:glyphs},time:screenClock,gain:screenGain},
    vertexShader:`
      attribute vec3 aMonitor; attribute vec2 aDims;
      varying vec2 vUv; varying vec3 vView; varying vec3 vNormal; varying vec3 vMonitor; varying vec2 vDims;
      void main(){
        vUv=uv; vMonitor=aMonitor; vDims=aDims;
        mat4 mv=modelViewMatrix*instanceMatrix;
        vec4 p=mv*vec4(position,1.);
        vView=-p.xyz;
        vNormal=normalize(mat3(mv)*normal);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:frag,
  });
  const screens=new THREE.InstancedMesh(screenGeo,screenMat,glassAnchors.length);
  glassAnchors.forEach(({anchor,seed,kind,power,w,h},idx)=>{
    screens.setMatrixAt(idx,anchor.matrixWorld);
    monArr[idx*3]=seed; monArr[idx*3+1]=kind; monArr[idx*3+2]=power;
    dimArr[idx*2]=w; dimArr[idx*2+1]=h;
  });
  screenGeo.setAttribute('aMonitor',new THREE.InstancedBufferAttribute(monArr,3));
  screenGeo.setAttribute('aDims',new THREE.InstancedBufferAttribute(dimArr,2));
  screens.instanceMatrix.needsUpdate=true;
  screens.computeBoundingSphere?.();
  scene.add(screens);
  batches.push(screens);
  for(const anchor of glassSources) reflectingPanels.push(anchor.matrixWorld.clone().invert());
  kit.mergeStatic(room);
  for(const arm of chairArms) kit.mergeStatic(arm);
  kit.mergeStatic(cig,{exclude:new Set([hot])});

  // Backscatter is confined to the air in front of the luminous bays. Exhaled breath
  // has a wider body and moves down into view as it expands away from the chair.
  function mist(w,h,color,seed) {
    const u={t:screenClock,amount:{value:1},col:{value:new THREE.Color(color)},seed:{value:seed}};
    const mat=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 p; uniform float t,amount,seed; uniform vec3 col;
        ${kit.NOISE_GLSL}
        void main(){vec2 q=p-.5;float envelope=pow(max(0.,1.-4.*dot(q,q)),2.);
          float flow=fbm(p*vec2(1.2,.76)+vec2(-t*.022,seed+t*.014),3.);
          float eddy=fbm(p*vec2(1.9,1.)+vec2(flow*.91,flow*1.5-t*.021),4.);
          float density=smoothstep(.28,.74,eddy);
          gl_FragColor=vec4(col*density*envelope*amount,1.);}`});
    const m=mesh(scene,new THREE.PlaneGeometry(w,h),mat);m.renderOrder=7;return m;
  }
  const haze=mist(2.1,.73,'#72a5b5',3.1); haze.position.set(.21,1.08,-1.51);
  const haze2=mist(1.3,.64,'#d4a484',11.4);haze2.position.set(.91,1.12,-1.61);
  const breath=mist(.68,.44,'#bbd2d8',5.6);
  const beam=new THREE.SpotLight('#c4e1f2',15,5,.73,.84,2);
  beam.position.set(-.62,1.64,-.90);beam.target.position.set(.21,.68,-.11);
  beam.castShadow=true;beam.shadow.mapSize.set(1024,1024);beam.shadow.camera.near=.34;beam.shadow.camera.far=3.6;
  beam.shadow.bias=-.00016;beam.shadow.normalBias=.0005;
  const amber=new THREE.SpotLight('#ffe0ba',9,5,.66,.85,2);
  amber.position.set(.91,1.57,-.36);amber.target.position.set(.22,.75,-.17);
  const edge=new THREE.PointLight('#76b6c3',2.8,4,2);edge.position.set(.49,1.13,-1.73);
  scene.add(beam,beam.target,amber,amber.target,edge,new THREE.HemisphereLight('#98b5c3','#282528',.20));
  const dir=V(),tip=V(),aim=V(),rest=V(.300,0,-.125);
  raised.updateMatrixWorld(true);
  const kneeRay=new THREE.Raycaster(V(rest.x,1.15,rest.z),V(0,-1,0));
  rest.y=kneeRay.intersectObject(raised.children[0],false)[0].point.y+.015;
  const origin=V(), lookOff=V();
  const diagnostics=new URLSearchParams(globalThis.location?.search||'').has('contact');
  const beat=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
  return {scene,camera,look,
    update(t,dt,view){
      const p=t/meta.duration, lift=beat(t,4.55,6.58,7.51,9.65)+beat(t,14.55,16.62,17.61,19.88);
      const phase=t<12?t-7.22:t-17.32,exhale=beat(phase,0,.58,1.32,2.92);
      const bob=.012*Math.sin(t*.81)+.008*drift(t,2);
      raised.rotation.z=bob*.40; shoe.rotation.x=.65+bob;
      raised.updateMatrixWorld(true);
      hand.root.position.copy(origin.copy(rest).applyMatrix4(raised.matrixWorld));
      hand.root.position.x+=lift*.015+.002*drift(t,4);
      hand.root.position.y+=lift*.346+.0017*drift(t,5);
      hand.root.position.z+=lift*.39+.0014*drift(t,3);
      hand.root.rotation.set(.28+.38*lift,.94-.40*lift,.30-.71*lift,'YXZ');
      sleeve.rotation.set(.17-.94*lift,.18+.54*lift,-.25);
      hand.root.updateMatrixWorld(true);
      const light=1+.034*Math.sin(t*.92)+.023*Math.sin(t*1.71+.4);
      screenClock.value=t;screenGain.value=light*(1-.18*exhale);
      beam.intensity=13*screenGain.value;amber.intensity=6.7*(1+.10*Math.sin(t*.49))*screenGain.value;
      edge.intensity=.93*screenGain.value;
      coal.color.setRGB(10+12*lift,1.58+3.4*lift,.17+.54*lift);
      emberLight.intensity=.0014+.0026*lift;
      hot.localToWorld(tip.set(0,.0515,0));smoke.position.copy(tip);
      smoke.userData.tick(t);smoke.material.uniforms.uStrength.value=.16*light*(1-.7*lift);
      haze.material.uniforms.amount.value=.082*light;haze2.material.uniforms.amount.value=.047*light;
      const travel=clamp(phase/2.92);
      breath.position.set(.17-.15*travel,1.24-.24*travel,.28-.95*travel);
      breath.scale.setScalar(.61+.99*travel);breath.rotation.z=-.23+.16*travel;
      breath.material.uniforms.amount.value=.145*exhale;
      camera.position.set(-.016+.016*p+drift(t*.6,6)*.0022,1.062-.032*p+.0015*drift(t*.7,7),.657+.038*p+.002*drift(t*.5,8));
      camera.lookAt(aim.copy(camera.position).add(lookOff.set(-.061-.015*p,-.163+.009*p,-1)));
      camera.rotateZ(-.006-.023*p+.0015*drift(t*.44,9));
      kit.applyLookParallax(camera,view.pointer,{yaw:.13,pitch:.075,shiftX:.045,shiftY:.022,roll:.015});
      camera.getWorldDirection(dir);
      const atRest=aim.set(.239,.82,-.19).sub(camera.position).dot(dir);
      const focusPull=beat(t,9.77,10.85,11.44,12.57);
      look.focus=lerp(atRest,2.21,focusPull);
      practicals.userData.tick(t,view.height);
      if(diagnostics){
        const misses=[9,14].map((b,i)=>V(0,-.0064,-.004).applyMatrix4(hand.bones[b].matrixWorld).distanceTo(targets[i].clone().applyMatrix4(hand.root.matrixWorld))*1000);
        camera.updateMatrixWorld();
        const imagePoint=tip.clone().project(camera);
        globalThis.__codeWall={contactMm:misses,focus:look.focus,lift,
          emberUV:[.5+.5*imagePoint.x,.5-.5*imagePoint.y]};
      }
    },
    dispose(){hand.dispose();env.dispose();glyphs.dispose();beam.shadow.dispose();for(const m of batches)m.dispose();}
  };
}
