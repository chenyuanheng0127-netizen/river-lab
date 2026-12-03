// 老地方 — one diner listens. Table height is zero, the banquette is on −Z.
export const meta = { id: 'trattoria', name: '老地方', duration: 22 };

export async function create({ THREE, kit, renderer, LOOK, hand: H, loadHand, yieldFrame }) {
  const { ease, lerp, drift, clamp, rng } = kit;
  const rand = rng(1974), TAU = 2 * Math.PI;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#080a0e');
  const camera = new THREE.PerspectiveCamera(33.8, 1.6, .035, 20);
  const look = { ...LOOK, aperture: .0195, maxBlur: .025, exposure: 1.06, contrast: .29, bloom: .14, halation: .28, vignette: .55, grain: .044, saturation:.94 };
  const env = kit.makeEnvironment(renderer, [
    { position: [-2.5, .3, .9], color: '#7898ae', intensity: 2.8, size: [.29, 2.3] },
    { position: [-.8, .75, 1.1], color: '#ffe9cb', intensity: 6, size: [.16, .68] },
    { position: [.85, .9, -1.2], color: '#dfa264', intensity: 3, size: [.45, .95] },
    { position: [.1, 1.9, .12], color: '#ddc5aa', intensity: 1.8, size: [1.1, .36] },
  ], { ambient: '#16171a' });
  scene.environment = env;
  scene.environmentIntensity = .32;
  const mat = (color, roughness, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...more });
  const phys = (color, roughness, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...more });
  const group = (parent = scene, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g;
  };
  const set = group(), room = group();
  function mesh(parent, geo, material, x = 0, y = 0, z = 0, cast = false) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  }
  function lathe(parent, material, profile, seg = 64, cast = false) {
    return mesh(parent, kit.lathe(profile, seg), material, 0, 0, 0, cast);
  }
  function surface(cols, rows, point, invert = false) {
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const u = i / cols, v = j / rows; pos.push(...point(u,v)); uv.push(u,v);
      if (i && j) {
        const d = j * (cols + 1) + i, c = d - 1, b = d - cols - 1, a = b - 1;
        if (invert) idx.push(a,b,c, b,d,c); else idx.push(a,c,b, b,c,d);
      }
    }
    const g = new THREE.BufferGeometry(); g.setIndex(idx);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
  }
  function tube(parent, material, coords, r, steps = 24, sides = 6, cast = false) {
    const curve = new THREE.CatmullRomCurve3(coords.map(p => V(...p)));
    return mesh(parent, new THREE.TubeGeometry(curve, steps, r, sides, false), material, 0, 0, 0, cast);
  }
  function ring(parent, material, r, wire, y, n = 64) {
    const m = mesh(parent, new THREE.TorusGeometry(r, wire, 6, n), material, 0, y);
    m.rotation.x = Math.PI / 2; return m;
  }
  function bevel(parent, material, w, h, depth, radius, x, y, z) {
    const a = w / 2 - radius, b = h / 2 - radius, s = new THREE.Shape();
    s.moveTo(-a,-b); s.lineTo(a,-b); s.lineTo(a,b); s.lineTo(-a,b); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(.0001,depth-2*radius), bevelEnabled:true, bevelSegments:2, bevelSize:radius, bevelThickness:radius, steps:1});
    g.translate(0,0,-depth/2+radius); return mesh(parent, g, material, x,y,z);
  }
  // Static pieces with a common finish share a draw via kit.mergeStatic (which also disposes absorbed source geometries).
  const colorGeo = (geo, hex) => {
    const c = new THREE.Color(hex), n = geo.attributes.position.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return geo;
  };
  const linen = kit.clothMaterial(renderer,{color:'#aaa79d', repeat:19, sheen:.19});
  linen.side = THREE.DoubleSide; linen.normalScale.setScalar(.28);
  const wood = kit.woodMaterial(renderer,{color:'#503324',repeat:[1.2,2.7],gloss:.5});
  const leather = kit.leatherMaterial(renderer,{color:'#512128',repeat:[10,1.4],gloss:.63});
  const steel = kit.metalMaterial(renderer,{color:'#d5d2c6',roughness:.22});
  const brass = kit.metalMaterial(renderer,{color:'#a78752',roughness:.35});
  const jacket = kit.clothMaterial(renderer,{color:'#303338',repeat:16,sheen:.14});
  const shirt = kit.clothMaterial(renderer,{color:'#797e79',repeat:24,sheen:.17});
  const porcelain = phys('#cec8ae',.20,{clearcoat:.6,clearcoatRoughness:.15});
  const ink = mat('#354f3a',.26);
  const bottleGreen = phys('#263122',.15,{clearcoat:.9,envMapIntensity:.8});
  const wax = phys('#e7d3ad',.65,{clearcoat:.06,emissive:'#b18959',emissiveIntensity:.21});
  wax.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 waxWorld;').replace('#include <project_vertex>','#include <project_vertex>\nwaxWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 waxWorld;').replace('#include <opaque_fragment>',`
      float hot=exp(-max(0.,.302-waxWorld.y)*76.);
      outgoingLight=min(outgoingLight,vec3(1.25,1.06,.79))+vec3(.98,.34,.056)*hot;
      #include <opaque_fragment>
    `);
  };

  const black = mat('#211b18',.8);
  const lamp = V(-.012,.317,-.002);
  const key = new THREE.PointLight('#ffcf9e',.55,3,2);
  const shade = new THREE.SpotLight('#ffe2bb',.96,2.2,1.38,.83,2);
  shade.castShadow = true; shade.shadow.mapSize.set(768,768); shade.shadow.camera.near=.025; shade.shadow.camera.far=2;
  shade.shadow.bias=-.00018; shade.shadow.normalBias=.00022;shade.shadow.radius=2.6;
  shade.position.copy(lamp); shade.target.position.set(.15,0,-.13);
  key.position.copy(lamp);
  const top = new THREE.SpotLight('#f9dbc2',.72,3,.77,.86,2);
  top.position.set(.39,.98,-.4); top.target.position.set(.23,.03,-.24);
  const clothBounce=new THREE.PointLight('#ffe1bd',.034,.85,2);clothBounce.position.set(-.045,.15,.219);scene.add(clothBounce);
  const bounce = new THREE.DirectionalLight('#b4c2cb',.50);bounce.position.set(-1.3,.63,1.5);scene.add(bounce);
  const rim = new THREE.DirectionalLight('#7aa5c0',1.04);
  rim.position.set(-2,.75,-1.6);
  scene.add(key,shade,shade.target,top,top.target,rim,new THREE.HemisphereLight('#6d7679','#2b201f',.23));

  const roughWeave=kit.canvasTexture(512,512,(g,w,h)=>{
    g.fillStyle='#c1c3bc';g.fillRect(0,0,w,h);
    for(let i=0;i<512;i++){
      const y=i%32,shift=Math.floor(i/32)%2===0?y:32-y;
      for(let j=-1;j<17;j++){g.fillStyle=i%3?'rgba(81,84,78,.34)':'rgba(226,224,209,.5)';g.fillRect((j*32+shift)%512,i,2,1);}
    }
  },{repeat:true});
  roughWeave.repeat.set(9,7);jacket.map=roughWeave;
  const shirtWeave=kit.canvasTexture(256,256,(g,w,h)=>{
    g.fillStyle='#e0dcd2';g.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=32){g.fillStyle='#929890';g.fillRect(i,0,2,h);g.fillStyle='#adb1a7';g.fillRect(i+4,0,1,h);}
    for(let i=0;i<h;i+=3){g.fillStyle='rgba(91,82,69,.055)';g.fillRect(0,i,w,1);}
  },{repeat:true});shirtWeave.repeat.set(2,3);shirt.map=shirtWeave;

  const x0=-.245, x1=.58, z0=-.45,z1=.45;
  const flatSpots=[[-.012,-.002,.053],[-.016,.202,.089],[.17,-.298,.093],[-.118,-.252,.068],[-.136,-.025,.028],[.203,-.138,.032],[.157,.216,.037],[.409,-.205,.049],[.248,-.038,.032],[-.094,-.365,.030],[.366,.086,.073]];
  function linenHeight(x,z){
    const fold=.004*Math.sin(11*x+16*z+.7)+.0026*Math.cos(28*x-9*z)+.0025*Math.sin(35*x+8*z);
    const seam=(d,w)=>Math.exp(-Math.pow(d/w,2));
    let h=fold+.0083*seam(x-.64*z+.145,.017)-.0035*seam(x-.64*z+.164,.015)
        +.005*seam(z+.24*x-.042+.010*Math.sin(12*x),.012)+.011*seam(x+.66*z+.19,.018);
    for(const [cx,cz,r] of flatSpots)h*=kit.smooth(r-.004,r+.029,Math.hypot(x-cx,z-cz));
    return h;
  }
  function clothPoint(u,v) {
    const X=lerp(x0-.17,x1+.14,u), Z=lerp(z0-.14,z1+.18,v), x=clamp(X,x0,x1),z=clamp(Z,z0,z1);
    const dx=X-x,dz=Z-z,drop=Math.hypot(dx,dz);
    const pleat=.012*Math.cos(29*x+33*z)+.007*Math.sin(43*z-15*x);
    const fold=linenHeight(x,z);
    return [x+Math.sign(dx)*(.013+pleat)*Math.tanh(Math.abs(dx)*31),fold-drop,z+Math.sign(dz)*(.013+pleat)*Math.tanh(Math.abs(dz)*31)];
  }
  mesh(set,surface(72,60,clothPoint),linen);
  const seat = mesh(room,surface(96,10,(u,v)=>{
    const a=u*38, channel=Math.pow(.5+.5*Math.cos(TAU*a),8);
    return [-.22+2.65*u,-.19+.47*v,-.77-.045*channel-.036*Math.pow((v-.52)*2,2)-v*.075];
  },true),leather); seat.material.side=THREE.DoubleSide;
  bevel(room,wood,2.65,.042,.085,.012,1.105,.305,-.865);
  bevel(room,wood,7,2,.06,.008,0,.41,-2.2);
  const piping=mat('#68352b',.69);
  tube(room,piping,[[-.219,.268,-.824],[.28,.274,-.826],[.93,.273,-.824],[1.58,.271,-.825],[2.428,.271,-.824]],.0024,42,6);

  // The practical sits in a squat, straw-bottomed fiasco. Separate generations of wax have different edges.
  const bottle = group(set,lamp.x,0,lamp.z);
  const flask=[[.034,0],[.045,.003],[.051,.016],[.058,.043],[.0585,.069],[.054,.091],[.043,.111],[.027,.131],[.016,.148],[.0145,.171],[.014,.219],[.0153,.225],[.0148,.232],[.010,.233]];
  lathe(bottle,bottleGreen,flask,52,true);
  function flaskRadius(y) {
    for(let i=1;i<flask.length;i++) if(y<=flask[i][1]) return lerp(flask[i-1][0],flask[i][0],clamp((y-flask[i-1][1])/(flask[i][1]-flask[i-1][1])));
    return .010;
  }
  const straw = mat('#c6a173',.86,{emissive:'#634329',emissiveIntensity:.23});
  mesh(bottle,surface(112,12,(u,v)=>{
    const a=u*TAU,y=.003+v*(.098+.006*Math.sin(a*5)+.002*Math.cos(a*9)),r=flaskRadius(y)+.0016+.0014*Math.cos(a*66+v*.8);
    return [Math.sin(a)*r,y,Math.cos(a)*r];
  },true),straw);
  ring(bottle,straw,.049,.002,.012,48); ring(bottle,straw,.0568,.0018,.09,48);
  // Wax that flowed down the front over several evenings. A run puddles at its lower end.
  for(let k=0;k<10;k++){
    const theta=(k<7?.12+k*.073:-1.05+(k-7)*.075)+(rand()-.5)*.085,hi=.185+rand()*.058,lo=.019+rand()*.107;
    const girth=.0011+rand()*.0015, phase=rand()*TAU,points=[];
    for(let i=0;i<18;i++){const v=i/17,y=lerp(lo,hi,v),a=theta+.04*Math.sin(7*v+phase)+.026*Math.sin(14*v);
      const r=flaskRadius(y)+(y<.096?.0031:.0018)+.0012*Math.cos(v*5+phase);points.push([Math.sin(a)*r,y,Math.cos(a)*r]);}
    tube(bottle,wax,points,girth,18,6);
    const end=mesh(bottle,new THREE.SphereGeometry(1,9,7),wax,...points[0]);end.scale.set(girth*1.26,girth*1.67,girth*1.21);
  }

  for(let layer=0;layer<3;layer++){
    const drips=Array.from({length:12-layer*2},()=>[rand()*TAU,.050+rand()*.12,.055+rand()*.21]);
    mesh(bottle,surface(96,16,(u,v)=>{
      const a=u*TAU, bottom=.181+layer*.026-.015*Math.sin(3*a+.4);
      let d=0;for(const [ang,len,width] of drips){const arc=Math.atan2(Math.sin(a-ang),Math.cos(a-ang));d=Math.max(d,len*Math.exp(-Math.pow(arc/width,2)));}
      const gap=Math.abs(Math.atan2(Math.sin(a+.44),Math.cos(a+.44)));
      d*=.08+.92*kit.smooth(.08,.72,gap);
      const y=lerp(bottom-d,.244+.010*layer+.0038*Math.sin(3*a+.6*layer)+.0019*Math.cos(6*a)+.0031*Math.sin(a),v);
      const r=(y>.206?lerp(.0178,.0102,ease((y-.237)/.033)):flaskRadius(y))+.0013+layer*.00110+.0014*Math.sin(Math.PI*Math.min(1,v*7))
        +.0019*(.5+.5*Math.cos(11*a+1.7*Math.sin(4*a)+.9*v))*Math.sin(v*Math.PI);
      return [Math.sin(a)*r+.0015*v*v,y,Math.cos(a)*r];
    },true),wax);
  }
  mesh(bottle,surface(48,18,(u,v)=>{
    const a=TAU*u,y=.230+v*(.068+.0022*Math.sin(3*a)+.0014*Math.cos(a));
    const r=.0104+.0015*(1-v)**2+.00052*Math.cos(7*a+v*.6)+.00032*Math.sin(11*a+v*.4);
    return [Math.sin(a)*r+.0016*v,y,Math.cos(a)*r];
  },true),wax);
  lathe(bottle,wax,[[0,.294],[.006,.296],[.01,.3],[.012,.299]],32);
  tube(bottle,black,[[.001,.294,0],[.0015,.3,.001],[.0006,.307,.002]],.00085,8);
  const flame=group(scene,lamp.x+.001,.302,lamp.z+.001);
  const flameMat = new THREE.ShaderMaterial({
    side:THREE.DoubleSide,uniforms:{strength:{value:1}},
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 st;uniform float strength;void main(){float y=st.y;vec3 heat=mix(vec3(.26,.44,1.7),vec3(9.,3.8,.68),smoothstep(.04,.26,y));heat=mix(heat,vec3(15.,12.,6.4),smoothstep(.16,.49,y));heat=mix(heat,vec3(9.,3.4,.4),smoothstep(.72,1.,y));gl_FragColor=vec4(heat*strength,1.);}'
  });
  mesh(flame,surface(32,24,(u,v)=>{const a=u*TAU,r=.0037*Math.pow(Math.sin(Math.PI*Math.pow(v,.66)),.85);return [r*Math.sin(a)+v*v*.0014,.0235*v,r*Math.cos(a)];},true),flameMat);

  const glassMat=kit.glassMaterial({tint:'#d4d9d2',opacity:.165});
  glassMat.side=THREE.FrontSide; glassMat.envMapIntensity=1.7;
  glassMat.onBeforeCompile=s=>{
    s.uniforms.candle={value:lamp};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGlassWorld;').replace('#include <project_vertex>','#include <project_vertex>\nvGlassWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGlassWorld;uniform vec3 candle;').replace('#include <opaque_fragment>',`
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec3 I=-inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec3 R=reflect(I,N);
      vec3 inside=refract(I,N,1./1.51);
      vec3 farNormal=normalize(N+2.*inside*abs(dot(N,inside)));
      vec3 transmitted=refract(inside,-farNormal,1.51);
      vec3 toWick=normalize(candle-vGlassWorld);
      float grazing=pow(1.-abs(dot(N,I)),2.6);
      float candleReflection=exp(-dot((R-toWick)*vec3(1.,.57,1.),(R-toWick)*vec3(1.,.57,1.))*832.);
      vec3 delta=transmitted-toWick;
      float virtualFlame=exp(-119.*dot(delta*vec3(1.,.46,1.),delta*vec3(1.,.46,1.)));
      // The sides of the window and the counter behind the diner are long sources in a convex glass.
      float strip=exp(-pow((R.x+.83)*19.,2.))*smoothstep(-.26,.12,R.y)*(.4+.6*smoothstep(.8,.27,R.y));
      float bar=exp(-pow((R.x-.48)*14.,2.))*smoothstep(-.13,.32,R.y)*smoothstep(.96,.4,R.y);
      float baseLight=smoothstep(.20,-.70,transmitted.y);
      vec3 reflection=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
      reflection=min(reflection,vec3(3.))+vec3(.52,.70,.79)*strip*(.09+grazing*.53)+vec3(.73,.52,.34)*bar*(.13+grazing*.40);
      reflection+=vec3(4.2,2.4,1.1)*candleReflection+vec3(2.2,.91,.29)*virtualFlame;
      float reflected=max(reflection.r,max(reflection.g,reflection.b));
      diffuseColor.a=clamp(.058+.38*grazing+reflected*.66,.058,.94);
      outgoingLight=mix(vec3(.018,.027,.035),vec3(.31,.232,.152),baseLight)*(.52+.65*grazing)+reflection/max(diffuseColor.a,.08);
      #include <opaque_fragment>
    `);
  };
  const wineMat=phys('#460a18',.115,{clearcoat:.5,clearcoatRoughness:.12,envMapIntensity:.58});
  wineMat.onBeforeCompile=s=>{
    s.uniforms.candle={value:lamp};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 liquidP;varying vec3 liquidWorld;').replace('#include <begin_vertex>','#include <begin_vertex>\nliquidP=position;liquidWorld=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 liquidP;varying vec3 liquidWorld;uniform vec3 candle;')
    .replace('#include <opaque_fragment>',`
      float thin=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
      float bowl=1.-smoothstep(.081,.11,liquidP.y);
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec3 right=normalize(cross(vec3(0.,1.,0.),V));
      vec3 L=normalize(candle-liquidWorld);
      float angle=dot(normalize(N.xz+.0001),right.xz);
      float offset=angle-dot(normalize(L.xz-V.xz*.38),right.xz)*.72;
      float yc=liquidP.y-(.101+clamp(L.y,0.,1.)*.011);
      float side=smoothstep(.7,.18,abs(N.y));
      float glow=exp(-offset*offset*75.-yc*yc*3400.)*side;
      float wick=exp(-offset*offset*1600.-yc*yc*47000.)*side;
      outgoingLight=min(outgoingLight,vec3(2.1,1.45,.9));
      outgoingLight+=vec3(.15,.005,.012)*(thin*.84+bowl*.22+.07)+vec3(.25,.018,.009)*glow+vec3(3.,1.5,.51)*wick;
      #include <opaque_fragment>
    `);
  };

  const glassProfile=[[0,.001],[.029,.001],[.034,.0018],[.035,.003],[.033,.0048],[.022,.0055],[.008,.0072],[.004,.009],[.0028,.014],[.0027,.064],[.0034,.072],[.009,.078],[.023,.083],[.035,.094],[.041,.107],[.043,.124],[.0425,.138],[.039,.16],[.035,.176],[.0342,.1762],[.0340,.1753],[.0382,.16],[.0417,.138],[.042,.124],[.040,.107],[.034,.095],[.022,.084],[.009,.08],[0,.079]];
  const windowEdge=phys('#c5c4b3',.095,{metalness:.40,transparent:true,opacity:.27,depthWrite:false,envMapIntensity:1.5});

  function wineGlass(x,z,fill) {
    const g=group(scene,x,.001,z);
    const glass=lathe(g,glassMat,glassProfile,56);glass.renderOrder=5;
    ring(g,windowEdge,.03465,.00045,.1760,56).renderOrder=5;
    ring(g,windowEdge,.0343,.00053,.0026,56).renderOrder=5;
    // A curved stem carries a dim image of the window down to the foot.
    const core=lathe(g,windowEdge,[[.0021,.012],[.00155,.027],[.0015,.060],[.0026,.072]],28);core.renderOrder=5;

    const profile=[[0,.08],[.008,.08],[.0216,.084],[.0336,.095],[.0397,.107]];
    if(fill>.112)profile.push([.0414,.115]);
    const radius=fill>.112?.0418:.0401;
    profile.push([radius,fill+.0011],[radius-.0006,fill+.0002],[radius-.0018,fill],[0,fill]);
    lathe(g,wineMat,profile,56);
    return g;
  }
  const held=wineGlass(.203,-.138,.118), ownGlass=wineGlass(.157,.216,.110);
  function plate(x,z){
    const g=group(set,x,.002,z);
    lathe(g,porcelain,[[.06,0],[.078,0],[.081,.0025],[.086,.004],[.106,.009],[.125,.013],[.13,.0142],[.13,.0165],[.128,.0175],[.12,.0163],[.103,.0128],[.084,.0075],[.074,.006],[0,.006]],64,true);
    ring(g,ink,.1235,.0007,.0171,64); ring(g,ink,.118,.0004,.0161,64);
    return g;
  }
  const dinner=plate(.17,-.298), nearPlate=plate(-.016,.202);

  // A jacket front is cut from cross-sections. The two lapels roll away from a recessed shirt placket.
  const torso=group(scene,.229,0,-.565); torso.rotation.y=-.16;
  function chest(u,v){
    const a=u*TAU,y=lerp(-.19,.78,v), w=.180+.045*Math.sin(v*Math.PI*.65)+.023*v;
    const x=Math.sin(a)*w+.018*v*v,z=Math.cos(a)*(.115+.049*Math.sin(v*Math.PI))-.101*v+
      .005*Math.sin(30*v+5*Math.sin(a))*Math.pow(1-v,1.3)+.004*Math.cos(8*a+9*v);
    return [x,y,z];
  }
  mesh(torso,surface(58,38,chest,true),jacket);
  const front=(x,y)=>{const v=(y+.19)/.97;return chest(Math.asin(clamp((x-.018*v*v)/(.18+.045*Math.sin(v*Math.PI*.65)+.023*v),-.99,.99))/TAU,v)[2];};
  function panel(material,y0,y1,widths,offset) {
    mesh(torso,surface(14,30,(u,v)=>{const y=lerp(y0,y1,v),[l,r]=widths(v),x=lerp(l,r,u);return [x,y,front(x,y)+offset(u,v)];},true),material);
  }
  panel(shirt,-.015,.76,v=>[-.035-v*.063+.009*Math.sin(v*6),.036+v*.054+.006*Math.sin(5*v+.5)],(u,v)=>.0025+.002*Math.cos(23*u+v*3));
  panel(shirt,-.01,.75,v=>[-.007+.007*v,.001+.007*v],()=>.006);
  for (const sign of [-1,1]) panel(jacket,-.015,.76,v=>{
    const inner=(sign<0?.035+v*.063-.009*Math.sin(v*6):.036+v*.054+.006*Math.sin(5*v+.5)),outer=inner+.031+.059*v-(v>.55&&v<.63?.022:0);
    return sign<0?[-outer,-inner]:[inner,outer];
  },(u,v)=>.007+.019*Math.sin(Math.PI*u)*(.5+.5*Math.sin(v*2)));
  // Above the rolled forearm, the sleeve doubles back from the elbow into the shoulder.
  const elbows=[V(-.062,.062,-.465),V(.424,.054,-.447)];
  for(let i=0;i<2;i++){
    const s=i===0?-1:1,e=elbows[i];
    mesh(set,surface(44,42,(u,v)=>{
      const a=u*TAU,fold=.0034*Math.sin(v*48+2*Math.sin(a*2.3))*(1-v)*(.55+.45*Math.cos(a));
      const r=.053+.020*Math.sin(v*Math.PI*.7)+fold;
      return [lerp(e.x,.228+s*.207,v)+s*.023*Math.sin(v*Math.PI)+r*Math.sin(a),e.y-.023+.548*v+.013*Math.cos(a)*(1-v),
        lerp(e.z,-.59,v)+.026*Math.sin(v*Math.PI)+r*Math.cos(a)];
    },true),jacket);
  }
  const horn=mat('#423d34',.39);
  for(let i=0;i<5;i++){
    const y=.077+i*.094,x=-.002+.006*i/4;
    const button=mesh(torso,new THREE.SphereGeometry(1,16,8),horn,x,y,front(x,y)+.008);
    button.scale.set(.004,.004,.0015);
  }
  // Worn edges and pick stitching catch on the lapel roll and breast pocket.
  const stitch=mat('#5b5751',.81);
  for(const s of [-1,1]){
    const pts=[];for(let j=0;j<=18;j++){const v=j/18,y=-.015+.775*v,x=s*(s<0?.035+v*.063-.009*Math.sin(v*6):.036+v*.054+.006*Math.sin(5*v+.5));pts.push([x,y,front(x,y)+.007]);}
    tube(torso,stitch,pts,.00063,26,4);
  }
  panel(jacket,.30,.314,()=>[.068,.164],(u,v)=>.010+.003*Math.sin(v*Math.PI));

  const data=await loadHand(), skin=H.skinMaterial(renderer,{tone:'#ba9788',scatter:'#b95e52',roughness:.57});
  await yieldFrame?.();
  function hand(mirror, parent, length) {
    const h=new H.Hand(data,{material:skin,mirror}), sleeve=H.makeSleeve({jacket,shirt,mirror,length,cuff:.015});
    h.root.add(sleeve);parent.add(h.root);return {h,sleeve};
  }
  const grip=hand(true,scene,.27),talk=hand(false,scene,.26),ours=hand(false,scene,.47);
  const foodAction=group(scene);
  // All 5 pasta tones share ONE vertex-colored glossy StandardMaterial (merges to 1 draw call, zero clearcoat overhead).
  const pastaHex=['#d2893e','#bf702d','#d89a4c','#ba622b','#e1a052'];
  const pastaMat=mat('#ffffff',.28,{vertexColors:true,envMapIntensity:1.35});
  const tomato=mat('#9c3820',.29,{envMapIntensity:1.4});
  const tomatoDark=mat('#772615',.28,{envMapIntensity:1.25});
  const cheese=mat('#decb9b',.75);
  const leaf=mat('#47612d',.33,{side:THREE.DoubleSide,envMapIntensity:1.2});
  const lobe=new THREE.IcosahedronGeometry(1,1), shaving=new THREE.IcosahedronGeometry(1,0);
  function pebble(parent,geom,material,x,y,z,sx,sy,sz) {
    const m=mesh(parent,geom,material,x,y,z);
    m.scale.set(sx,sy,sz);m.rotation.y=rand()*TAU;return m;
  }
  function pasta(parent,half) {
    const portion=group(parent,half?-.021:.002,.0063,half?.008:0);
    const n=half?31:51, size=half?.045:.061;
    const envelope=(x,z)=>Math.max(0,1-(x*x+z*z)/(size*size));
    for(let k=0;k<n;k++) {
      const layer=k/n, a0=rand()*TAU, length=lerp(3.2,6.6,rand()),phase=rand()*TAU;
      const radius=size*(1-.69*layer)*( .80+.32*rand()), height=(half?.026:.039)*layer;
      const pts=[];
      for(let j=0;j<=16;j++) {
        const t=j/16,a=a0+t*length, bend=Math.sin(2*a+phase);
        const r=radius*(1+.18*bend+.14*Math.cos(3*a+phase*1.7))+.004*Math.sin(t*6+phase);
        let x=Math.cos(a)*r+.005*Math.sin(t*7+phase),z=Math.sin(a)*r*.86+.006*Math.sin(a*2-phase);
        if(k<5) {x+=.018*(1-t)*(half?-1:1);z+=.026*t*t;}
        const y=Math.max(.0015,height+.0032*Math.sin(3*a+phase)+.0017*Math.sin(5*a-phase))+.001;
        pts.push([x,y,z]);
      }
      const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
      const geo=colorGeo(new THREE.TubeGeometry(curve,32,.00145+rand()*.00030,5,false),pastaHex[k%5]);
      mesh(portion,geo,pastaMat);
    }
    mesh(portion,surface(36,10,(u,v)=>{
      const a=u*TAU,shape=1+.11*Math.sin(3*a+.6)+.06*Math.cos(5*a-2*v);
      const rad=size*.85*v*shape;
      const y=.001+(half?.021:.033)*Math.pow(1-v*v,1.4)+.0016*Math.sin(8*a+v*10)*v*(1-v);
      return [rad*Math.sin(a),y,rad*.83*Math.cos(a)];
    },true),tomatoDark);

    // Pulp is irregular and gathers between strands. A broken slick under the serving shows through gaps.
    for(let i=0;i<(half?53:96);i++){
      const a=rand()*TAU,r=Math.sqrt(rand())*size*.88,x=r*Math.cos(a),z=r*Math.sin(a)*.80;
      const y=.001+Math.pow(envelope(x,z/.8),1.5)*(half?.024:.038);
      pebble(portion,lobe,i%4?tomato:tomatoDark,x,y,z,.002+rand()*.009,.0012+rand()*.005,.002+rand()*.008);
    }
    for(let i=0;i<(half?88:145);i++){
      const a=rand()*TAU,r=Math.sqrt(rand())*size*.84,x=r*Math.cos(a),z=r*Math.sin(a)*.8;
      const y=.005+Math.pow(envelope(x,z/.8),1.34)*(half?.025:.039);
      const m=pebble(portion,shaving,cheese,x,y,z,.0006+rand()*.0008,.00036+rand()*.00055,.0011+rand()*.0028);m.rotation.z=rand()*.35;
    }
    for(let i=0;i<(half?1:3);i++){
      const sprig=group(portion,.002,(half?.032:.0475),.004);
      sprig.rotation.set(-.16,i*2.2+.45,.12);
      mesh(sprig,surface(10,12,(u,v)=>{
        const w=.0108*Math.pow(Math.sin(v*Math.PI),.84)*(1+.065*Math.sin(8*v*Math.PI));
        return [(u*2-1)*w,.003*Math.sin(Math.PI*v)+.0017*(1-Math.abs(2*u-1))-.0013*Math.abs(2*u-1)+.00065*Math.sin(25*v+u*2),v*.030];
      }),leaf);
    }
    // Tomato left in the shallow well by a fork taken across the half-finished plate.
    if(half)for(let j=0;j<9;j++){
      const a=rand()*3,pts=[];
      for(let i=0;i<8;i++){const r=.046+.004*j,ang=a+i*.12;pts.push([-.009+r*Math.cos(ang),.0006+.00015*j/9,r*Math.sin(ang)]);}
      tube(portion,tomatoDark,pts,.0006+rand()*.00055,10,4);
    }
  }
  pasta(dinner,false);pasta(nearPlate,true);
  const aoField=new kit.ContactShadowField();
  function contact(parent,x,y,z,r,s=.44,ratio=1){
    aoField.add(x,y,z,r,s,r*ratio);
  }
  for(const p of [dinner,nearPlate])contact(scene,p.position.x,.004,p.position.z,.136,.39);
  for(const p of [held,ownGlass,bottle])contact(scene,p.position.x,.003,p.position.z,.058,.36);
  // A few flattened mineral streaks and oily crumbs catch the graze of the candle.
  const breadCrumb=mat('#aa8657',.86);
  for(let i=0;i<85;i++){
    const u=rand(),x=lerp(-.094,.24,u),z=-.22+rand()*.34;
    if(Math.hypot(x-lamp.x,z-lamp.z)<.06)continue;
    const r=.00065+rand()**3*.0025;
    pebble(set,shaving,breadCrumb,x,.0017+r*.35,z,r,r*.48,r*.72);
  }
  const sugo=kit.canvasTexture(512,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    const rr=rng(413);
    // Wiping the last mouthful up the sloped well leaves a translucent, broken brush of oil.
    for(let i=0;i<410;i++){
      const k=rr(),y=232+37*rr(),x=130+117*k,len=52+75*rr();
      g.strokeStyle='rgba('+(140+Math.floor(rr()*45))+','+(69+Math.floor(rr()*33))+',36,'+(.025+.06*rr())+')';
      g.lineWidth=.8+rr()**2*6;g.beginPath();g.moveTo(x,y+33*Math.sin(k*2.8));
      g.bezierCurveTo(x+24,y+23,x+len-21,y+53,x+len,y+44+31*k);g.stroke();
    }
    for(let i=0;i<180;i++){
      const a=rr()*TAU,r=Math.sqrt(rr())*99,x=236+Math.cos(a)*r,y=244+Math.sin(a)*r*.60;
      const s=.55+rr()**3*5;g.fillStyle=rr()<.25?'rgba(94,43,23,.48)':'rgba(174,72,30,.52)';
      g.beginPath();g.ellipse(x,y,s,s*(.4+rr()*.5),rr()*TAU,0,TAU);g.fill();
    }
    g.globalCompositeOperation='destination-out';
    for(let k=0;k<4;k++){
      g.strokeStyle='rgba(0,0,0,.65)';g.lineWidth=2.8;g.beginPath();g.moveTo(257,230+6*k);g.quadraticCurveTo(303,268+6*k,366,272+6*k);g.stroke();
    }
  });
  const residue=mat('#e8b391',.38,{map:sugo,transparent:true,depthWrite:false});
  const swipe=mesh(nearPlate,surface(30,30,(u,v)=>{
    const x=(u-.5)*.19,z=(v-.5)*.19,r=Math.hypot(x,z);
    const y=r<.074?.006: r<.084?lerp(.006,.0075,(r-.074)/.010):lerp(.0075,.0128,(r-.084)/.019);
    return [x,y+.00027,z];
  }),residue);swipe.renderOrder=2;
  for(const p of [dinner,nearPlate]){
    const shift=p===dinner?0:-.017;
    for(const [x,z,r,h] of [[.020,.029,.010,.012],[-.031,.01,.008,.011],[-.001,-.013,.007,.027]]){
      const morsel=pebble(p,lobe,tomato,x+shift,h,z,r,.0055+r*.21,r*.86);morsel.rotation.z=.22;
    }
  }

  // The stoneware has a little transfer-printed olive sprig in the border.
  for(const p of [nearPlate,dinner]) for(let j=0;j<3;j++){
    const a=1.8+j*2.094;const sprig=group(p,Math.cos(a)*.115,.0157,Math.sin(a)*.115);
    sprig.rotation.y=-a;
    tube(sprig,ink,[[0,0,-.009],[-.0003,0,0],[0,0,.011]],.00024,6,4);
    for(let i=0;i<5;i++){
      const side=i%2?1:-1;const l=pebble(sprig,shaving,ink,side*.0013,.0001,-.006+.0034*i,.0009,.00015,.0023);l.rotation.y=side*.52;
    }
  }

  const breadSkin=kit.bake(renderer,{size:512,srgb:true,body:`vec4 bake(vec2 uv){
    float n=fbm(uv*vec2(1.7,1.),9.), b=fbm(uv,76.);
    float mealy=smoothstep(.64,.82,n+.18*b);
    vec3 crust=mix(vec3(.39,.20,.085),vec3(.78,.54,.28),smoothstep(.24,.68,n));
    return vec4(mix(crust,vec3(.86,.74,.54),mealy*.64)+.085*(b-.5),1.);
  }`});
  const crust=mat('#ffffff',.78,{map:breadSkin,side:THREE.DoubleSide});
  const crumbMap=kit.canvasTexture(512,512,(g,w,h)=>{
    g.fillStyle='#d6b98c';g.fillRect(0,0,w,h);
    // Pre-render one reusable radial pit sprite instead of creating 3,100 CanvasGradients on CPU.
    const pitTile=document.createElement('canvas'); pitTile.width=pitTile.height=32;
    const pg=pitTile.getContext('2d');
    const pit=pg.createRadialGradient(13.1,10.1,1,16,16,15);
    pit.addColorStop(0,'#705337');pit.addColorStop(.52,'#a38459');pit.addColorStop(.77,'#c2a274');pit.addColorStop(.93,'#e9d1a6');pit.addColorStop(1,'rgba(219,196,154,0)');
    pg.fillStyle=pit;pg.beginPath();pg.arc(16,16,15,0,TAU);pg.fill();
    for(let i=0;i<2400;i++){
      const r=.6+Math.pow(rand(),4)*10,x=rand()*w,y=rand()*h,stretch=.4+rand()*.9;
      g.save();g.translate(x,y);g.rotate(rand()*Math.PI);g.scale(1,stretch);
      g.drawImage(pitTile,-r,-r,r*2,r*2);g.restore();
    }
  });
  const crumbFace=mat('#f6e8c9',.94,{map:crumbMap,bumpMap:crumbMap,bumpScale:.00058,side:THREE.DoubleSide});
  function bread(parent,x,y,z,rx,ry,rz,angle,seed){
    const g=group(parent,x,y,z);g.rotation.y=angle;
    const edge=(a,t)=>1+.05*Math.sin(3*a+seed+t)+.032*Math.cos(7*a+seed*2)+.018*Math.sin(12*a+4*t);
    const crustPoint=(u,v)=>{
      const a=TAU*u,bulge=.79+.24*Math.sin(Math.PI*v),w=edge(a,v)*bulge;
      const xx=rx*(2*v-1)+(.0017*Math.sin(7*a)+.0013*Math.sin(4*a+seed))*Math.cos(Math.PI*v);
      return [xx,ry*w*Math.sin(a),rz*w*Math.cos(a)];
    };
    mesh(g,surface(36,12,crustPoint,true),crust);
    for(const end of [0,1]){
      const geo=surface(36,9,(u,v)=>{
        const a=u*TAU,p=crustPoint(u,end),b=.0012*Math.sin(a*6+v*14)*v;
        return [lerp((2*end-1)*rx,p[0],v)+b,p[1]*v,p[2]*v];
      },!!end);
      const uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++){
        const a=uv.getX(i)*TAU,r=uv.getY(i);uv.setXY(i,.5+.48*r*Math.cos(a),.5+.48*r*Math.sin(a));
      }
      mesh(g,geo,crumbFace);
    }
    return g;
  }
  const basket=group(set,-.118,.002,-.252);
  basket.rotation.y=-.24;
  const wickerHex=['#8a5933','#a87842','#ba9159'];
  const wickerMat=mat('#ffffff',.72,{vertexColors:true});
  const basketEdge=(a,v,extra=0)=>[Math.cos(a)*(.066+.022*v+extra),.004+.041*v+.001*v*Math.sin(a*3),Math.sin(a)*(.047+.021*v+extra)];
  for(let j=0;j<42;j++){
    const a=TAU*j/42,points=[];
    for(let i=0;i<=10;i++)points.push(basketEdge(a,i/10,.0014*Math.cos(i/10*9*Math.PI+j*Math.PI)));
    mesh(basket,colorGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>V(...p))),10,.00125,4,false),wickerHex[j%3]),wickerMat);
  }
  for(let j=0;j<10;j++){
    const points=[];
    for(let i=0;i<=72;i++){const a=TAU*i/72;points.push(basketEdge(a,j/9,.0014*Math.cos(21*a+j*Math.PI)));}
    mesh(basket,colorGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>V(...p))),72,j===9?.0028:.00155,4,false),wickerHex[j%3]),wickerMat);
  }
  const napkinMap=kit.canvasTexture(512,512,(g,w,h)=>{
    g.fillStyle='#dfd5bd';g.fillRect(0,0,w,h);
    for(const x of [24,32,38,471,477,485]){g.fillStyle=x%2?'#904239':'#af635b';g.fillRect(x,0,2.6,h);}
    for(let i=0;i<w;i+=2){g.fillStyle='rgba(84,64,49,.065)';g.fillRect(i,0,1,h);g.fillRect(0,i,w,1);}
  });
  const napkin=kit.clothMaterial(renderer,{color:'#d4cbb8',repeat:6,sheen:.15});napkin.map=napkinMap;napkin.side=THREE.DoubleSide;napkin.normalScale.setScalar(.28);
  mesh(basket,surface(28,24,(u,v)=>{
    const x=2*u-1,z=2*v-1,r=Math.max(Math.abs(x)*.9,Math.abs(z));
    return [.074*x+.005*Math.sin(4*z),.013+.034*Math.pow(r,2.6)-.023*Math.max(0,-z-.79)*5+.004*Math.sin(10*x+4*z)*r,.073*z];
  }),napkin);
  bread(set,-.125,.055,-.238,.033,.024,.033,-1.12,4);
  bread(basket,-.034,.044,.018,.025,.024,.029,.97,2);
  const torn=bread(foodAction,0,0,0,.014,.012,.015,-1.12,4);
  
  // The bread has shed flour under the heel, with larger pieces gathered against the basket.
  for(let i=0;i<24;i++){
    const a=rand()*TAU,r=.075+rand()*.041,x=-.118+r*Math.cos(a),z=-.252+.76*r*Math.sin(a),s=.0009+rand()**2*.0019;
    pebble(set,shaving,breadCrumb,x,linenHeight(x,z)+s*.37,z,s,s*.4,s*.7);
  }

  const oilDish=group(set,-.136,.001,-.025);
  lathe(oilDish,porcelain,[[.019,0],[.027,.001],[.038,.009],[.039,.012],[.037,.0128],[.033,.010],[.025,.005],[0,.004]],56,true);
  const oil=phys('#9c8b32',.16,{clearcoat:.8,clearcoatRoughness:.1});
  lathe(oilDish,oil,[[0,.006],[.026,.006],[.031,.009],[.030,.0094],[.027,.0090],[0,.0088]],48);
  for(let i=0;i<34;i++){const a=rand()*TAU,r=.026*Math.sqrt(rand());pebble(oilDish,shaving,i%3?black:leaf,r*Math.cos(a),.0091,r*Math.sin(a),.0005,.00031,.0011);}
  // Hotel flatware: the shoulders flare out into a shallow bowl, then split into four tapered tines.
  function fork(x,y,z,yaw) {
    const g=group(set,x,y,z);g.rotation.y=yaw;
    const stations=[[-.100,.002,.003],[-.096,.005,.003],[-.083,.0062,.003],[-.056,.0043,.0025],[-.022,.0024,.0019],[.012,.0023,.0024],[.035,.005,.004],[.047,.011,.006],[.055,.0106,.007]];
    for(let j=1;j<stations.length;j++){
      const [a,wa,ya]=stations[j-1],[b,wb,yb]=stations[j];
      mesh(g,surface(14,3,(u,v)=>{const theta=u*TAU;return [Math.cos(theta)*lerp(wa,wb,v),lerp(ya,yb,v)+.00125*Math.sin(theta),(a+(b-a)*v)];},true),steel);
    }
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.0051;
      mesh(g,surface(10,12,(u,v)=>{const a=u*TAU,r=lerp(.0019,.00015,v);return [x*(1-.11*v)+r*Math.cos(a),.007+.007*v*v+r*.57*Math.sin(a),.054+v*(.034-.0016*Math.abs(i-1.5))];},true),steel);
    }
    return g;
  }
  fork(-.154,.010,.229,2.85);fork(.318,.003,-.284,.20);
  const knife=group(set,.165,.004,.111);knife.rotation.y=2.86;
  mesh(knife,surface(16,30,(u,v)=>{const a=u*TAU,w=.002+.004*Math.sin(Math.PI*v)**.55+(v>.48?.0015:0);return [Math.cos(a)*w,.002+Math.sin(a)*(v<.5?.002:.00064),.18*(v-.5)];},true),steel);
  const folded=group(set,-.152,.002,.235);folded.rotation.y=-.31;
  for(let j=0;j<3;j++)mesh(folded,surface(20,24,(u,v)=>{
    const x=(u-.5)*.079,z=(v-.5)*.172;return [x+j*.0011,.0015*j+.0035*Math.sin(Math.PI*u)+.0018*Math.sin(8*u+3*v)*Math.sin(Math.PI*v),z+j*.0008];
  }),napkin);
  // The knife's shadow is close to its underside. A roll of stitching breaks the napkin's long edge.
  tube(folded,napkin,[[-.037,.004,-.083],[-.037,.006,-.036],[-.036,.004,.019],[-.037,.004,.082]],.00080,24,5);
  contact(scene,-.118,.0006,-.252,.090,.56,.77);
  contact(scene,-.136,.0006,-.025,.043,.46);
  contact(scene,.409,.0006,-.205,.066,.61);
  contact(scene,.248,.0006,-.038,.038,.43);
  contact(scene,.157,.0006,.216,.040,.43);

  // Thick-bottomed water tumblers. Fluting at the heel opens into a plain rolled lip.
  const water=phys('#798c83',.1,{transparent:true,opacity:.15,depthWrite:false,envMapIntensity:.63});
  function tumbler(x,z,fill){
    const g=group(scene,x,.002,z);
    const shell=mesh(g,surface(64,14,(u,v)=>{
      const a=TAU*u,r=.028+.006*v+.00185*(1-v)**2*Math.cos(12*a);
      return [r*Math.sin(a),.079*v,r*Math.cos(a)];
    },true),glassMat);shell.renderOrder=5;
    const heel=lathe(g,glassMat,[[0,.001],[.027,.001],[.029,.003],[.029,.010],[.022,.012],[0,.011]],36);heel.renderOrder=5;
    ring(g,glassMat,.034,.00085,.079,48).renderOrder=5;
    const r=.028+.006*fill/.079-.001;
    lathe(g,water,[[.025,.009],[r,fill+.0007],[r-.001,fill],[0,fill]],36).renderOrder=3;
    return g;
  }
  tumbler(.248,-.038,.051);tumbler(-.094,-.365,.037);
  const carafe=group(scene,.409,.002,-.205);
  const jug=lathe(carafe,glassMat,[[0,.001],[.045,.001],[.050,.005],[.053,.015],[.053,.095],[.049,.112],[.036,.136],[.023,.158],[.022,.196],[.030,.208],[.031,.215],[.029,.215],[.020,.196],[.021,.16],[.033,.135],[.049,.11],[.051,.018],[.045,.008],[0,.008]],52);
  jug.renderOrder=5;
  lathe(carafe,wineMat,[[0,.008],[.045,.008],[.051,.013],[.051,.093],[.0505,.102],[.048,.101],[0,.1005]],48);
  // Small ribbed shakers with pierced silver caps.
  const salt=mat('#c2b9a0',.91),pepper=mat('#43372c',.88);
  for(const [x,z,contents] of [[.371,-.087,salt],[.419,-.066,pepper]]){
    const g=group(set,x,.002,z);
    mesh(g,surface(64,12,(u,v)=>{const a=TAU*u,r=(.015+.002*Math.sin(v*Math.PI))*(1+.08*Math.cos(12*a));return [r*Math.cos(a),v*.046,r*Math.sin(a)];}),contents);
    lathe(g,steel,[[.015,.045],[.0165,.046],[.0165,.051],[.014,.056],[.010,.059],[0,.06]],40);
    for(let i=0;i<6;i++)pebble(g,shaving,black,.006*Math.cos(i),.059,.006*Math.sin(i),.0008,.00035,.0008);
  }
  // The pressed capacity cartouche catches light on the thicker wall of the carafe.
  const stamp=kit.canvasTexture(192,128,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.strokeStyle='rgba(218,214,192,.64)';g.lineWidth=2;g.beginPath();g.ellipse(96,65,71,44,0,0,TAU);g.stroke();
    g.fillStyle='rgba(230,221,202,.77)';g.font='italic 30px Georgia';g.textAlign='center';g.fillText('½ litro',96,76);
  });
  const etched=mat('#cfbf9b',.45,{map:stamp,transparent:true,opacity:.48,depthWrite:false,side:THREE.DoubleSide});
  mesh(carafe,surface(20,9,(u,v)=>{const a=-.49+.72*(u-.5);return [.0532*Math.sin(a),.043+.026*v,.0532*Math.cos(a)];},true),etched).renderOrder=6;

  // Restaurant paddle grater, laid across its little cheese board.
  const board=group(set,.366,.005,.086);board.rotation.y=-.4;
  bevel(board,wood,.138,.009,.079,.003,0,0,0);
  const wedge=group(board,-.022,.006,.004);
  const parmesan=mat('#d8ba79',.79,{bumpMap:crumbMap,bumpScale:.00015});
  const triangle=new THREE.Shape();triangle.moveTo(-.024,-.019);triangle.lineTo(.031,-.004);triangle.lineTo(-.018,.020);triangle.closePath();
  const wedgeGeo=new THREE.ExtrudeGeometry(triangle,{depth:.023,bevelSize:.001,bevelThickness:.001,bevelSegments:2});wedgeGeo.rotateX(-Math.PI/2);mesh(wedge,wedgeGeo,parmesan);
  const rind=mat('#a98346',.89);
  mesh(wedge,surface(12,6,(u,v)=>[-.018-.006*u-.0004,.023*v,.019-.039*(1-u)]),rind).material.side=THREE.DoubleSide;
  for(let i=0;i<21;i++){
    const x=-.019+rand()*.033,z=(rand()-.5)*.014;
    pebble(wedge,shaving,cheese,x,.0242,z,.0009+rand()*.0008,.00032,.00069);
  }
  const paddle=group(board,.036,.023,0);paddle.rotation.set(.12,-.4,-.14);
  bevel(paddle,steel,.034,.0028,.085,.001,0,0,0);
  const toothGeo=new THREE.SphereGeometry(1,8,5,0,Math.PI*2,0,Math.PI*.55);
  for(let j=0;j<10;j++)for(let k=0;k<4;k++){
    const x=(k-1.65+(j%2)*.3)*.0067,z=(j-4.5)*.007;
    const tooth=mesh(paddle,toothGeo,steel,x,.0012,z);tooth.scale.set(.0021,.0017,.0017);
    pebble(paddle,shaving,black,x,.0016,z+.0008,.00145,.00042,.0014);
  }
  tube(paddle,steel,[[-.012,0,.041],[-.008,0,.058],[-.006,0,.082],[.006,0,.082],[.008,0,.058],[.012,0,.041]],.00135,28,6);

  const ringBone=talk.h.bones[16];
  const band=new THREE.Mesh(new THREE.TorusGeometry(.0090,.0015,8,34),brass);
  band.position.set(0,0,-.014);ringBone.add(band);
  const handkerchief=group(torso,.118,.317,front(.118,.317)+.009);
  mesh(handkerchief,surface(8,6,(u,v)=>[(u-.5)*.073,.012*v*(.65+.35*Math.cos(9*u)),-.002*u+.002*v]),shirt);
  const fallenCrumbs=[];
  for(let i=0;i<4;i++){
    const piece=pebble(scene,shaving,breadCrumb,0,0,0,.0008+rand()*.0006,.0008,.00085);
    fallenCrumbs.push(piece);
  }

  // Ink transferred unevenly into the cloth, including the dry gap in the wine ring.
  const tableMap=kit.canvasTexture(1024,1024,(g,w,h)=>{
    g.fillStyle='#dfded7';g.fillRect(0,0,w,h);
    const toUV=(x,z)=>[(x-x0+.17)/(x1+.14-x0+.17)*w,(1-(z-z0+.14)/(z1+.18-z0+.14))*h];
    
    for(let i=0;i<620;i++){
      const a=rand()*TAU;if(a>4.1 && a<4.8)continue;
      const r=.0321+rand()*.0029,[x,y]=toUV(.120+r*Math.cos(a),.067+r*Math.sin(a));
      g.fillStyle='rgba(96,38,42,'+(.018+.07*Math.pow(.5+.5*Math.cos(a),.6))+')';g.fillRect(x,y,1+rand()*2.2,1+rand()*1.6);
    }
    for(const [x,z,r] of [[.151,.058,.002],[.097,.09,.0014],[.122,.036,.0037]]){
      const [px,py]=toUV(x,z);g.fillStyle='rgba(117,54,57,.22)';g.beginPath();g.ellipse(px,py,r*w,r*h*.87,0,0,TAU);g.fill();
    }
    // Shallow refracted light and tinted extinction on the linen, opposite the single flame.
    for(const [x,z,r] of [[.157,.216,.036],[.203,-.138,.034],[.409,-.205,.048]]){
      const theta=Math.atan2(z-lamp.z,x-lamp.x),[px,py]=toUV(x+.042*Math.cos(theta),z+.042*Math.sin(theta));
      g.save();g.translate(px,py);g.rotate(-theta);g.scale(1,.36);
      let caustic=g.createRadialGradient(0,0,0,0,0,r*w*2.1);
      caustic.addColorStop(0,'rgba(116,45,53,.39)');caustic.addColorStop(.50,'rgba(125,51,51,.23)');caustic.addColorStop(1,'rgba(125,73,65,0)');
      g.fillStyle=caustic;g.fillRect(-r*w*2.1,-r*w*2.1,r*w*4.2,r*w*4.2);
      caustic=g.createRadialGradient(14,0,0,14,0,r*w*1.55);caustic.addColorStop(0,'rgba(231,130,73,.05)');caustic.addColorStop(.79,'rgba(246,155,83,.25)');caustic.addColorStop(.89,'rgba(255,221,142,.42)');caustic.addColorStop(1,'rgba(255,219,143,0)');
      g.fillStyle=caustic;g.fillRect(14-r*w*1.55,-r*w*1.55,r*w*3.1,r*w*3.1);g.restore();
    }

    kit.stampGrain(g,w,h,{seed:719,count:520,tile:128,light:'rgba(255,250,240,.072)',dark:'rgba(126,111,95,.046)',minW:1,maxW:1.2,minH:1,maxH:3});
    for(const offset of [.015,.018,.026,.028]){const [x]=toUV(x0+offset,0);g.fillStyle='rgba(163,149,125,.19)';g.fillRect(x,0,1.2,h);}
  });
  linen.map=tableMap;
  // Twisted straw lacings and the small oval paper seal of the house wine.
  for(let j=0;j<4;j++){
    const pts=[];for(let i=0;i<=56;i++){const a=i/56*TAU,y=.083+j*.0026+.0013*Math.sin(a*4+.8);const r=flaskRadius(y)+.0031+.0006*Math.cos(32*a+j*Math.PI);pts.push([Math.sin(a)*r,y,Math.cos(a)*r]);}
    mesh(bottle,colorGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),56,.0013,4,false),wickerHex[j%2?1:2]),wickerMat);
  }
  const paperSeal=kit.canvasTexture(384,384,(g,w,h)=>{
    g.clearRect(0,0,w,h);const oval=(rx,ry,c)=>{g.beginPath();g.ellipse(192,190,rx,ry,0,0,TAU);g.fillStyle=c;g.fill();};
    oval(181,166,'#a89973');oval(177,162,'#473626');oval(173,158,'#d4bf8f');oval(166,151,'#9c7651');oval(163,148,'#d2bc89');
    g.fillStyle='#5d332b';g.textAlign='center';g.font='bold 37px Georgia';g.fillText('CHIANTI',192,219);
    g.font='14px Georgia';g.fillText('VINO ROSSO DI TOSCANA',192,246);g.font='italic 18px Georgia';g.fillText('Casa della Vite',192,124);
    g.strokeStyle='#785b38';g.lineWidth=3;g.beginPath();g.moveTo(192,168);g.quadraticCurveTo(207,155,204,135);g.stroke();
    for(let i=0;i<10;i++){const row=Math.floor((Math.sqrt(8*i+1)-1)/2),col=i-row*(row+1)/2;g.fillStyle=i%2?'#625132':'#715539';g.beginPath();g.arc(192+9*(col-row*.5),167-row*8,5,0,TAU);g.fill();}
    g.save();g.beginPath();g.ellipse(192,190,173,157,0,0,TAU);g.clip();
    kit.stampGrain(g,w,h,{seed:881,count:220,tile:128,light:'rgba(245,232,200,.06)',dark:'rgba(103,78,57,.12)',minW:1,maxW:3.2,minH:1,maxH:1.2});
    g.restore();
  });
  await yieldFrame?.();
  const label=mat('#eee1ca',.90,{map:paperSeal,transparent:true,alphaTest:.45});
  const seal=mesh(bottle,surface(36,12,(u,v)=>{const a=-.34+(u-.5)*1.11,y=.029+.042*v,r=flaskRadius(y)+.0034;return [Math.sin(a)*r,y,Math.cos(a)*r];},true),label);
  seal.renderOrder=2;

  const dots=[];
  const backdrop = (color,power=1) => new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(power)});
  const frameWood = kit.woodMaterial(renderer,{color:'#34271d',repeat:[1.2,1],gloss:.62});
  function wallBoard(material,w,h,x,y,z,depth=.021) {
    return bevel(room,material,w,h,depth,Math.min(.004,depth*.18),x,y,z);
  }
  const plaster=mat('#665949',.97);
  wallBoard(plaster,5.9,1.8,0,.83,-2.13);
  for(let i=-6;i<8;i++){
    const x=i*.38;wallBoard(wood,.364,.79,x,-.24,-2.095);
    wallBoard(frameWood,.292,.655,x,-.24,-2.079);
    wallBoard(wood,.269,.626,x,-.24,-2.063);
  }
  wallBoard(frameWood,6,.036,0,.159,-2.07);
  wallBoard(wood,6,.019,0,.187,-2.061);
  // Framed silver prints; roofs mirror into the Arno, snowy ridges and a line of cypresses.
  function print(seed) {
    const rr=rng(seed);
    return kit.canvasTexture(192,144,(g,w,h)=>{
      const gray=v=>'rgb('+[v,v*.97,v*.92].map(Math.round).join(',')+')';
      const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,gray(110));sky.addColorStop(.55,gray(186));sky.addColorStop(1,gray(64));g.fillStyle=sky;g.fillRect(0,0,w,h);
      for(let k=0;k<3;k++){
        g.fillStyle=gray(109-k*24);g.beginPath();g.moveTo(0,104);
        for(let i=0;i<=w;i+=3)g.lineTo(i,52+9*k+8*Math.sin(i/29+seed+2*k)+rr()*4);
        g.lineTo(w,h);g.lineTo(0,h);g.fill();
      }
      const horizon=83+rr()*10;
      for(let i=0;i<29;i++){
        const x=rr()*w,hh=4+rr()*13,ww=3+rr()*10;
        if(seed%2){g.fillStyle=gray(125+rr()*40);g.fillRect(x,horizon-hh,ww,hh);g.fillStyle=gray(50+rr()*30);g.fillRect(x-1,horizon-hh-2,ww+2,2.1);}
        else{g.fillStyle=gray(29+rr()*24);g.beginPath();g.ellipse(x,horizon-hh/2,ww*.21,hh,0,0,TAU);g.fill();}
      }
      kit.stampGrain(g,w,h,{seed:seed*97,count:360,tile:96,light:'rgba(237,230,209,.08)',dark:'rgba(18,17,16,.09)',minW:.4,maxW:2.4,minH:1,maxH:1});
    });
  }
  for(const [x,y,w,h,seed] of [[-.65,.40,.31,.23,7],[-.36,.36,.19,.24,8],[-.59,.72,.40,.25,13],[-.08,.46,.255,.18,11],[.22,.40,.24,.33,6],[.52,.43,.26,.22,10],[.79,.38,.19,.24,17],[1.08,.45,.26,.22,9]]){
    const f=group(room,x,y,-2.02);f.rotation.z=(rand()-.5)*.045;
    bevel(f,frameWood,w+.039,h+.039,.032,.006,0,0,0);
    bevel(f,brass,w+.009,h+.009,.006,.0012,0,0,.021);
    const mount=mat('#9a876e',.91);bevel(f,mount,w,h,.004,.001,0,0,.0255);
    const photo=mat('#aca398',.65,{map:print(seed)});
    mesh(f,new THREE.PlaneGeometry(w*.85,h*.82),photo,0,0,.028);
  }
  // Street outside the sash. The café curtain breaks up the street light at the bottom.
  const pane=kit.canvasTexture(512,384,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,h*.78);grad.addColorStop(0,'#182d3a');grad.addColorStop(.44,'#426177');grad.addColorStop(.68,'#233642');grad.addColorStop(1,'#101821');g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let i=0;i<17;i++){const x=rand()*w,y=rand()*h*.63;g.fillStyle='rgba(6,15,22,.28)';g.fillRect(x,y,18+rand()*45,h-y);}
    for(let i=0;i<1200;i++){g.fillStyle='rgba(160,182,191,'+(rand()*.05)+')';g.fillRect(rand()*w,rand()*h,.5,2+rand()*14);}
    const red=g.createRadialGradient(304,177,3,304,177,31);red.addColorStop(0,'#c7655e');red.addColorStop(.25,'#713c47');red.addColorStop(1,'rgba(65,32,45,0)');g.fillStyle=red;g.fillRect(258,130,91,94);
  });
  const window=group(room,-.84,.325,-1.94);
  mesh(window,new THREE.PlaneGeometry(.93,.78),new THREE.MeshBasicMaterial({map:pane,color:'#dce6ee'}));
  for(const x of [-.474,-.14,.173,.474])bevel(window,frameWood,.023,.82,.035,.003,x,0,.016);
  for(const y of [-.394,.09,.394])bevel(window,frameWood,.96,.021,.035,.003,0,y,.016);
  const curtain=kit.clothMaterial(renderer,{color:'#858b84',repeat:9,sheen:.15});curtain.side=THREE.DoubleSide;
  mesh(window,surface(78,12,(u,v)=>[(u-.5)*.93,-.40+v*(.238+.009*Math.sin(20*u)),.055+.014*Math.cos(u*TAU*18)] ,true),curtain);
  // A second booth beyond the end of ours; light passes under the pendant onto its table.
  const remoteTable=group(room,-.71,-.073,-1.28);
  bevel(remoteTable,wood,.64,.039,.62,.009,0,0,0);
  const ivory=mat('#867967',.95);
  mesh(remoteTable,surface(39,26,(u,v)=>{const x=(u-.5)*.79,z=(v-.5)*.73;return [clamp(x,-.324,.324)+.01*Math.sin(z*36),.021-Math.hypot(Math.max(0,Math.abs(x)-.324),Math.max(0,Math.abs(z)-.304)),clamp(z,-.304,.304)];}),ivory).material.side=THREE.DoubleSide;
  const remoteCandle=group(remoteTable,.12,.022,-.025);
  lathe(remoteCandle,brass,[[.019,0],[.021,.003],[.014,.006],[.007,.012],[.006,.044],[.011,.049],[.01,.055]],28);
  lathe(remoteCandle,wax,[[.006,.05],[.007,.11],[.004,.117],[0,.115]],20);
  dots.push({position:[-.59,.070,-1.305],color:'#ffc88b',power:1.15,size:.007});
  // Kitchen pass, timber surround and two shelves of green glass against the warm opening.
  const pass=group(room,1.32,.32,-1.99);
  bevel(pass,frameWood,.85,.36,.055,.009,0,0,0);
  bevel(pass,backdrop('#a36d45',.9),.766,.258,.024,.005,0,0,.036);
  bevel(pass,backdrop('#f0bd7f',1.4),.758,.037,.021,.003,0,.089,.054);
  for(const z of [-1.74,-1.98]){
    const shelf=group(room,z< -1.9?.76:1.25,z< -1.9?.22:.095,z);
    bevel(shelf,wood,.85,.027,.17,.004,0,0,0);
    const bottles=kit.lathe([[.030,0],[.033,.005],[.033,.122],[.031,.144],[.021,.159],[.010,.168],[.009,.219],[.011,.225],[.011,.23],[0,.23]],28);
    for(let i=0;i<9;i++){
      const x=-.37+i*.087+(rand()-.5)*.022,h=.69+rand()*.43;
      const b=mesh(shelf,bottles,bottleGreen,x,.013,-.01+rand()*.03);b.scale.set(h,h,h);
      if(i%3) dots.push({position:[shelf.position.x+x-.008,shelf.position.y+.013+h*.153,z+.030],color:i%2?'#d09c6b':'#e6cd95',power:.17+rand()*.3,size:.0022+rand()*.003});
    }
  }
  const shadeMat=phys('#866944',.48,{emissive:'#b5743b',emissiveIntensity:.21});
  for(const [x,y,z,r] of [[-.53,.436,-1.52,.048],[.85,.54,-1.57,.11],[1.44,.49,-1.83,.08]]){
    const shade=group(room,x,y,z);
    lathe(shade,shadeMat,[[r,0],[r+.002,.004],[r*.96,.013],[r*.80,.029],[r*.62,.041],[r*.36,.054],[r*.20,.057],[r*.16,.067],[.006,.068]],48);
    ring(shade,brass,r,.002,0,48);
    lathe(shade,backdrop('#edb075',2.1),[[0,.005],[r*.95,.003],[r,.002]],48);
    tube(shade,black,[[0,.066,0],[0,.24,0],[.003,.61,0]],.002,8);
    dots.push({position:[x,y-.002,z],color:'#ffce8e',power:1,size:.013});
  }
  const roomLight=new THREE.PointLight('#e7b790',.44,3,2);roomLight.position.set(-.48,.59,-1.36);scene.add(roomLight);
  const passLight=new THREE.PointLight('#f4ba80',1.05,2,2);passLight.position.set(1.26,.55,-1.62);scene.add(passLight);
  const tackGeo=new THREE.SphereGeometry(1,10,6);
  for(let i=0;i<53;i++)pebble(room,tackGeo,brass,-.206+i*.049,.264,-.845,.0038,.0038,.0022);

  // Bent beech chairs hide part of the neighbouring table as it falls into shadow.
  function bentwood(x,y,z,yaw,scale){
    const c=group(room,x,y,z);c.rotation.y=yaw;c.scale.setScalar(scale);
    const seat=lathe(c,frameWood,[[0,-.012],[.176,-.012],[.183,-.006],[.185,.002],[.18,.011],[.16,.014],[0,.011]],48);
    seat.scale.z=.88;
    for(const side of [-1,1]){
      tube(c,frameWood,[[side*.123,-.43,.116],[side*.122,-.22,.105],[side*.118,.003,.097]],.012,13,7);
      tube(c,frameWood,[[side*.139,-.43,-.137],[side*.126,-.21,-.099],[side*.14,.056,-.108],[side*.168,.226,-.13],[side*.158,.347,-.145],[side*.105,.399,-.142],[0,.414,-.14]],.0125,31,8);
    }
    tube(c,wood,[[-.106,.047,-.108],[-.074,.139,-.12],[-.093,.256,-.132],[-.082,.318,-.14],[0,.349,-.142],[.088,.315,-.138],[.092,.243,-.130],[.071,.141,-.117],[.106,.047,-.105]],.0085,42,7);
  }
  bentwood(-.62,-.39,-.91,2.68,.97);bentwood(-1.08,-.399,-1.46,.72,1);
  const remotePlate=lathe(remoteTable,ivory,[[0,.024],[.092,.024],[.107,.03],[.109,.033],[.099,.033],[.083,.027],[0,.027]],40);
  remotePlate.position.set(-.118,0,-.041);
  const distantGlass=group(remoteTable,-.14,.023,.103);
  const clear=lathe(distantGlass,glassMat,glassProfile,28);clear.scale.setScalar(.82);clear.renderOrder=5;
  const nextTable=group(room,1.37,-.061,-1.52);
  bevel(nextTable,frameWood,.55,.031,.43,.01,0,0,0);
  lathe(nextTable,brass,[[.018,.016],[.019,.02],[.022,.053],[.021,.056],[.018,.056],[.015,.019]],26);
  dots.push({position:[1.37,-.001,-1.52],color:'#ffc27e',power:.78,size:.006});
  // Haze at the kitchen shelf breaks into small bottle reflections between the diner and the jamb.
  for(const [x,y,p] of [[1.17,.36,.38],[1.25,.38,.21],[1.53,.34,.51],[1.62,.40,.29],[1.64,.35,.24]]){
    dots.push({position:[x,y,-1.85],color:'#ffd3a1',power:p,size:.0048});
  }

  const practicals=kit.bokehPoints(dots,look);scene.add(practicals);
  scene.add(aoField.build());
  kit.mergeStatic(room);kit.mergeStatic(set);kit.mergeStatic(torso);
  const viewDir=V(),focusAt=V(),target=V(),trattoriaPivot=V();
  const diagnostic=new URLSearchParams(globalThis.location?.search||'').has('contacts');
  const misses={};
  const up=V(0,1,0), sleeveBasis=new THREE.Matrix4(),counter=new THREE.Quaternion(),sleeveQ=new THREE.Quaternion();
  function pinElbow(actor,elbow,length){
    const root=actor.h.root;
    sleeveBasis.lookAt(elbow,root.position,up);
    actor.sleeve.quaternion.copy(counter.copy(root.quaternion).invert()).multiply(sleeveQ.setFromRotationMatrix(sleeveBasis));
    actor.sleeve.scale.z=root.position.distanceTo(elbow)/length;
  }
  const padAt=(h,f,out)=>{
    const i={thumb:4,index:9,middle:14,ring:19,pinky:24}[f];
    return out.copy(h.bones[i].position).add(target.set(0,f==='thumb'?-.0078:-.0064,-.004)).applyMatrix4(h.bones[i-1].matrixWorld);
  };
  const breadCenter=V(-.092,.064,-.196), breadTarget=V(),openPad=V();
  torn.updateWorldMatrix(true,true);
  const breadPads=[['thumb',.014,0,-.001],['index',-.013,.004,0],['middle',-.008,-.004,.014]].map(([f,x,y,z])=>{
    const dir=V(x,y,z).normalize();
    const ray=new THREE.Raycaster(dir.clone().multiplyScalar(.05),dir.negate());
    return [f,ray.intersectObject(torn,true)[0].point];
  });
  const beat=(t,a,b)=>ease((t-a)/(b-a));
  function animateHands(t) {
    torso.rotation.set(.016+.004*drift(t*.8,4),-.19+.009*drift(t*.77,9),-.027+.004*drift(t,5));
    const yaw=.10*Math.sin(t*.56)+.038*drift(t,3);
    held.rotation.y=yaw;
    // Left hand gracefully holds wine glass stem; ring & pinky curl neatly into palm (zero foot/bowl/plate/table clip).
    grip.h.root.position.set(held.position.x+.056+.002*Math.sin(yaw),.069+.001*drift(t,6),held.position.z-.103);
    grip.h.root.rotation.set(.06,3.037+.15*yaw,.42,'YXZ');
    grip.h.cup=.34;grip.h.curl(.42);
    grip.h.set('ring',{a:1.12,b:1.38,c:.90,s:.08});
    grip.h.set('pinky',{a:1.22,b:1.45,c:.94,s:.12});
    grip.h.set('thumb',{a:.12,b:.42,c:.25,s:.35});grip.h.apply();grip.h.root.updateMatrixWorld(true);
    for(const [f,theta,y] of [['thumb',-1.4,.048],['index',1.7,.044],['middle',2.9,.036]]) {
      target.set(held.position.x+.0032*Math.sin(theta+yaw),held.position.y+y,held.position.z+.0032*Math.cos(theta+yaw));
      misses[f]=grip.h.reach(f,target,{pad:1,iterations:15});
    }
    grip.h.apply();
    pinElbow(grip,elbows[1],.27);
    const gesture=beat(t,.4,2.7)-beat(t,4.3,6.4)+.48*(beat(t,6.1,7.2)-beat(t,7.7,9.1));
    const arrive=beat(t,7.6,10.9),pinch=beat(t,10.65,11.7)-beat(t,17.8,18.9);
    const tug=beat(t,11.8,12.5),lift=beat(t,12.35,14.25)-beat(t,15.0,17.65);
    const rest=beat(t,17.8,20.5);
    foodAction.position.copy(breadCenter);
    foodAction.position.x+=.010*tug+.006*lift;foodAction.position.z+=.014*tug-.006*lift;foodAction.position.y+=.006*tug+.036*lift-.016*beat(t,15.8,17.65);
    foodAction.rotation.set(.15*lift,.32*lift+.14*tug,-.12*lift);foodAction.updateMatrixWorld(true);
    for(const [i,crumb] of fallenCrumbs.entries()){
      const fall=clamp((t-12.11-i*.084)/(.19+.018*i));
      crumb.visible=fall>0;
      crumb.position.set(breadCenter.x+.007+.0024*i+.010*fall,breadCenter.y-.004+.006*Math.sin(Math.PI*fall)-.023*fall*fall,breadCenter.z+.007+.0015*i+.011*fall);
    }

    // Right hand clears bread basket rim with smooth vertical arcs when gesturing, pinching bread cleanly from above, and resting on open linen.
    const wrist=talk.h.root.position;
    wrist.set(-.052+.018*gesture+drift(t,2)*.002,.152+.032*gesture+drift(t,1)*.004,-.318+.020*gesture);
    wrist.lerp(target.copy(foodAction.position).add(breadTarget.set(-.036,.032,-.112)),arrive);
    wrist.y += .042 * Math.sin(Math.PI * arrive);
    wrist.lerp(target.set(.014,.044,-.206),rest);
    wrist.y += .052 * Math.sin(Math.PI * rest);
    talk.h.root.rotation.set(
      lerp(-.14+.26*gesture,.02,arrive)*(1-rest)+.14*rest,
      lerp(3.26-.25*gesture,3.16,arrive)*(1-rest)+2.68*rest,
      lerp(-.48-.52*gesture,-.58,arrive)*(1-rest)-.08*rest,'YXZ'
    );
    pinElbow(talk,elbows[0],.26);
    talk.h.cup=.24;talk.h.curl(lerp(.20+.12*pinch,.14,rest),{spread:.55-.40*pinch});
    talk.h.set('index',{a:.18-.14*gesture-.06*rest,b:.36-.15*gesture-.14*rest,c:.18-.05*rest});
    talk.h.set('pinky',{a:.32+.92*pinch-.12*rest,b:.48+1.06*pinch-.16*rest,c:.24+.72*pinch-.06*rest});
    talk.h.set('ring',{a:.30+.88*pinch-.12*rest,b:.44+1.02*pinch-.16*rest,c:.22+.68*pinch-.06*rest});
    talk.h.set('thumb',{a:.095-.18*gesture,b:.28,c:.16,s:.18+.22*gesture});
    talk.h.apply();talk.h.root.updateMatrixWorld(true);
    for(const [f,localPad] of breadPads){
      delete misses['bread-'+f];
      if(pinch<=0)continue;
      breadTarget.copy(localPad).applyMatrix4(foodAction.matrixWorld);
      padAt(talk.h,f,openPad).lerp(breadTarget,pinch);
      const miss=talk.h.reach(f,openPad,{pad:1,iterations:15});
      if(pinch>.999)misses['bread-'+f]=miss;
    }
    talk.h.apply();
    if(diagnostic)for(const f of H.FINGERS)delete misses['rest-'+f];
    if(rest>0){
      talk.h.root.updateMatrixWorld(true);
      for(const f of H.FINGERS){
        padAt(talk.h,f,openPad);
        const x=lerp(openPad.x,wrist.x,.14),z=lerp(openPad.z,wrist.z,.14);
        const liftY = f==='thumb' ? .0085 : .0045;
        openPad.lerp(target.set(x,linenHeight(x,z)+liftY,z),rest);
        const miss=talk.h.reach(f,openPad,{pad:1,iterations:15});
        if(rest>.999)misses['rest-'+f]=miss;
      }
      talk.h.apply();
    }
    // Foreground hand resting naturally on top of the linen beside ownGlass (all 5 fingertips cleanly above tablecloth).
    ours.h.root.position.copy(ownGlass.position).add(target.set(.094,.0415+.0006*drift(t,4),.151));
    ours.h.root.rotation.set(.16,.5140,-.045,'YXZ');
    ours.h.cup=.16;ours.h.curl(.19,{spread:.16});
    ours.h.set('thumb',{a:-.18,b:.18,c:.10,s:.28});
    ours.h.set('pinky',{a:.14,b:.22,c:.12,s:-.10});
    ours.h.apply();ours.h.root.updateMatrixWorld(true);
    const tap=.0038*(beat(t,3.3,3.57)-beat(t,3.62,3.87)+beat(t,18.8,19.14)-beat(t,19.20,19.49));
    for(const [f,x,y,z] of [['thumb',.018,.010,.064],['index',.006,.0065,.026],['middle',.023,.0065,.021],['ring',.038,0,.024],['pinky',.056,0,.042]]){
      target.set(x,y,z).add(ownGlass.position);
      if(f==='ring')target.y=linenHeight(target.x,target.z)+.0045+tap;
      else if(f==='pinky')target.y=linenHeight(target.x,target.z)+.0055;
      else if(f==='thumb')target.y=linenHeight(target.x,target.z)+.0085;
      misses['near-'+f]=ours.h.reach(f,target,{pad:1,iterations:15});
    }
    ours.h.apply();
    if(diagnostic)globalThis.__trattoriaMiss=Object.fromEntries(Object.entries(misses).map(([k,v])=>[k,Number((v*1000).toFixed(2))]));
  }
  if(diagnostic)globalThis.__trattoriaProbe=t=>{animateHands(t);return {...misses};};
  shade.shadow.autoUpdate=false; shade.shadow.needsUpdate=true;
  return {scene,camera,look,
    update(t,dt,view) {
      const p=t/meta.duration;
      const fov=lerp(34.3,30.4,kit.smooth(1.65,2.38,view.aspect));
      if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
      camera.position.set(-.357+.050*p+drift(t*.58,1)*.002,.384-.019*p+drift(t*.65,2)*.0015,.932-.060*p+drift(t*.6,3)*.002);
      trattoriaPivot.set(-.074+.013*p,.120-.004*p,-.145);
      camera.lookAt(trattoriaPivot);
      camera.rotateZ(.015+drift(t*.45,5)*.0024);
      kit.applyLookParallax(camera,view.pointer,{pivot:trattoriaPivot,yaw:.11,pitch:.062,shiftX:.055,shiftY:.025,roll:.014,minY:.16});
      animateHands(t);
      const flicker=1+.045*Math.sin(5.4*t)+.028*Math.sin(11.8*t+.5)+.055*drift(t*2.7,8);
      key.intensity=.235*flicker;shade.intensity=.31*flicker;clothBounce.intensity=.030*flicker;
      flame.scale.set(1/flicker,flicker,1);flame.rotation.z=.08*drift(t*3,9);flameMat.uniforms.strength.value=flicker;
      camera.getWorldDirection(viewDir);
      focusAt.copy(lamp).lerp(target.set(held.position.x,.06,held.position.z),ease((t-1.3)/9.3));
      look.focus=focusAt.sub(camera.position).dot(viewDir);
      practicals.userData.tick(t,view.height);
    },
    dispose(){
      for(const actor of [grip,talk,ours])actor.h.dispose();
      scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
      if(diagnostic){delete globalThis.__trattoriaProbe;delete globalThis.__trattoriaMiss;}
      env.dispose();shade.shadow.dispose();
    }
  };
}
