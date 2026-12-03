// 直播厅 — the seconds between a bet and a call. Y = 0 is the cloth; camera bodies
// are built looking along local +Z, with the front element at their origin.
export const meta = { id: 'broadcast', name: '直播厅', duration: 20 };

export async function create({ THREE, kit, renderer, LOOK, hand: H, loadHand, asset, yieldFrame }) {
  const { drift, smooth, lerp } = kit;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const TAU = 2 * Math.PI, rand = kit.rng(507);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(43, 1.6, .032, 30);
  const look = { ...LOOK, ghost: [0, 0, 0], aperture: .024, maxBlur: .034, contrast: .27, vignette: .46, saturation: .92 };
  scene.background = new THREE.Color('#070e15');
  scene.fog = new THREE.FogExp2('#152737', .085);
  const env = kit.makeEnvironment(renderer, [
    { position: [-2.2, 2, 1.0], size: [.68, 1.5], color: '#aac5d5', intensity: 6 },
    { position: [2.2, 1.7, -1.3], size: [.36, 2.6], color: '#c3e4f0', intensity: 7.3 },
    { position: [.1, 1.6, 1], size: [.65, .52], color: '#ffd2a3', intensity: 3.3 },
  ]);
  scene.environment = env;
  scene.environmentIntensity = .55;

  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g;
  };
  const scenery = group(scene), jib = group(scene);
  const part = (parent, geo, material, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m;
  };
  // Constant topology across extruded cases keeps their bevels instanceable.
  const caseGeo = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3);
  {
    const p = caseGeo.attributes.position, n = caseGeo.attributes.normal;
    const v = V(), c = V(), norm = V();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      for (const a of ['x', 'y', 'z']) if (Math.abs(v[a]) < .4) v[a] = Math.sign(v[a]) * .455;
      c.copy(v).clampScalar(-.455, .455);
      norm.subVectors(v, c).normalize(); v.copy(c).addScaledVector(norm, .045);
      p.setXYZ(i, v.x, v.y, v.z); n.setXYZ(i, norm.x, norm.y, norm.z);
    }
  }
  const cylinder = kit.lathe([[0,-.5],[.92,-.5],[1,-.45],[1,.45],[.92,.5],[0,.5]], 32);
  const pipe = new THREE.CylinderGeometry(1, 1, 1, 10);
  const stitchGeo = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true);
  const torus = new THREE.TorusGeometry(1, .035, 6, 48);
  const ball = new THREE.SphereGeometry(1, 24, 14);
  const plane = new THREE.PlaneGeometry(1, 1);
  const box = (p,m,x,y,z,w,h,d) => part(p,caseGeo,m,x,y,z,w,h,d);
  const drum = (p,m,x,y,z,r,h) => part(p,cylinder,m,x,y,z,r,h,r);
  const barrel = (p,m,x,y,z,r,d) => { const o = drum(p,m,x,y,z,r,d); o.rotation.x = Math.PI / 2; return o; };
  const ring = (p,m,x,y,z,r) => part(p,torus,m,x,y,z,r,r,r);
  const rod = (p,m,a,b,r) => {
    const start = V(...a), end = V(...b), delta = end.clone().sub(start);
    const mid = start.addScaledVector(delta, .5);
    const o = part(p,pipe,m,mid.x,mid.y,mid.z,r,delta.length(),r);
    o.quaternion.setFromUnitVectors(V(0,1,0), delta.normalize()); return o;
  };
  const cord = (p,m,pts,r,n = 18) => part(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => V(...a))),n,r,6,false),m,0,0,0);
  const powder = kit.bake(renderer, { size: 256, body: 'vec4 bake(vec2 uv) { float d = .55 + fbm(uv, 27.) * .36 + .08 * vnoise(uv*180.,180.); return vec4(vec3(d),1.); }' });
  const lacquer=kit.bake(renderer,{size:512,body:`
    vec4 bake(vec2 uv){
      float wear=fbm(uv,7.)*.27 + vnoise(uv*220.,220.)*.12;
      float rub=smoothstep(.82,.94,vnoise(uv*vec2(29.,320.),32.))*.08;
      return vec4(vec3(.62+wear+rub),1.);
    }`});
  const finish = (color, roughness, metalness = .12) => new THREE.MeshStandardMaterial({ color, roughness, metalness, map:lacquer, roughnessMap: powder });
  const enamel = finish('#343942', .61, .54), rubber = finish('#14161b', .91), dark = finish('#262a33', .73), steel = kit.metalMaterial(renderer, { color: '#98a4aa', roughness: .39, repeat: 2 });
  const alloy = finish('#525c62', .65, .72), black = finish('#0a0d12', .92), brass = finish('#a79157', .48, .78);
  const basic = (hex, power = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power) });
  const fresnelMap=kit.bake(renderer,{size:256,body:`
    vec4 bake(vec2 uv) {
      vec2 p=2.*uv-1.;float r=length(p);
      float grooves=smoothstep(.06,.57,fract(r*17.5));
      float ribs=mix(.45,1.,grooves);
      float hot=exp(-dot(p-vec2(-.19,.18),p-vec2(-.19,.18))*2.2);
      float wire=.78+.22*smoothstep(.0,.16,min(abs(fract(uv.x*17.)-.5),abs(fract(uv.y*17.)-.5)));
      return vec4(vec3((.10+hot*.87)*ribs*wire),1.);
    }`});
  const cold=new THREE.MeshBasicMaterial({map:fresnelMap,color:new THREE.Color(4.0,6.4,8.1)});
  const isUnder = (node, anc) => { for (let c = node; c; c = c.parent) if (c === anc) return true; return false; };

  // Nested lens groups have their own reflections of the overhead lamp bank. The
  // clear aperture is a dark well; only a small part of either coating returns light.
  const optical = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.fog), fog: true,
    vertexShader: `
      varying vec2 vP; varying vec3 vEye; varying vec2 vBank;
      #include <fog_pars_vertex>
      void main() {
        vP = uv*2.-1.;
        mat4 m = modelViewMatrix;
        #ifdef USE_INSTANCING
          m *= instanceMatrix;
        #endif
        vec4 mvPosition = m * vec4(position,1.);
        vBank=vec2(normalize(m[2].xyz).x,normalize(m[2].xyz).y);
        vec3 eye = normalize(-mvPosition.xyz);
        vEye = vec3(dot(eye,normalize(m[0].xyz)),dot(eye,normalize(m[1].xyz)),dot(eye,normalize(m[2].xyz)));
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      varying vec2 vP; varying vec3 vEye; varying vec2 vBank;
      #include <fog_pars_fragment>
      float streak(vec2 p, vec2 a, vec2 size) {
        vec2 d = abs(p-a)-size;
        return exp(-length(max(d,0.))*62.) * (.65+.35*smoothstep(.02,-.02,max(d.x,d.y)));
      }
      void main() {
        vec2 p=vP, k=p+vEye.xy*.38, bank=vBank*1.6;
        float r=length(p), theta=atan(k.y,k.x);
        vec2 back=k+vec2(-.13,.14)+bank*.17;
        float rb=length(back), aperture=rb*cos(mod(atan(back.y,back.x)+.449,.898)-.449);
        vec3 col=vec3(.004,.006,.009);
        float blade=smoothstep(.27,.29,aperture)*(1.-smoothstep(.40,.55,rb));
        col+=vec3(.021,.031,.033)*blade*(.6+.4*cos(7.*theta+9.*rb));
        col+=vec3(.036,.055,.049)*exp(-abs(rb-.45)*37.)*smoothstep(-.4,.6,-k.y);
        col+=vec3(.048,.027,.067)*exp(-abs(length(k+bank*.18)-.79)*39.)*(.5-.43*k.x);
        col+=vec3(.048,.10,.12)*exp(-abs(r-.935)*75.)*(.5+.45*k.y);
        col+=vec3(.025,.034,.044)*smoothstep(.82,1.,r)*(.7+.3*cos(148.*r));
        // Opposite sides of the studio appear at different magnifications in
        // the front crown, the rear group and the little relay lens.
        vec2 q=k*(.62+.43*r*r)+bank*.63; q.y+=(.16+bank.x*.47)*q.x-.18*q.x*q.x;
        col+=vec3(.05,.069,.092)*exp(-abs(length(k+vec2(.13,-.08))-.64)*24.)*smoothstep(.09,.86,-p.x);
        col+=vec3(.071,.048,.084)*exp(-abs(length(k-vec2(.05,.09))-.74)*32.)*(.28+.65*smoothstep(-.3,.8,p.x));
        col+=vec3(.042,.071,.10)*exp(-abs(q.y+.30)*9.)*smoothstep(.8,-.6,q.x);
        for(int i=0;i<5;i++){
          float n=float(i), x=-.61+.245*n, y=.22+.10*x-.20*x*x;
          vec2 d=(q-vec2(x,y))/vec2(.055+.008*n,.044+.005*n);
          d.x-=.53*d.y;
          float lamp=1.-smoothstep(.22,1.,dot(d,d));
          vec3 coat=mix(vec3(.42,.65,.67),vec3(.57,.58,.21),n*.22);
          col+=coat*lamp*(.81+.58*cos(n*1.7));
          vec2 led=(q-vec2(x,y)*.73-vec2(-.03,.048))/vec2(.029,.018);
          col+=vec3(.26,.40,.41)*exp(-dot(led,led));
          col+=vec3(.10,.15,.18)*exp(-dot(d,d)*.14);
          vec2 deep=(q+vec2(.01,.12)-vec2(x,y)*.53)/vec2(.021,.014);
          col+=vec3(.23,.30,.21)*exp(-dot(deep,deep));
        }
        vec2 strip=q; strip.x+=.38*strip.y;
        col+=streak(strip,vec2(-.48,.45),vec2(.122,.015))*vec3(.30,.46,.50);
        col+=streak(q,vec2(.30,-.21),vec2(.046,.012))*vec3(.44,.20,.062);
        col+=vec3(.08,.031,.084)*exp(-length((q+vec2(.79,-.10))*vec2(8.,2.9)));
        gl_FragColor=vec4(col,1.);
        #include <fog_fragment>
      }`
  });
  const disc = new THREE.CircleGeometry(1,64);
  // Sagitta of the front crown, with the retaining ring standing proud of it.
  const crown=kit.lathe([[0,.107],[.18,.104],[.38,.096],[.58,.08],[.77,.059],[.91,.035],[1,.014]],64);
  crown.rotateX(Math.PI/2);
  const cp=crown.attributes.position, cuv=crown.attributes.uv;
  for(let i=0;i<cp.count;i++)cuv.setXY(i,.5+.5*cp.getX(i),.5+.5*cp.getY(i));
  optical.side=THREE.DoubleSide;
  const tallyCover=kit.canvasTexture(128,48,(g,w,h)=>{
    const gel=g.createRadialGradient(w*.49,h*.46,5,w*.48,h*.5,w*.61);
    gel.addColorStop(0,'#fff');gel.addColorStop(.6,'#dfdacb');gel.addColorStop(1,'#514039');
    g.fillStyle=gel;g.fillRect(0,0,w,h);g.fillStyle='rgba(36,20,12,.22)';
    for(let x=0;x<w;x+=5)g.fillRect(x,0,1,h);
    g.fillStyle='rgba(255,255,255,.32)';g.fillRect(4,3,w-8,2);
  });
  const sceneryTallies = [], jibTallies = [];
  function eye(p,r) {
    barrel(p, rubber,0,0,-r*.38,r*1.16,r*.65);
    barrel(p, enamel,0,0,-r*.05,r*1.075,r*.16);
    part(p,crown,optical,0,0,r*.04,r,r,r);
    for(let i=0;i<5;i++) {const a=i*TAU/5+.27; barrel(p,alloy,Math.cos(a)*r*1.028,Math.sin(a)*r*1.028,r*.064,r*.018,r*.013);}
    ring(p,alloy,0,0,r*.04,r*1.055); ring(p,black,0,0,r*.085,r*.974);
  }
  function tally(p,x,y,z,w,on) {
    box(p,rubber,x,y,z-.006,w*1.23,w*.53,.023);
    if (isUnder(p, jib)) {
      const m = new THREE.MeshBasicMaterial({map:tallyCover});
      box(p,m,x,y,z+.004,w,w*.31,.009);
      jibTallies.push({ m, on });
    } else {
      const dummy = new THREE.Object3D();
      dummy.position.set(x,y,z+.004); dummy.scale.set(w,w*.31,.009);
      p.add(dummy);
      sceneryTallies.push({ dummy, on });
    }
  }
  function aim(x,y,z,parent = scenery) {
    const head = group(parent,x,y,z);
    head.lookAt(-.05,.27,.7); return head;
  }
  function shroud(p,w,h,d,spread) {
    // The rubber sunshade on a box zoom is a tapered octagon with a rolled lip.
    const contour = [[-.78,-1],[.78,-1],[1,-.73],[1,.73],[.78,1],[-.78,1],[-1,.73],[-1,-.73]];
    const pos=[], uv=[], ix=[];
    const sections=[[0,-.71,0],[.9,.28,0],[1,.31,.006],[1,.26,.012],[0,-.73,.012]];
    sections.forEach(([flare,depth,lip],j)=>{
      for(let i=0;i<=8;i++){
        const [x,y]=contour[i%8]; pos.push(x*(w/2+flare*spread+lip),y*(h/2+flare*spread+lip),d*(depth+.12*y*flare)); uv.push(i/8,j/4);
        if(j && i) {const v=j*9+i; ix.push(v-10,v-1,v-9,v-1,v,v-9);}
      }
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ix); g.computeVertexNormals(); part(p,g,hoodRubber,0,0,0);
  }
  const hoodRubber=finish('#323337',.88,.07); hoodRubber.side=THREE.DoubleSide;
  function faceplate(parent,x,y,z,w,h,draw) {
    const map=kit.canvasTexture(512,256,draw);
    return part(parent,plane,new THREE.MeshStandardMaterial({map, roughness:.71}),x,y,z,w,h,1);
  }
  const floorY = -.76;
  const tape=finish('#9d9565',.93), lead=finish('#2b3034',.83);

  const engraved=kit.canvasTexture(512,512,(g,w)=>{
    g.fillStyle='#13171a';g.fillRect(0,0,w,w);g.translate(w/2,w/2);
    for(let j=0;j<5;j++){
      g.strokeStyle=j%2?'#555b5a':'#24292c';g.lineWidth=1;g.beginPath();g.arc(0,0,210+j*8,0,TAU);g.stroke();
    }
    const inscription=(str,r,start)=>{
      g.textAlign='center';g.textBaseline='middle';g.font='bold 14px Helvetica';
      [...str].forEach((ch,j)=>{const a=start+j*.048;g.save();g.rotate(a);g.fillStyle='#a3a9a7';g.fillText(ch,0,-r);g.restore();});
    };
    inscription('BROADCAST ZOOM  9.3 - 820 mm',225,-1.21);inscription('1 : 1.8    JAPAN',225,1.88);
    for(let j=0;j<68;j++){const a=rand()*TAU,r=226+rand()*24;g.fillStyle='#6b6c67';g.fillRect(Math.cos(a)*r,Math.sin(a)*r,rand()*3,1);}
  });
  const barrelInk=new THREE.MeshStandardMaterial({map:engraved,roughness:.55,metalness:.28});
  const retainer=new THREE.RingGeometry(.850,1,80);
  function pedestal(x,y,z,scale,on,unit) {
    const p = aim(x,y,z); p.scale.setScalar(scale);
    // The close camera is on the player looking up. Camera one is waiting
    // for the hands; their lens axes meet at different heights in our seat.
    p.lookAt(unit===3?.24:-.11,unit===3?.64:.06,unit===3?.67:.10);
    box(p,enamel,0,0,-.29,.36,.275,.55);
    box(p,unit===3?dark:alloy,0,.002,-.07,.345,.259,.085);
    eye(p,.111); part(p,retainer,barrelInk,0,0,.010,.13,.13,1);
    shroud(p,.32,.245,unit===1?.36:.24,unit===1?.069:.032);
    if(unit===1){
      const splitter=kit.glassMaterial({tint:'#7b9fa7',opacity:.065});
      const apron=group(p,0,-.13,-.17);
      for(const side of [-1,1]) {
        const skirt=box(apron,hoodRubber,side*.19,.055,.063,.045,.19,.30);skirt.rotation.z=side*.11;
      }
      const glass=part(p,plane,splitter,0,.002,.078,.390,.325,1);glass.rotation.x=-.55;
      box(p,dark,0,-.18,.041,.44,.04,.25);
    }
    box(p,dark,0,-.156,-.18,.392,.033,.48);
    box(p,enamel,-.035,.045,-.59,.21,.26,.32);
    rod(p,alloy,[-.09,.14,-.48],[-.12,.29,-.53],.022);
    const finder = group(p,-.161,.286,-.50); finder.rotation.x = -.13;
    box(finder,rubber,0,0,0,.238,.151,.125); box(finder,enamel,0,.005,.068,.23,.141,.018);
    faceplate(finder,0,.005,.080,.209,.121,(g,w,h)=>{
      g.fillStyle='#414348';g.fillRect(0,0,w,h);
      g.fillStyle='#c4c4b4';g.font='bold 158px Helvetica';if(unit!==6)g.fillText(String(unit),29,188);
      g.fillStyle='#1e2227';for(let j=0;j<9;j++)g.fillRect(233,38+j*17,224,7);
      g.fillStyle='#95938c';g.font='19px Helvetica';if(unit!==6)g.fillText('STUDIO  /  HDVF',235,217);
    });
    box(p,enamel,.051,.201,.003,.121,.055,.104);
    box(p,dark,.051,.23,.025,.135,.009,.094);
    tally(p,.051,.206,.063,.088,on);
    // Front rings, socket heads, zoom servo moulding and a coiled return lead.
    for (const xx of [-1,1]) for(const yy of [-1,1]) {
      barrel(p,alloy,xx*.153,yy*.113,-.012,.007,.011);
      box(p,black,xx*.153,yy*.113,-.004,.007,.0016,.001);
    }
    box(p,enamel,.203,-.043,-.26,.100,.134,.29);
    for(let i=0;i<8;i++)box(p,rubber,.204,-.082+i*.013,-.107,.067,.003,.008);
    barrel(p,steel,.217,-.092,-.10,.014,.031);
    faceplate(p,-.001,-.127,-.011,.148,.017,(g,w,h)=>{
      g.fillStyle='#27292c';g.fillRect(0,0,w,h);g.fillStyle='#d4d1c1';g.font='bold 96px Helvetica';g.fillText('HD  88 ×',20,171);
      g.fillStyle='#8c8d84';g.fillRect(338,99,139,15);g.fillRect(338,132,80,9);
    });
    for(let i=0;i<3;i++)cord(p,i===1?alloy:rubber,[[.208+i*.01,-.088,-.094],[.254+i*.016,-.17,-.098],[.211+i*.028,-.32-i*.017,-.14],[.14,-.35-i*.023,-.27],[.07,-.19,-.49]],.0038+i*.001);

    for (const s of [-1,1]) {
      rod(p,steel,[s*.12,-.12,.04],[s*.12,-.12,-.58],.008);
      rod(p,enamel,[s*.14,-.18,-.35],[s*.275,-.285,-.78],.014);
      rod(p,rubber,[s*.24,-.26,-.68],[s*.275,-.285,-.78],.022);
    }
    const col = group(scenery, x,y-.235*scale,z-.25*scale);
    box(col,enamel,0,0,0,.225,.143,.22);
    for(const side of [-1,1]) {
      const hub=barrel(col,alloy,side*.115,.018,0,.057,.035); hub.rotation.set(0,0,Math.PI/2);
      box(col,dark,side*.105,.068,.004,.035,.102,.15);
    }
    for(const [off,r,h] of [[-.116,.088,.047],[-.175,.061,.02],[-.327,.080,.034],[-.51,.113,.035]]) drum(col,alloy,0,off,0,r,h);
    drum(col,steel,0,-.24,0,.061,.38); drum(col,enamel,0,-.42,0,.102,.22);
    ring(col,dark,0,-.26,0,.23).rotation.x = Math.PI/2;
    for(let k=0;k<3;k++){
      const a = k*TAU/3; rod(col,alloy,[0,-.26,0],[Math.sin(a)*.23,-.26,Math.cos(a)*.23],.008);
    }
    // Sliding base plate, pan lock and tilt bearing carry the zoom's weight.
    box(col,alloy,0,.081,.047,.221,.019,.272);
    const bearing=barrel(col,enamel,0,.096,.012,.095,.208);bearing.rotation.set(0,0,Math.PI/2);
    for(const side of [-1,1]){
      const plate=box(col,dark,side*.102,.109,.014,.025,.131,.151);plate.rotation.x=.27;
      barrel(col,alloy,side*.094,.119,.084,.010,.008);
    }
    const knob=barrel(col,rubber,-.109,.004,.080,.033,.037); knob.rotation.y=.33;
    rod(col,alloy,[-.089,-.059,.084],[-.134,-.099,.149],.005);
    part(col,ball,rubber,-.134,-.099,.149,.012,.012,.012);
    box(col,dark,.022,.014,.112,.094,.052,.010);
    for (let i=0;i<4;i++)box(col,alloy,-.010+i*.019,.016,.119,.008,.024,.002);
    box(col,tape,-.063,-.025,.114,.045,.012,.0018).rotation.z=.09;
    const strap=group(col,0,-.26,0);
    for(const xx of [-1,1])rod(strap,alloy,[xx*.03,0,.01],[xx*.189,0,.122],.012);
    const leg = col.position.y-floorY;
    drum(col,alloy,0,-(leg+.4)/2,0,.12,leg-.36);
    for(let i=0;i<3;i++){
      const a=i*TAU/3+.6,dx=Math.sin(a),dz=Math.cos(a);
      rod(col,dark,[0,-leg+.13,0],[dx*.30,-leg+.064,dz*.30],.047);
      const caster=barrel(col,rubber,dx*.30,-leg+.049,dz*.30,.048,.037);caster.rotation.y=a+1.57;
    }
    cord(p,rubber,[[.12,-.03,-.53],[.25,-.22,-.47],[.19,-.43,-.20],[-.01,-.36,-.16]],.011);
    if(unit===3){
      // The return connector panel and its strain relief peek out past the
      // lens adapter. Bare nickel on the plugs is the hardest glint on the rig.
      const patch=group(p,-.211,-.025,-.207);
      box(patch,enamel,0,0,0,.121,.122,.135);
      faceplate(patch,0,.002,.069,.099,.102,(g,w,h)=>{
        g.fillStyle='#323638';g.fillRect(0,0,w,h);
        g.fillStyle='#b9b7a7';g.font='bold 32px Helvetica';g.fillText('RET',26,54);g.fillText('PGM',283,54);
        g.fillStyle='#707576';g.fillRect(18,71,w-36,4);g.fillRect(30,208,124,6);
      });
      for(const xx of [-.030,.028]){
        barrel(patch,steel,xx,.000,.075,.011,.021);
        barrel(patch,rubber,xx,.000,.087,.007,.014);
        cord(patch,lead,[[xx,0,.095],[xx-.012,-.023,.12],[xx-.03,-.066,.126],[xx-.034,-.111,.11],[xx-.01,-.15,.046]],.0041);
      }
    }
    if(unit===3) for(const assembly of [p,col]) assembly.traverse(o=>{
      if(o.isMesh && o.material.isMeshStandardMaterial) o.castShadow=o.receiveShadow=true;
    });
  }
  pedestal(.405,.455,-1.14,1, -.8,3);
  pedestal(1.29,.41,-2.30,.91, 3.4,1);
  pedestal(-1.43,.46,-3.3,.86, 10.8,6);

  function eng(p,r,on,hood=true) {
    box(p,enamel,0,.012,-.25,.135,.152,.27);
    box(p,rubber,.014,.023,-.404,.137,.16,.061);
    barrel(p,alloy,0,0,-.092,r*.89,.12);
    for (let i=0;i<5;i++) barrel(p,rubber,0,0,-.034-i*.022,r*(1.13-.05*i),.014);
    eye(p,r); if (hood) shroud(p,r*2.2,r*1.8,r*.96,r*.15);
    rod(p,alloy,[-.02,.078,-.17],[-.02,.137,-.19],.014);
    box(p,rubber,-.02,.138,-.252,.034,.028,.16);
    rod(p,dark,[-.02,.138,-.322],[-.02,.082,-.334],.011);
    barrel(p,rubber,.087,.107,-.19,.021,.22);
    barrel(p,dark,-.106,.053,-.238,.031,.093);
    tally(p,-.036,.095,-.14,.032,on);
  }
  eng(aim(-.49,.49,-2.06),.050,2.0);
  eng(aim(.034,.61,-2.72),.057,7.6);
  eng(aim(1.68,.87,-2.83),.059,11.9);
  eng(aim(1.52,.28,-1.37),.078,16.1);
  // From the player's side of the lamps an operator disappears into the
  // masking. The arc and two soft pads of the intercom cans still pick up a rim.
  for(const [x,y,z] of [[-.49,.49,-2.06],[.034,.61,-2.72],[1.68,.87,-2.83],[1.52,.28,-1.37]]){
    const rigBase=group(scenery,x,y,z-.19);
    box(rigBase,rubber,0,-.099,-.045,.14,.046,.225);
    rod(rigBase,dark,[.032,-.106,-.019],[-.026,-.66,-.15],.014);
    rod(rigBase,alloy,[-.020,-.57,-.127],[-.064,-.95,-.24],.008);
    cord(rigBase,lead,[[.067,-.010,-.094],[.102,-.18,-.08],[.073,-.29,-.11],[-.034,-.53,-.19]],.006);
    const cans=group(scenery,x-.09,y+.027,z-.42);
    const pts=[];for(let i=0;i<=10;i++){const a=i*Math.PI/10;pts.push([Math.cos(a)*.088,Math.sin(a)*.123,0]);}
    cord(cans,dark,pts,.010);
    for(const side of [-1,1])part(cans,ball,rubber,side*.086,-.014,.001,.024,.047,.038);
    cord(cans,black,[[-.089,-.052,-.014],[-.114,-.146,-.032],[-.082,-.26,-.01]],.004);
  }
  const slide = aim(.13,.145,-1.27); eng(slide,.046,5.7,false);
  for(const z of [-1.45,-1.54]) rod(scenery,alloy,[-.51,.019,z],[.83,.019,z],.016);
  box(scenery,dark,.135,.047,-1.49,.17,.042,.166);
  for(const x of [-.46,.79]) { box(scenery,enamel,x,.018,-1.49,.063,.083,.18); drum(scenery,alloy,x,-.28,-1.49,.026,.57); }

  function ptz(x,y,z,on) {
    const body = group(scenery,x,y,z);
    drum(body,enamel,0,-.135,-.05,.112,.107);
    drum(body,black,0,-.081,-.05,.104,.017);
    box(body,enamel,-.075,-.034,-.033,.049,.17,.131);
    const p = aim(x+.015,y+.007,z+.04);
    part(p,ball,enamel,0,0,-.092,.093,.097,.093);
    barrel(p,dark,0,0,-.044,.073,.083); eye(p,.042);
    box(p,rubber,.023,.086,-.026,.046,.022,.034);
    tally(p,.023,.089,-.003,.031,on);
  }
  for (const [x,on] of [[-1.20,17.2],[-.36,9.3],[.69,5.0],[1.67,14.6]]) ptz(x,.99,-3.60,on);

  // The crane turns on its distant fulcrum. Its head has an independent pan.
  jib.position.set(3.36,1.13,-3.52);
  const pivotTip = [-3.11,.045,1.06], jibEnd = group(jib,...pivotTip);
  const beamBase=group(jib);
  const armVector=V(...pivotTip);
  beamBase.quaternion.setFromUnitVectors(V(0,0,1),armVector.clone().normalize());
  const armLength=armVector.length();
  box(beamBase,enamel,0,0,armLength/2,.14,.132,armLength);
  for(let i=1;i<=4;i++) {
    const z=armLength*i/5;
    box(beamBase,alloy,0,0,z,.145,.136,.037);
    box(beamBase,dark,0,.073,z,.11,.028,.059);
    rod(beamBase,steel,[.057,.07,z],[.057,.128+(4-i)*.017,z],.007);
  }
  cord(beamBase,black,[[.064,.055,.03],[.065,.05,1.1],[.065,.01,2.34],[.069,.038,armLength]],.008);
  for (const s of [-1,1]) rod(beamBase,alloy,[s*.056,.174,.04],[s*.056,.07,armLength],.005);

  rod(jib,alloy,[0,.19,0],[-3.11,.09,1.06],.007);
  rod(jib,alloy,[-2.12,.035,1.02],[-2.12,.11,1.02],.008);
  rod(jibEnd,enamel,[0,0,0],[0,-.105,0],.044);
  box(jibEnd,enamel,-.11,-.16,0,.044,.207,.061); box(jibEnd,alloy,0,-.254,0,.259,.031,.093);
  for(const side of [-1,1]){barrel(jibEnd,alloy,side*.114,-.18,.039,.044,.075);barrel(jibEnd,dark,side*.114,-.18,.082,.023,.023);}
  cord(jibEnd,rubber,[[.055,.0,-.15],[.124,-.13,-.087],[.169,-.25,.041],[.098,-.31,.059],[.044,-.22,.023]],.007);
  const remote = group(jibEnd,0,-.195,.084); eng(remote,.055,12.7);
  remote.rotation.y = -.12; remote.rotation.x = .23;

  // The near half of an oval feature table. The rolled piping catches the key
  // on a narrower radius than the leather and falls away on the far side.
  const felt = kit.feltMaterial(renderer,{color:'#104637',repeat:25});
  const hide = kit.leatherMaterial(renderer,{color:'#261b19',repeat:[46,2],gloss:.61});
  drum(scenery,black,0,-.10,-.55,1,.16).scale.set(1.62,.16,.75);
  const feltGeo = new THREE.CircleGeometry(1,96); feltGeo.rotateX(-Math.PI/2);
  const cloth = part(scene,feltGeo,felt,0,0,-.55,1.60,1,.747); cloth.receiveShadow = true;
  function oval(profile,mat) {
    const pos = [], uv = [], ix = [];
    for(let i=0;i<=128;i++){
      const a = i*TAU/128, s=Math.sin(a), c=Math.cos(a);
      profile.forEach(([r,y],j)=>{
        pos.push((1.61+r)*c,y,-.55+(.751+r)*s); uv.push(i/128,j/(profile.length-1));
        if(i && j) {const d=i*profile.length+j,b=d-profile.length; ix.push(b-1,d-1,b,d-1,d,b);}
      });
    }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals();
    const o=part(scene,g,mat,0,0,0); o.receiveShadow = true; return o;
  }
  oval([[-.069,-.014],[-.066,.015],[-.052,.031],[-.032,.039],[.008,.041],[.038,.035],[.053,.017],[.056,-.055]],hide);
  oval([[-.049,.031],[-.047,.034],[-.045,.034],[-.043,.032]],dark);
  const thread=finish('#4d4940',.94);
  for(let i=0;i<370;i++){
    const a=i*TAU/370, b=a+.006;
    const start=V(1.564*Math.cos(a),.0348,-.55+.706*Math.sin(a)), end=V(1.564*Math.cos(b),.0348,-.55+.706*Math.sin(b));
    const delta=end.sub(start), mid=start.addScaledVector(delta,.5);
    const o=part(scenery,stitchGeo,thread,mid.x,mid.y,mid.z,.00065,delta.length(),.00065);
    o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());
  }
  oval([[-.20,.0006],[-.197,.0006]],finish('#968665',.93));

  const ink=finish('#8e8770',.96,.02), amber=basic('#e7a966',2.1);
  // The cue is a backlit slot in the reader, under the nap. Only its two
  // ends show beside the cards. The registration corners are silk-screened.
  for(const side of [-1,1]){
    box(scenery,ink,.112+side*.085,.0006,-.027,.0011,.0004,.092);
    for(const z of [-.080,.028])box(scenery,ink,.112+side*.071,.0006,z,.029,.0004,.0014);
  }
  box(scenery,dark,.135,.0007,.041,.097,.0006,.0041);
  box(scenery,amber,.135,.0012,.041,.085,.0005,.0021);
  // The upward-looking lipstick camera sits in a screw-down well in the rail.
  const spy=group(scenery,.222,.040,.192); spy.rotation.x=-1.09;
  box(spy,dark,0,0,-.004,.083,.038,.008);
  barrel(spy,alloy,0,0,.002,.016,.009);
  const spyEye=group(spy,0,0,.008); eye(spyEye,.012);
  for(const x of [-.030,.030]) {barrel(spy,steel,x,0,.001,.0034,.003);box(spy,black,x,0,.003,.0038,.0008,.0005);}
  // A gooseneck electret, perforated head and strain relief pointing toward the seat.
  const mic=group(scenery,.194,.002,-.52);
  drum(mic,rubber,0,.004,0,.036,.008); drum(mic,enamel,0,.012,0,.030,.011);
  drum(mic,alloy,0,.028,0,.009,.027);
  cord(mic,dark,[[0,.025,0],[0,.065,0],[-.011,.092,.009],[-.033,.104,.026]],.0048);
  const capsule=group(mic,-.033,.104,.026);capsule.quaternion.setFromUnitVectors(V(0,0,1),V(-.68,.3,.67).normalize());
  barrel(capsule,alloy,0,0,.004,.0105,.020);
  part(capsule,ball,rubber,0,0,.017,.012,.012,.022);
  for(let i=0;i<6;i++)ring(capsule,enamel,0,0,.007+i*.004,.011*(1-.012*i*i));
  cord(mic,rubber,[[.023,.004,-.012],[.091,.003,-.020],[.215,.003,-.009],[.353,.003,-.096],[.566,.004,-.20]],.0022);

  const gland=group(scenery,.763,.001,-.720);
  drum(gland,alloy,0,0,0,.015,.002);drum(gland,rubber,0,.0015,0,.012,.001);
  const [back, handData] = await Promise.all([kit.loadTexture(asset('cover/card_back.jpg')),loadHand()]);
  await yieldFrame?.();
  const card = (x,z,y,yaw) => { const c=kit.cardMesh(back,back,{faceDown:true}); c.position.set(x,y,z); c.rotation.y=yaw; scene.add(c); };
  card(.079,-.025,.0002,.35); card(.111,-.027,.0007,-.23);
  drum(scenery,brass,.112,.0031,-.026,.016,.0044);
  const coinRing=ring(scenery,brass,.112,.0055,-.026,.0133); coinRing.rotation.x=-Math.PI/2;
  const token=kit.canvasTexture(256,256,(g,w)=>{
    const c=w/2;
    const patina=g.createLinearGradient(0,0,w,w);patina.addColorStop(0,'#705634');patina.addColorStop(.54,'#b5a16c');patina.addColorStop(1,'#806944');
    g.fillStyle=patina;g.fillRect(0,0,w,w);g.textAlign='center';g.textBaseline='middle';
    g.font='bold 110px Georgia';g.fillStyle='#574831';g.fillText('V',c+2,c+4);g.fillStyle='#cfb986';g.fillText('V',c,c);
    for(let i=0;i<44;i++){ const a=i*TAU/44;g.fillStyle='#ceba8c';g.fillRect(c+.429*w*Math.cos(a),c+.429*w*Math.sin(a),3,3);}
    g.strokeStyle='#8c7652';g.lineWidth=3;g.beginPath();g.arc(c,c,w*.39,0,TAU);g.stroke();
  });
  const tokenFace=new THREE.MeshStandardMaterial({map:token,bumpMap:token,bumpScale:.00032,metalness:.70,roughness:.40});
  part(scenery,disc,tokenFace,.112,.0056,-.026,.014,.014,1).rotation.x=-Math.PI/2;
  const seatIndex=kit.canvasTexture(256,128,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.fillStyle='#c1b18a';g.textAlign='center';g.font='bold 73px Helvetica';g.fillText('05',w/2,88);
    g.fillRect(84,98,88,3);
  });
  const seatPrint=new THREE.MeshStandardMaterial({map:seatIndex,transparent:true,opacity:.52,roughness:.97,depthWrite:false});
  part(scene,plane,seatPrint,.285,.0008,.043,.06,.029,1).rotation.x=-Math.PI/2;
  const chips=new kit.ChipField(37);
  for(const [n,x,z,h] of [['mustard',.236,-.03,17],['oxblood',.28,-.025,12],['prussian',.263,-.067,19],['ivory',.311,-.083,7],['oxblood',.317,-.044,3]])
    chips.stack(n,x-.043,z-.016,h,{mess:.0007,lean:[.00006,-.00009]});
  // The uncalled bet sits out beyond the hand's pool, at the edge of the wash.
  chips.stack('prussian',.053,-.405,4).stack('oxblood',.089,-.393,3);
  for(const [x,z,n] of [[.123,-.413,'mustard'],[.107,-.439,'oxblood'],[.157,-.426,'prussian'],[.061,-.449,'prussian']])chips.loose(n,x,z);
  const farChips=new kit.ChipField(53);
  farChips.stack('ink',.53,-.78,13).stack('oxblood',.57,-.802,7);
  scene.add(chips.build({ detail: true, castShadow: true }), farChips.build({ detail: false, castShadow: false }));
  const aoField = new kit.ContactShadowField();
  for(const {x,z,r} of [...chips.blobs, ...farChips.blobs]) aoField.add(x,.0007,z,r*1.25,.59);
  aoField.add(-.037,.0007,.014,.093*.7,.54,.093*1.2);
  scene.add(aoField.build());

  const hand = new H.Hand(handData, { material: H.skinMaterial(renderer), mirror: true });
  const sleeve = H.makeSleeve({ jacket:kit.clothMaterial(renderer,{color:'#20242b',repeat:23}),shirt:kit.clothMaterial(renderer,{color:'#97938b',repeat:53}),cuff:.016,length:.52,mirror:true });
  sleeve.rotation.x=-.10; hand.root.add(sleeve);
  const handBed = group(scene,.002,0,.094); handBed.rotation.y = .39; handBed.add(hand.root);
  hand.root.position.set(0,.033,0); hand.root.rotation.set(.1,0,-.075);
  hand.cup=.03; hand.curl(0,{spread:.9});
  const jointAngles=[[-.45,.54,-.23],[.2525,.14,.26],[.2918,.22,.064],[.17285,.34,-.14],[.005,.47,-.33]];
  const anchors=[[.0728,-.1023],[.03486,-.16653],[-.00344,-.17202],[-.04134,-.15418],[-.06307,-.12652]];
  const tips={}, misses={};
  H.FINGERS.forEach((f,i)=>{
    const [a,b,s]=jointAngles[i]; hand.set(f,{a,b,c:b*(i===0?.6:.66),s});
    tips[f]=handBed.localToWorld(V(anchors[i][0],.0001,anchors[i][1]));
  });
  const rest = Object.fromEntries(H.FINGERS.map(f=>[f,{...hand.pose[f]}]));

  // Lighting gallery. Two actual emitters face the seat.
  const bokeh = [];
  // Light scattered by airborne dust. This plane is in the studio, metres
  // behind the player. It is occluded by the jib, camera bodies and barn doors.
  const mistMap=kit.canvasTexture(256,256,(g,w,h)=>{
    const a=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    a.addColorStop(0,'#ffffff');a.addColorStop(.07,'#f0f0f0');a.addColorStop(.22,'#898989');a.addColorStop(.55,'#383838');a.addColorStop(1,'#000000');
    g.fillStyle=a;g.fillRect(0,0,w,h);
  },{srgb:false});
  const scatterMat=new THREE.MeshBasicMaterial({map:mistMap,color:new THREE.Color(.13,.31,.44),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
  const shaftMat = new THREE.ShaderMaterial({
    uniforms:{hazeTime:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:kit.NOISE_GLSL+`
      uniform float hazeTime;varying vec2 vUv;void main(){
        float s=vUv.y, crossBeam=vUv.x*2.-1.;
        float density=exp(-crossBeam*crossBeam*3.8)*smoothstep(1.,.65,s)*smoothstep(0.,.045,s);
        float streak=fbm(vec2(vUv.x*1.5+s*.34,s*.43+hazeTime*.016),5.);
        gl_FragColor=vec4(vec3(.12,.21,.28)*density*(.29+streak*.9)/(1.+s*3.1),1.);
      }`});
  function shaft(start,end,spread){
    const a=V(...start),b=V(...end),mid=a.clone().lerp(b,.5);
    const side=b.clone().sub(a).cross(V(-.07,.27,.745).sub(mid)).normalize();
    const coords=[a.clone().addScaledVector(side,-.082),a.clone().addScaledVector(side,.082),b.clone().addScaledVector(side,-spread),b.clone().addScaledVector(side,spread)];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,2,1,3]);part(scene,g,shaftMat,0,0,0);
  }
  for(const [x,y,z] of [[.04,1.41,-3.72],[1.60,1.25,-3.71]]){
    const p=aim(x,y,z); barrel(p,enamel,0,0,-.10,.113,.23);
    part(p,disc,cold,0,0,.024,.093,.093,1);
    ring(p,alloy,0,0,.018,.104);
    for(let i=0;i<5;i++)ring(p,alloy,0,0,-.04-i*.044,.116);
    for(const side of [-1,1]) box(p,alloy,side*.133,.095,-.08,.018,.218,.027);
    box(p,dark,0,.207,-.08,.282,.017,.026);
    rod(scenery,enamel,[x,y+.18,z-.12],[x,1.81,z-.12],.017);
    const beamEnd=x<1?[x+.80,y-1.5,z+2.8]:[x-1.0,y-1.2,z+2.2];
    shaft([x,y,z+.04],beamEnd,.47);
    part(scene,plane,scatterMat,x,y,z+.20,1.18,.92,1);
    for(const s of [-1,1]){
      box(p,black,0,s*.132,.078,.255,.008,.155).rotation.x=-s*.49;
      box(p,dark,s*.139,0,.071,.008,.184,.141).rotation.y=s*.53;
    }
    const cone=kit.lightCone({top:.073,bottom:.65,height:3.1,color:'#b0d7f3',strength:.21});
    cone.position.set(x,y,z); cone.quaternion.setFromUnitVectors(V(0,-1,0),V(-.18,.23,.72).sub(cone.position).normalize()); scene.add(cone);
  }
  // The remote heads sit on cheeseplates. Separate the support deck from the
  // glass so the PTZ fronts remain visible between the ENG cameras.
  const kicker=group(scenery,.91,1.47,-3.59);kicker.rotation.set(.55,-.77,.13,'YXZ');
  barrel(kicker,enamel,0,0,-.095,.083,.19);
  for(let i=0;i<6;i++)ring(kicker,alloy,0,0,-.018-i*.026,.086);
  const lampFace=basic('#abcedd',1.3);
  part(kicker,disc,lampFace,0,0,.005,.068,.068,1);
  for(const sign of [-1,1]){
    box(kicker,black,0,sign*.102,.060,.171,.007,.13).rotation.x=-sign*.49;
    box(kicker,enamel,sign*.107,0,.048,.008,.138,.11).rotation.y=sign*.6;
    box(kicker,alloy,sign*.107,.077,-.08,.012,.167,.021);
  }
  rod(scenery,alloy,[.91,1.59,-3.62],[.91,1.81,-3.62],.013);
  shaft([.91,1.47,-3.55],[-.76,-.11,-2.75],.37);
  const sideCone=kit.lightCone({top:.060,bottom:.55,height:2.8,color:'#90b9ce',strength:.17});
  sideCone.position.copy(kicker.position);sideCone.quaternion.setFromUnitVectors(V(0,-1,0),V(-.62,-.40,.77).normalize());scene.add(sideCone);
  for(const x of [-1.20,-.36,.69,1.67]) {
    box(scenery,enamel,x,.791,-3.63,.288,.033,.241);
    cord(scenery,lead,[[x+.061,.89,-3.68],[x+.111,.78,-3.72],[x+.29,.68,-3.70],[x+.39,.70,-3.65]],.006);
  }
  for(const y of [.70,.80]) rod(scenery,enamel,[-4,y,-3.62],[4.2,y,-3.62],.019);
  for(let i=0;i<40;i++){const x=-4+i*.21; rod(scenery,alloy,[x,.70,-3.62],[x+.21,.80,-3.62],.009);}
  for (let i=0;i<31;i++) {
    const x=rand()*8-3.3;
    bokeh.push({position:[x,.18+rand()*.66,-4.34-rand()*.61],color:['#84aabc','#e28a56','#9ab2b6','#ce4532'][i%4],power:.19+rand()*.6,size:.004+rand()*.009});
  }

  const ledMap=kit.canvasTexture(512,160,(g,w,h)=>{
    g.fillStyle='#17232b';g.fillRect(0,0,w,h);
    for(let y=4;y<h;y+=12)for(let x=4;x<w;x+=14){
      const v=112+Math.floor(104*rand());g.fillStyle='rgb('+[v*.64,v*.83,v].map(Math.round).join(',')+')';g.fillRect(x,y,8,4);
    }
    g.fillStyle='#172027';for(let x=0;x<w;x+=85)g.fillRect(x,0,4,h);
  });
  const diodes=new THREE.MeshBasicMaterial({map:ledMap,color:new THREE.Color(.9,1.23,1.4)});
  for (const [x,y,z,angle] of [[-.61,1.64,-4.43,-.25],[.56,1.67,-4.48,.15],[1.73,1.58,-4.24,.38],[2.50,1.43,-3.61,.60],[-1.72,1.67,-4.24,-.65]]){
    const p=group(scenery,x,y,z);p.rotation.set(.58,angle,.026,'YXZ');
    box(p,dark,0,0,0,.53,.149,.12); part(p,plane,diodes,0,0,.064,.497,.114,1);
    for(const side of [-1,1]) {box(p,alloy,side*.275,.055,0,.011,.17,.033);barrel(p,dark,side*.27,0,.015,.023,.049);}
    rod(scenery,alloy,[x,y+.08,z],[x,1.90,z],.012);
  }
  function truss(a,b,h) {
    const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz),nx=-dz/l*h*.5,nz=dx/l*h*.5;
    const at=(t,s,y)=>[lerp(a[0],b[0],t)+nx*s,lerp(a[1],b[1],t)+y,lerp(a[2],b[2],t)+nz*s];
    for(const s of [-1,1]){
      rod(scenery,dark,at(0,s,0),at(1,s,0),.027);
      rod(scenery,alloy,at(0,s,h),at(1,s,h),.018);
      const n=Math.ceil(l/.3);
      for(let i=0;i<n;i++)rod(scenery,enamel,at(i/n,s,(i%2)*h),at((i+1)/n,s,((i+1)%2)*h),.012);
    }
  }
  truss([-4,1.84,-4.48],[4.2,1.80,-4.48],.16);
  truss([.82,1.64,-2.4],[.85,1.80,-4.48],.15);
  truss([-3.2,1.5,-1.4],[-2.42,1.84,-4.48],.15);
  for(const x of [-2.61,-.42,1.57,2.95]){
    rod(scenery,dark,[x,floorY,-4.14],[x,1.9,-4.14],.028);
    drum(scenery,alloy,x,1.07,-4.14,.038,.055);
  }
  // A second pressure plate and two saddle bags on the stage riser. The
  // softened creases follow a filled canvas sack pinched at the centre seam.
  const bagGeo=new THREE.SphereGeometry(1,26,14);
  const bp=bagGeo.attributes.position;
  for(let i=0;i<bp.count;i++){
    const x=bp.getX(i),y=bp.getY(i),z=bp.getZ(i),pinch=.67+.33*Math.min(1,Math.abs(x)*4);
    bp.setXYZ(i,Math.sign(x)*Math.pow(Math.abs(x),.67),Math.max(-.59,y*pinch+Math.sin(z*21+x*6)*.04),z*pinch);
  }
  bagGeo.computeVertexNormals();
  const canvasBag=kit.clothMaterial(renderer,{color:'#272a2a',repeat:4});
  for(const [x,z] of [[1.67,-3.54],[-1.83,-3.84],[.71,-3.87]]){
    box(scenery,dark,x,-.22,z,.75,.1,.73);
    part(scenery,bagGeo,canvasBag,x,-.12,z,.21,.092,.13).rotation.y=x;
    rod(scenery,alloy,[x,-.17,z-.11],[x,.80,z-.11],.023);
    const mark=box(scenery,tape,x+.25,-.167,z+.18,.116,.001,.023);mark.rotation.y=-.43;
    box(scenery,tape,x+.22,-.166,z+.15,.022,.001,.089).rotation.y=-.43;
  }
  for(let i=0;i<5;i++) cord(scenery,lead,[[-1.5+i*.11,floorY+.012,-1.23],[-.87+i*.13,floorY+.013,-2.14],[.4+i*.06,floorY+.01,-2.82],[.72+i*.09,floorY+.01,-3.09],[1.7+i*.1,floorY+.011,-4.3]],.009);
  const boomMic=group(scenery,-.65,1.24,-3.26);boomMic.rotation.z=-.21;
  rod(boomMic,dark,[-2.82,.45,-.21],[0,0,0],.014);
  rod(boomMic,alloy,[-.38,.065,-.03],[-.10,.018,-.01],.011);
  const micEnd=part(boomMic,ball,rubber,.063,-.053,.01,.092,.039,.040);micEnd.rotation.z=-.67;
  // Patch monitors and shot clock, seen through a glass booth behind the gallery.
  const monitors=kit.canvasTexture(512,256,(g,w,h)=>{
    g.fillStyle='#070d13';g.fillRect(0,0,w,h);
    for(let i=0;i<9;i++){
      const x=(i%3)*170+4,y=Math.floor(i/3)*85+3;
      const grad=g.createLinearGradient(x,y,x+151,y+59);
      grad.addColorStop(0,'#142a33');grad.addColorStop(.65,i%3===1?'#71614d':'#3c6166');grad.addColorStop(1,'#0c1a27');
      g.fillStyle=grad;g.fillRect(x,y,157,66);
      g.fillStyle='#0e151c';g.fillRect(x+44,y+28,71,29);
      g.fillStyle='#8e947d';g.fillRect(x+3,y+71,32,2);
      g.fillStyle='#416c63';g.fillRect(x+83,y+70,71,3);
    }
  });
  const screenMat=new THREE.MeshBasicMaterial({map:monitors,color:new THREE.Color(.50,.61,.76)});
  for(const [x,y,w,h] of [[-.49,.34,.47,.255],[-.98,.34,.45,.255],[-1.43,.32,.38,.21],[2.12,.50,.75,.35]]){
    box(scenery,dark,x,y,-5.03,w+.035,h+.035,.095);part(scenery,plane,screenMat,x,y,-4.979,w,h,1);
    bokeh.push({position:[x-w*.39,y-h*.46,-4.96],size:.015,power:.69,color:'#9ca78d'});
  }
  const clockDots = [];
  const segments = [[0,1,1,1],[1,1,1,0],[1,0,1,-1],[0,-1,1,-1],[0,0,0,-1],[0,1,0,0],[0,0,1,0]];
  for(let digit=0;digit<2;digit++) for(let segment=0;segment<7;segment++){
    const [x1,y1,x2,y2]=segments[segment];
    for(const u of [.21,.76]){
      clockDots.push({index:bokeh.length,digit,segment});
      bokeh.push({position:[.21+digit*.063+lerp(x1,x2,u)*.036,.51+lerp(y1,y2,u)*.032,-4.91],size:.008,power:.88,color:'#b83125'});
    }
  }
  const clockMasks=[63,6,91,79,102,109,125,7,127,111];
  function clockLamp(value,digit,segment){
    const tens=Math.floor(value/10)%10, ones=value%10;
    return (clockMasks[digit===0?tens:ones] >> segment) & 1;
  }
  for(const [x,y,c] of [[-2.4,.45,'#ca4839'],[-2.36,.45,'#a53e36'],[1.78,.31,'#91bcad'],[1.81,.33,'#bacfce']])
    bokeh.push({position:[x,y,-4.93],size:.022,power:.82,color:c});
  // Black cyc in heavy vertical folds. Side light reveals the folds by the
  // loading door and dies before it reaches the title.
  const drapeGeo=new THREE.PlaneGeometry(13,4,176,5), folds=drapeGeo.attributes.position;
  for(let i=0;i<folds.count;i++){
    const x=folds.getX(i), y=folds.getY(i);
    const warp=x*10.6+.52*Math.sin(x*4+y*.35)+.29*Math.sin(x*2.6-y*.41);
    folds.setZ(i,.081*Math.sin(warp)+.017*Math.sin(2*warp+.3));
  }
  drapeGeo.computeVertexNormals();
  part(scenery,drapeGeo,kit.clothMaterial(renderer,{color:'#29323c',repeat:18,sheen:.35}),0,1.1,-5.42);
  box(scenery,finish('#21292e',.57),0,floorY-.03,-2.8,14,.06,9);
  const cyc = new THREE.SpotLight('#79a9c3',41,9,.75,.85);
  cyc.position.set(2.9,-.15,-3.58); cyc.target.position.set(.80,.97,-5.4); scene.add(cyc,cyc.target);
  const rim = new THREE.SpotLight('#cce2e5',51,7,.63,.79);
  rim.position.set(2.20,1.51,-.58);rim.target.position.set(.32,.36,-2.01);scene.add(rim,rim.target);
  rim.castShadow=true;rim.shadow.mapSize.set(1024,1024);rim.shadow.camera.near=.25;rim.shadow.camera.far=4.2;
  rim.shadow.bias=-.00035;rim.shadow.normalBias=.0018;
  // Only the stationary pedestal enters this light's shadow frustum.
  rim.shadow.autoUpdate=false;rim.shadow.needsUpdate=true;
  const strip = new THREE.SpotLight('#d9e2df',6.8,5,.29,.92);
  strip.position.set(-.52,.87,.23);strip.target.position.set(.36,.31,-1.39);scene.add(strip,strip.target);
  const fill = new THREE.DirectionalLight('#93acc3',1.05); fill.position.set(-1.5,2,1.6);
  const edge = new THREE.DirectionalLight('#aecadd',1.25); edge.position.set(2.5,2,-3);
  scene.add(fill,edge,new THREE.HemisphereLight('#304252','#090909',.43));
  const key=new THREE.SpotLight('#ffd1a2',7.1,2.5,.47,.88,2);
  key.position.set(.46,.67,-.39); key.target.position.set(.11,0,.065);
  key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.camera.near=.35; key.shadow.camera.far=1.7;
  key.shadow.bias=-.00013; key.shadow.normalBias=.00042;
  scene.add(key,key.target);
  const practicals=kit.bokehPoints(bokeh,look,{softness:.3}); scene.add(practicals);
  await yieldFrame?.();
  // Batch the 12 stationary tally lights into one instanced draw with per-instance HDR color.
  scenery.updateWorldMatrix(true, true);
  const tallyMat = new THREE.MeshBasicMaterial({ map: tallyCover });
  const tallyMesh = new THREE.InstancedMesh(caseGeo, tallyMat, sceneryTallies.length);
  const _tc = new THREE.Color(1, .018, .007).multiplyScalar(.047);
  sceneryTallies.forEach(({ dummy }, i) => {
    tallyMesh.setMatrixAt(i, dummy.matrixWorld);
    tallyMesh.setColorAt(i, _tc);
    dummy.removeFromParent();
  });
  tallyMesh.instanceMatrix.needsUpdate = true;
  tallyMesh.instanceColor.needsUpdate = true;
  tallyMesh.computeBoundingSphere?.();
  scene.add(tallyMesh);
  kit.mergeStatic(scenery); kit.mergeStatic(jib);
  const clockColor=new THREE.Color('#b83125');
  const lampColors=practicals.geometry.getAttribute('aColor');
  const debug = new URLSearchParams(globalThis.location?.search).has('broadcastProbe');

  return {
    scene,camera,look,
    update(t,dt,view) {
      const peak = Math.exp(-((t-13.35)**2)/7.7);
      const breath = Math.sin(t*1.05-.8), sway = Math.sin(t*.61-.5);
      const phase = t*95/60*TAU;
      const beat = Math.pow(.5+.5*Math.cos(phase),10)+.42*Math.pow(.5+.5*Math.cos(phase-1.9),12);
      const push = t/meta.duration;
      const tremor = (.00063+.00069*peak)*Math.sin(t*TAU*8.87);
      hand.root.position.set(tremor,.033+.00065*breath+.25*tremor,breath*.00063);
      hand.root.rotation.z=-.075+tremor*4;
      for(const f of H.FINGERS) hand.set(f,rest[f]);
      hand.apply(); hand.root.updateMatrixWorld(true);
      for(const f of H.FINGERS) misses[f]=hand.reach(f,tips[f],{pad:1,iterations:10});
      hand.apply();
      camera.position.set(-.070+push*.012+drift(t*.48,3)*.003,.284-.016*push-.015*smooth(.0,8.4,t)+Math.cos(t*.34)*.003+beat*.0014,.753-push*.047);
      camera.rotation.order='YXZ';
      camera.rotation.set(-.094+.082*smooth(.1,8.8,t)-.040*smooth(14.0,20.7,t)+.006*Math.sin(t*.41+.3),.005+.010*Math.cos(t*.46),.028*sway+.008*Math.sin(t*.31+.8));
      kit.applyLookParallax(camera, view.pointer, { yaw: .135, pitch: .075, shiftX: .04, shiftY: .02, roll: .016, minY: .10 });
      jib.rotation.y=-.011+.027*Math.sin(t*.079-.2);
      for(let i=0;i<sceneryTallies.length;i++){
        const on=sceneryTallies[i].on;
        _tc.setRGB(1,.018,.007).multiplyScalar(.047+3.2*smooth(on,on+.82,t));
        tallyMesh.setColorAt(i,_tc);
      }
      tallyMesh.instanceColor.needsUpdate=true;
      for(const {m,on} of jibTallies) m.color.setRGB(1,.018,.007).multiplyScalar(.047+3.2*smooth(on,on+.82,t));
      const diopters=lerp(1/.79,1/1.91,smooth(1.2,7.3,t))-.21*smooth(8.9,13.4,t)+.54*smooth(14,19.8,t);
      look.focus=1/(diopters+.022*Math.sin(t*.86));
      const strain=.12*(.5+.5*sway)**2+.26*peak;
      look.ghost[0]=.007*sway+.016*peak; look.ghost[1]=.008*Math.cos(t*.61-.5)+.006*peak; look.ghost[2]=strain;
      look.exposure=.99+.020*beat+.035*peak; look.bloom=.21+.028*beat+.12*peak; look.halation=.38+.16*peak;
      const second=Math.floor(t), remaining=Math.max(0,26-second);
      const rollover=smooth(.78,1,t-second);
      for(const {index,digit,segment} of clockDots){
        const power=.04+.84*lerp(clockLamp(remaining,digit,segment),clockLamp(Math.max(0,remaining-1),digit,segment),rollover);
        lampColors.setXYZ(index,clockColor.r*power,clockColor.g*power,clockColor.b*power);
      }
      lampColors.needsUpdate=true;
      shaftMat.uniforms.hazeTime.value=t;
      scatterMat.opacity=.66+.34*peak;
      cold.color.setRGB(4.0+1.5*peak,6.4+2.2*peak,8.1+2.8*peak);
      look.aberration=.0007+.0010*peak; practicals.userData.tick(t,view.height);
      if(debug) globalThis.__broadcastMissMM=Object.fromEntries(H.FINGERS.map(f=>[f,+(misses[f]*1000).toFixed(3)]));
    },
    dispose(){
      key.shadow.dispose(); rim.shadow.dispose(); key.dispose(); rim.dispose(); hand.dispose(); env.dispose();
    },
  };
}
