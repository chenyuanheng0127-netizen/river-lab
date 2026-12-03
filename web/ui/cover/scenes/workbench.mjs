// 工作台 · one more decision before bed. Tabletop is y = 0, the player sits on +z.
export const meta = { id: 'workbench', name: '工作台', duration: 21 };

// On every second showing the camera has moved: down off the shoulder and face on to the hand, eye level with it.
let visits = 0;
const TAU = 2 * Math.PI;

// A shallow pressed or bound object. Separate rings preserve the arris and the flat of the face.
function slab(T, w, d, h, radius, bevel = .0005) {
  const p = [], uv = [], idx = [], n = 5;
  const b = Math.min(h * .42, bevel, radius * .7);
  const rings = [[b, 0], [b, 0], [0, b], [0, h - b], [b, h], [b, h]];
  for (const [inset, y] of rings) {
    for (let k = 0; k < 4; k++) for (let i = 0; i <= n; i++) {
      const a = (k + i / n) * Math.PI / 2;
      const x = (k === 0 || k === 3 ? 1 : -1) * (w / 2 - radius) + Math.cos(a) * (radius - inset);
      const z = (k < 2 ? 1 : -1) * (d / 2 - radius) + Math.sin(a) * (radius - inset);
      p.push(x, y, z); uv.push(x / w + .5, .5 - z / d);
    }
  }
  const m = 4 * (n + 1);
  for (let j = 1; j < 4; j++) for (let i = 0; i < m; i++) {
    const a = j * m + i, c = j * m + (i + 1) % m; idx.push(a, a + m, c, c, a + m, c + m);
  }
  for (let i = 1; i < m - 1; i++) idx.push(0, i, i + 1, 5*m, 5*m+i+1, 5*m+i);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// Continuous hypnotic thumb-around pen spinning: soft 0.12s catch breath, silky 0.80s full 360° turn, nonstop loop.
const SPIN_CYCLE = 0.92;
const SPIN_REST = 0.12;
const SPIN_DUR = SPIN_CYCLE - SPIN_REST;
function phase(t) {
  const elapsed = ((t + 0.15) % SPIN_CYCLE + SPIN_CYCLE) % SPIN_CYCLE;
  return elapsed < SPIN_REST ? -1 : (elapsed - SPIN_REST) / SPIN_DUR;
}

// Hand geometry is already 1x Hermite-subdivided & sculpted with bony youth anatomy in hand.mjs.

export async function create({ THREE: T, kit, renderer, LOOK, hand: H, loadHand, asset, yieldFrame }) {
  const { lerp, smooth, drift, rng } = kit;
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1.6, .03, 18);
  const look = { ...LOOK, aperture: .013, maxBlur: .022, exposure: 1.00, contrast: .32, grain: .042, halation: .30, bloom: .17, vignette: .56 };
  scene.background = new T.Color('#0b1720');
  const env = kit.makeEnvironment(renderer, [
    { color: '#ffddaf', intensity: 13, position: [.35,.65,-.2], size: [.29,.20] },
    { color: '#d5b595', intensity: 1.35, position: [.18,-.5,.20], size: [.59,.43] },
    { color: '#7aadd3', intensity: 3, position: [-1.5,.6,-.4], size: [.8,.42] },
    { color: '#adc6d5', intensity: 2.5, position: [-.7,1.1,1.3], size: [.6,1] },
  ], { ambient: '#0a1017' });
  scene.environment = env; scene.environmentIntensity = .47;
  const prop = (geometry, material, parent, x=0, y=0, z=0) => {
    const m = new T.Mesh(geometry, material); m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const group = (parent, x=0, y=0, z=0, yaw=0) => {
    const g = new T.Group(); g.position.set(x,y,z); g.rotation.y = yaw; parent.add(g); return g;
  };
  const flat = (color, roughness=.72, opt={}) => new T.MeshStandardMaterial({color, roughness, ...opt});
  const turned = (points, material, parent, x=0, y=0, z=0, sides=40) => prop(kit.lathe(points,sides), material,parent,x,y,z);
  const block = (w,d,h,r,mat,parent,x=0,y=0,z=0,b) => prop(slab(T,w,d,h,r,b),mat,parent,x,y,z);
  const wire = (points, radius, mat, parent, steps=28, sides=7) => prop(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),steps,radius,sides,false), mat,parent);
  const set = group(scene);
  const brass = kit.metalMaterial(renderer, {color:'#ae8552',roughness:.34,repeat:2});
  const steel = kit.metalMaterial(renderer, {color:'#b9bec2',roughness:.25,repeat:2});
  const enamel = flat('#252b2b',.42,{metalness:.39}), ink = flat('#26282b',.46,{metalness:.5});
  const jacket = kit.clothMaterial(renderer,{color:'#202a2a',repeat:8,sheen:.35});
  const wood = kit.woodMaterial(renderer,{color:'#4a3528',repeat:[1.2,.64],gloss:.36});
  wood.normalScale.set(.26,.26);
  block(1.65,.55,.034,.008,wood,set,-.065,-.034,-.068,.0028);
  // These are ink marks on measured sheets. The slight crown at each sewn fold changes both the light and the silhouette.
  const pageTone = { grid:'#cbbe9e', index:'#8b9285', history:'#b1a993', sticky:'#ae9761' };
  function paperArt(kind,seed,side=1) {
    const r=rng(seed);
    return kit.canvasTexture(768,1024,(g,w,h)=>{
      g.fillStyle=pageTone[kind];g.fillRect(0,0,w,h);
      kit.stampGrain(g,w,h,{seed:seed*31+7,count:460,tile:128,light:'rgba(255,248,213,.082)',dark:'rgba(50,42,35,.07)',minW:.6,maxW:2.2,minH:.7,maxH:3.2});
      const stroke=(points,colour='#514c41',width=2)=>{
        g.strokeStyle=colour;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();
        points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
      };
      const mark=(x,y,len)=>{
        const pts=[[x,y]];
        for(let i=0;i<len;i++) {
          x+=1+r()*3;pts.push([x,y-r()*8]);x+=2+r()*4;pts.push([x,y+r()*2]);
          if(r()<.18)x+=3;
        }
        stroke(pts,'rgba(49,54,53,.68)',1.6+r());
      };
      const grid=(x,y,cell,loose)=>{
        for(let row=0;row<13;row++)for(let col=0;col<13;col++) {
          const selected=(row===col && row<(loose?12:8)) || (row<col && row+col<(loose?17:11)) || (row>col && col<3 && row<10-col);
          if(!selected)continue;
          g.save();g.translate(x+col*cell,y+row*cell);
          g.fillStyle=row===col?'rgba(138,73,46,.30)':'rgba(54,79,74,.14)';g.fillRect(1,1,cell-2,cell-2);
          g.beginPath();g.rect(.5,.5,cell-1,cell-1);g.clip();
          for(let a=-cell;a<cell;a+=4+r()*1.8)stroke([[a,cell-1],[a+cell*.44,cell*.5+r()*2],[a+cell*.82+r()*2,1]],row===col?'#7f5143':'#68716a',1.4);
          g.restore();
        }
        for(let i=0;i<=13;i++) {
          const d=i*cell, size=13*cell;
          stroke([[x+d+r(),y-1],[x+d-1+r()*2,y+size*.5],[x+d+r()*2-1,y+size+1]],'#4c5352',i%13?1.4:2.6);
          stroke([[x-1,y+d+r()],[x+size*.47,y+d+r()*2],[x+size+2,y+d]],'#505756',i%13?1.4:2.6);
        }
      };
      if(kind==='grid') {
        for(let x=12;x<w;x+=24)stroke([[x,0],[x,h]],'rgba(99,121,130,.29)',.85);
        for(let y=16;y<h;y+=24)stroke([[0,y],[w,y]],'rgba(99,121,130,.29)',.85);
        const gutter=g.createLinearGradient(side<0?w:0,0,side<0?w-65:65,0);
        gutter.addColorStop(0,'rgba(71,52,41,.38)');gutter.addColorStop(.38,'rgba(79,60,46,.07)');gutter.addColorStop(1,'rgba(88,70,54,0)');
        g.fillStyle=gutter;g.fillRect(0,0,w,h);
        for(let j=0;j<5;j++){mark(76+j*64,76+r()*5,5+r()*4);}
        stroke([[71,90],[194,87],[388,92]],'#8d8070',1.3);
        if(side<0) {
          grid(118,142,27,false);grid(347,650,17,true);
          for(let j=0;j<4;j++){mark(105,582+j*25,7+j);mark(240,583+j*25,4);}
          stroke([[91,618],[177,606],[313,610]],'#81594a',2.8);
          stroke([[511,218],[552,216],[557,307],[592,311]],'#6e5945',2);
          for(let j=0;j<5;j++)mark(570,255+j*26,3+j%2);
          for(let j=0;j<5;j++)mark(91+r()*5,804+28*j,10-j);
          stroke([[88,846],[135,830],[200,833]],'#865b4a',2);
        } else {
          grid(92,148,31,true);
          // Rolled-up pot totals: columns of hurried numerals, fraction bars, arrows and a correction.
          const digits=[[[1,3],[6,0],[4,12]],[[0,3],[3,0],[7,1],[7,4],[0,12],[8,11]],[[6,0],[0,1],[0,6],[6,5],[7,10],[3,12],[-1,11]],[[1,1],[6,0],[7,5],[2,6],[6,7],[6,11],[1,12]]];
          for(let row=0;row<5;row++){
            const y=642+row*42;
            for(let col=0;col<3;col++) {
              const x=98+col*106+r()*4;
              for(let n=0;n<2+(row+col)%2;n++)stroke(digits[Math.floor(r()*4)].map(([a,b])=>[x+n*13+a*1.3,y+b*1.35+r()]),'#4f514b',2.6);
              if(col<2)stroke([[x+48,y+15],[x+58,y+2]],'#626058',2);
            }
          }
          stroke([[88,757],[255,735],[446,739]],'#894f40',3);
          stroke([[500,639],[534,641],[529,808],[567,811]],'#6f6350',2.6);
          mark(553,788,7);mark(551,830,6);
        }
      } else if(kind==='history') {
        for(let group=0;group<6;group++) {
          const y=69+group*150;
          g.fillStyle='#76776c';g.fillRect(55,y,44,5);stroke([[109,y+4],[701,y+4]],'#838477',1.4);
          for(let row=0;row<6;row++)for(let col=0;col<5;col++){
            let x=56+col*130;g.fillStyle=row===4?'#575b54':'#71766b';
            for(let n=0;n<4+(col+row)%3;n++){let line=2+r()*12;g.fillRect(x,y+21+row*13,line,2.3);x+=line+2+r()*4;}
          }
        }
        // A dried ring is mostly bare paper with pigment carried to its outer edge.
        g.save();g.translate(470,405);g.scale(1,.86);
        for(let i=0;i<360;i++){let a=i*TAU/360;if(Math.sin(a*4+.9)+r()*.9<-.32)continue;
          g.beginPath();g.strokeStyle='rgba(99,62,29,'+(.08+r()*.24)+')';g.lineWidth=2+r()*5;g.arc(0,0,154+r()*2,a,a+.038);g.stroke();}
        g.restore();
      } else if(kind==='index') {
        for(let y=140;y<960;y+=95)stroke([[32,y],[733,y]],'rgba(57,84,90,.46)',2);
        stroke([[88,40],[88,985]],'rgba(114,70,57,.48)',2);
        for(let j=0;j<4;j++){mark(118,228+j*95,8);mark(302,226+j*95,5+j);}
      } else {mark(116,355,11);mark(124,462,8);stroke([[94,473],[494,441]],'#766c4d',2);}
    });
  }
  function sheet(w,d,mat,parent,x,y,z,yaw=0,lift=.0015,fold=0) {
    const geo=new T.PlaneGeometry(w,d,24,12);geo.rotateX(-Math.PI/2);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)/w+.5,v=pos.getZ(i)/d+.5,across=fold<0?1-u:u;
      const curl=lift*(.14*Math.sin(v*6+u*2)+Math.pow(v*u,5)+.44*Math.pow((1-v)*(1-u),6));
      const bind=fold ? .0045*Math.sin(Math.min(1,across/.18)*Math.PI*.51)*Math.exp(-across*3)-.0028*Math.exp(-across*across/.0015) : 0;
      pos.setY(i,curl+bind);
    }
    geo.computeVertexNormals(); const mesh=prop(geo,mat,parent,x,y,z);mesh.rotation.y=yaw;return mesh;
  }
  const textPaper=(kind,seed,side)=>flat('#fffaf0',.89,{map:paperArt(kind,seed,side),side:T.DoubleSide,metalness:0});
  const bookcloth=kit.clothMaterial(renderer,{color:'#323e37',repeat:5,sheen:.18});
  const leaves = flat('#ae9f89'), pageEdge=flat('#978a74');
  const notebook = group(set,.062,.001,.036,-.161);
  block(.299,.213,.0028,.004,bookcloth,notebook);
  for(const side of [-1,1]){
    block(.147,.208,.006,.0022,pageEdge,notebook,side*.074,.0021,0);
    for(let i=0;i<4;i++)sheet(.147-i*.0002,.209-i*.0002,leaves,notebook,side*(.0745-i*.00017),.0071+i*.0007,.00024*i,side*(i*.0008-.004),.0018,side);
    sheet(.147,.209,textPaper('grid',31+side,side),notebook,side*.0736,.0102,0,0,.002,side);
  }
  const ribbon=flat('#70402c',.96);
  sheet(.006,.043,ribbon,notebook,.0006,.002,.112,.17,.0005);
  const rset=rng(924);
  const rubber=flat('#191e20',.85), bakelite=flat('#303535',.43);
  const ceramic=kit.bake(renderer,{size:512,srgb:true,body:`vec4 bake(vec2 uv){
    float speck=smoothstep(.77,.96,vnoise(uv*420.,420.))*.42;
    float wash=fbm(uv*vec2(3.,1.),6.);
    return vec4(vec3(.77,.80,.72)*(.82+.32*wash-speck),1.); }`});
  const glaze=new T.MeshPhysicalMaterial({color:'#51645c',map:ceramic,roughness:.24,clearcoat:.65,clearcoatRoughness:.16});
  const porcelain=new T.MeshPhysicalMaterial({color:'#bdaf90',map:ceramic,roughness:.32,clearcoat:.43});
  const carbon=flat('#252522',.67), coffee=flat('#1c100e',.18,{metalness:.12});
  const aoField=new kit.ContactShadowField();
  const AO=(parent,x,z,r,strength=.4,y=.00025,stretch=1)=>{
    aoField.add(x,y,z,r*stretch,strength,r);
  };
  const repeat=(geo,mat,parent,items,cast=true)=>{
    const m=new T.InstancedMesh(geo,mat,items.length),o=new T.Object3D();
    items.forEach(({x=0,y=0,z=0,ry=0,rz=0,rx=0,sx=1,sy=1,sz=1},i)=>{
      o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);
    });
    m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere?.();
    m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;
  };
  // The hand histories were machine printed, folded in half, then flattened with the coffee cup.
  const history=group(set,.096,.0003,-.145,.061);
  const histMat=textPaper('history',39),blank=flat('#a89f8c');
  for(let i=0;i<7;i++) sheet(.152,.204,blank,history,(rset()-.5)*.005,.00035+i*.00052,(rset()-.5)*.004,(rset()-.5)*.046,.0008);
  sheet(.152,.204,histMat,history,.001,.004,0,-.014,.0019);
  const clip = group(history,-.055,.0047,-.094,-.055);
  const clipSteel=flat('#575c59',.32,{metalness:.83});
  const jaws=new T.Shape();jaws.moveTo(-.008,0);jaws.lineTo(-.0068,.002);jaws.lineTo(-.002,.009);jaws.quadraticCurveTo(.001,.013,.005,.009);
  jaws.lineTo(.009,.002);jaws.lineTo(.008,.001);jaws.lineTo(.004,.008);jaws.quadraticCurveTo(.001,.011,-.001,.008);jaws.closePath();
  const jaw=prop(new T.ExtrudeGeometry(jaws,{depth:.028,bevelEnabled:true,bevelSegments:2,bevelSize:.00028,bevelThickness:.00032,curveSegments:5}),clipSteel,clip,-.014,0,0);jaw.rotation.y=Math.PI/2;
  for(const k of [-1,1])wire([[-.010,.002,k*.006],[-.010,.005,k*.006],[-.006,.018,k*.014],[-.006,.026,k*.021],[0,.028,k*.022],[.006,.026,k*.021],[.006,.018,k*.014],[.010,.005,k*.006]],.00075,steel,clip,26);
  const closed=group(set,-.249,.001,.090,.22);
  block(.131,.186,.0023,.005,bookcloth,closed);
  block(.127,.181,.015,.003,blank,closed,0,.002);
  block(.131,.186,.0023,.005,bookcloth,closed,0,.017);
  block(.006,.185,.0012,.001,rubber,closed,.043,.0192);
  const indexMat=textPaper('index',62),fan=group(set,-.113,.001,-.030,.16);
  for(let i=0;i<5;i++)sheet(.071,.116,indexMat,fan,-i*.014,.001+i*.00065,.004*i,-.59+.15*i,.0014);
  const chipfield=new kit.ChipField(92);
  for(const [name,x,z,n,y] of [['prussian',-.108,-.029,5,.003],['prussian',.031,-.136,8,.0048],['oxblood',.074,-.143,6,.0048],['oxblood',.056,-.184,3,.0048]])
    chipfield.stack(name,x,z,n,{y,mess:.0007});
  set.add(chipfield.build());
  for(const b of chipfield.blobs) AO(set,b.x,b.z,.029,.43,b.y+.0003);
  const [kh,js,back]=await Promise.all(['Kh','Js','back'].map(s=>kit.loadTexture(asset('cover/card_'+s+'.jpg'))));
  const deck=group(set,.238,.0003,-.023,-.21);
  block(.0634,.0888,.013,.003,blank,deck);
  const top=kit.cardMesh(back,back,{faceDown:true});top.position.y=.013;deck.add(top);
  const hole=group(set,-.006,.001,-.122,-.23);
  const first=kit.cardMesh(kh,back),second=kit.cardMesh(js,back);first.rotation.y=-.23;second.rotation.y=.13;
  second.position.set(.023,.001,.013);hole.add(first,second);
  const stickies=group(set,-.247,.0004,.149,-.018),stMat=textPaper('sticky',88);
  for(let i=0;i<6;i++)sheet(.043,.046,stMat,stickies,(i%3)*.047,0,Math.floor(i/3)*.049,(i%2-.5)*.014,.0017);

  // The stepped polar profile includes the unglazed foot and the thick turned-in lip; the handle joins below the rim.
  const mug=group(set,.164,.005,-.174,-.29);
  const stone=flat('#86735d',.92);
  turned([[0,.001],[.024,.001],[.026,0],[.029,.001],[.030,.005],[.030,.008]],stone,mug);
  turned([[.030,.005],[.032,.007],[.033,.013],[.0345,.026],[.036,.060],[.0382,.080],[.039,.084],[.0386,.086],[.0374,.087]],glaze,mug);
  turned([[.0374,.087],[.0358,.0863],[.035,.084],[.034,.074],[.0324,.056],[.028,.018],[0,.015]],porcelain,mug);
  turned([[0,.059],[.0329,.059],[.0333,.0596],[.0333,.0601]],coffee,mug);
  const handle=wire([[.033,.069,0],[.047,.073,0],[.063,.067,0],[.064,.054,0],[.057,.039,0],[.043,.028,0],[.032,.028,0]],.0051,glaze,mug,40,12);
  handle.scale.z=.83;AO(set,.164,-.174,.052,.62,.0051);

  // Keyboard caps have a shrinking skirt, a scooped crown and four filleted corners. Their pitch changes by row.
  const board=group(set,-.065,.001,-.282,.075);
  block(.298,.102,.009,.005,rubber,board,0,0,0,.0018);
  block(.298,.100,.012,.005,enamel,board,0,.006,-.001,.002);
  block(.285,.089,.003,.003,carbon,board,0,.017,0);
  function keycap(w=.0168,d=.0163){
    const shape=slab(T,w,d,.009,.0017,.00085),p=shape.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getY(i)/.009;
      p.setXYZ(i,p.getX(i)*(1-u*.21),p.getY(i)+.0008*(p.getX(i)/(w*.5))**2*u,p.getZ(i)*(1-u*.25)-u*.0011);
    }
    shape.computeVertexNormals();return shape;
  }
  const keys=[],accents=[];
  for(let row=0;row<5;row++){
    let x=-.139;
    const widths=row===4?[1.22,1.22,1.22,6.05,1.22,1.22,1,1,1]:row===0?[...Array(14).fill(1),1.35]:[1.2+row*.15,...Array(row===3?11:12).fill(1),row===3?2.05:1.28];
    for(const [col,width] of widths.entries()){
      const stride=.0184*width;
      const k={x:x+stride/2,y:.019+.00055*(4-row),z:-.036+row*.0181,sx:(stride-.0015)/.0168,rx:(row-1)*.04};
      (row===0&&col===0||col===widths.length-1&&row===2?accents:keys).push(k);x+=stride;
    }
  }
  const caps=keycap(); repeat(caps,flat('#746f64',.52),board,keys);repeat(caps,flat('#6d6455',.54),board,accents);
  const coilpts=[[-.095,.013,-.048],[-.100,.008,-.064],[-.115,.007,-.067]];
  for(let i=0;i<=140;i++){
    const a=i/140*TAU*15;coilpts.push([-.118-i/140*.076,.008+.0055*Math.sin(a),-.073+.0055*Math.cos(a)]);
  }
  coilpts.push([-.213,.004,-.095],[-.238,.003,-.091],[-.265,.003,-.121]);wire(coilpts,.00175,rubber,board,260,7);

  const calculator=group(set,-.255,.001,-.156,-.18);
  block(.071,.112,.0068,.0043,bakelite,calculator,0,0,0,.0015);
  block(.064,.104,.002,.0028,enamel,calculator,0,.006,0);
  block(.054,.019,.0009,.0015,carbon,calculator,0,.0082,-.033);
  block(.048,.013,.0007,.0009,flat('#57635c',.35),calculator,0,.0092,-.033);
  sheet(.062,.025,indexMat,calculator,-.001,.0101,-.034,-.054,.0012);
  const buttons=[];for(let j=0;j<5;j++)for(let i=0;i<4;i++)buttons.push({x:-.021+i*.0141,y:.0088,z:-.012+j*.012,sy:.33,sx:.69,sz:.52});
  repeat(caps,flat('#827e6e',.6),calculator,buttons,false);

  // Brass straightedge with a pierced hanging hole and etched half-millimetre ticks, slipped under the front pages.
  const ruler=group(set,-.064,.0003,.148,-.29);
  const outline=new T.Shape();outline.moveTo(-.075,-.0062);outline.quadraticCurveTo(-.078,0,-.075,.0062);
  outline.lineTo(.076,.0062);outline.lineTo(.076,-.0062);outline.closePath();
  const eye=new T.Path();eye.absarc(-.070,0,.0024,0,TAU,true);outline.holes.push(eye);
  const rule=prop(new T.ExtrudeGeometry(outline,{depth:.0007,bevelEnabled:true,bevelThickness:.00012,bevelSize:.00013,bevelSegments:1,curveSegments:10}),brass,ruler);rule.rotation.x=-Math.PI/2;rule.castShadow=false;
  const ticks=Array.from({length:141},(_,i)=>({x:-.067+i*.001,z:-.0054+(i%10===0?.0019:i%5===0?.0013:.0006),y:.00087,sz:i%10===0?3.8:i%5===0?2.6:1.2}));
  repeat(new T.PlaneGeometry(.00015,.001).rotateX(-Math.PI/2),carbon,ruler,ticks,false);
  const dish=group(set,.318,.001,-.079);
  turned([[0,.001],[.031,.001],[.037,.003],[.042,.010],[.043,.014],[.042,.016],[.040,.016],[.037,.011],[.032,.006],[0,.005]],glaze,dish);
  const clipPts=[[-.003,.001,.005],[-.003,.001,-.007],[-.001,.001,-.010],[.002,.001,-.010],[.0033,.001,-.007],[.0033,.001,.011],[.001,.001,.014],[-.002,.001,.013],[-.0045,.001,.010],[-.0045,.001,-.007],[-.004,.002,-.010]];
  const paperclip=new T.TubeGeometry(new T.CatmullRomCurve3(clipPts.map(p=>V(...p))),28,.00049,5,false);
  repeat(paperclip,steel,dish,Array.from({length:11},(_,i)=>({x:(rset()-.5)*.029,z:(rset()-.5)*.028,y:.0057+i*.00048,ry:rset()*3.9})),false);
  repeat(paperclip,steel,set,[{x:.127,y:.0058,z:-.071,ry:.43},{x:-.072,y:.0021,z:.125,ry:-.51}],false);
  const cup=group(set,.123,.001,-.274,.05);
  turned([[0,.002],[.027,0],[.030,.003],[.031,.067],[.032,.076],[.0315,.078],[.030,.078],[.029,.075],[.027,.008],[0,.006]],enamel,cup);
  const cedar=flat('#ab8254',.86),graphite=flat('#292c2b',.32);
  for(let i=0;i<6;i++){
    const a=i*TAU/6+.3,g=group(cup,Math.cos(a)*.009,.003,Math.sin(a)*.009);
    g.rotation.z=-.14*Math.cos(a);g.rotation.x=.15*Math.sin(a);const l=.118+rset()*.047;
    turned([[.0034,0],[.0035,l]],i%3===0?brass:i%3===1?enamel:carbon,g,0,0,0,6);
    turned([[.0035,l],[.00075,l+.006]],cedar,g,0,0,0,6);
    turned([[.00075,l+.006],[0,l+.008]],graphite,g,0,0,0,6);
  }
  const tape=group(set,-.160,.001,-.145,-.25);
  turned([[.015,0],[.026,0],[.0265,.001],[.0264,.014],[.026,.015],[.015,.015]],flat('#9e927b',.38,{metalness:.09}),tape);
  turned([[.015,.015],[.0135,.015],[.0134,0],[.015,0]],blank,tape);
  const phone=group(set,-.373,.001,-.102,-.33);
  block(.070,.139,.007,.009,ink,phone,0,0,0,.0016);
  block(.068,.136,.0008,.008,flat('#343b3e',.41),phone,0,.007);
  turned([[.005,.0078],[.0055,.0080],[.0053,.0097],[.004,.010],[0,.010]],ink,phone,-.023,0,-.054);
  const jack=group(set,-.185,.001,.151,.2);
  const lead=[];for(let i=0;i<=55;i++){const a=i/55*TAU*1.64;lead.push([.042*Math.cos(a)+.004*i/55,.00085+i/55*.0011,.028*Math.sin(a)+i/55*.013]);}
  lead.push([-.018,.001,.052],[-.030,.001,.052],[-.042,.002,.046]);wire(lead,.00076,rubber,jack,95);
  wire([[.042,.001,0],[.058,.001,-.012],[.061,.001,-.035],[.047,.001,-.046]],.00074,rubber,jack);
  for(const [x,z,ry] of [[-.043,.046,-1],[.047,-.046,.5]]){
    const bud=group(jack,x,.003,z,ry);bud.rotation.z=1.38;
    turned([[.0011,-.011],[.0016,-.010],[.0017,-.004],[.0036,-.002],[.005,.001],[.0053,.005],[.0042,.007],[.0024,.0076],[0,.0076]],bakelite,bud,0,0,0,20);
  }

  // Spun brass with a blackened saddle, swivel, rolled lip and warm lacquer inside. The bulb sits behind the lip.
  const patina=kit.bake(renderer,{size:512,srgb:true,body:`vec4 bake(vec2 uv){
    float oxid=fbm(uv,5.)*.65+fbm(uv*vec2(1.,3.),15.)*.35;
    float thread=.025*sin(uv.y*2300.) + .04*vnoise(uv*vec2(12.,970.),12.);
    return vec4(mix(vec3(.47,.36,.26),vec3(.98,.92,.80),smoothstep(.31,.70,oxid))+thread,1.);}`});
  const oldBrass=kit.metalMaterial(renderer,{color:'#bf9b62',roughness:.31,repeat:2});oldBrass.map=patina;
  const lampBase=group(set,.274,0,-.193);
  turned([[0,.001],[.054,.001],[.060,.002],[.063,.004],[.0635,.007],[.062,.009],[.057,.012],[.055,.016],[.040,.022],[.023,.023],[.022,.025],[0,.025]],enamel,lampBase);
  turned([[.0618,.0065],[.063,.0072],[.0625,.0083],[.0618,.0088]],oldBrass,lampBase);
  turned([[.014,.022],[.013,.030],[.009,.033],[.008,.038],[.006,.040]],oldBrass,lampBase,.012,0,-.011);
  wire([[.012,.032,-.011],[.022,.081,-.016],[.027,.154,-.012],[.025,.219,.005],[.012,.242,.053],[-.047,.219,.108]],.0045,oldBrass,lampBase,47,12);
  const shade=group(set,.191,.151,-.068);shade.rotation.set(-.28,0,-.34);
  turned([[.084,0],[.0848,.0015],[.0844,.0042],[.0805,.012],[.071,.027],[.059,.042],[.043,.055],[.029,.062],[.021,.066],[.020,.072],[0,.072]],oldBrass,shade,0,0,0,72);
  const reflector=flat('#d0af78',.44,{metalness:.28,emissive:'#ffd39a',emissiveIntensity:1.0});
  turned([[0,.060],[.020,.060],[.040,.050],[.057,.038],[.069,.022],[.081,.001],[.0836,-.0002]],reflector,shade,0,0,0,72);
  const rim=flat('#b98f5c',.33,{metalness:.72,emissive:'#ffba68',emissiveIntensity:.45});
  turned([[.0825,0],[.0832,-.0012],[.0845,-.0008],[.0851,.0003],[.0847,.002]],rim,shade,0,0,0,72);
  turned([[.012,.068],[.014,.072],[.012,.087],[.009,.091],[0,.091]],enamel,shade);
  const switchKnob=turned([[.011,0],[.010,.004],[.009,.006],[.006,.0068],[0,.007]],oldBrass,shade,.011,.078,0,32);switchKnob.rotation.z=-Math.PI/2;
  wire([[.035,.005,-.025],[.074,.003,-.07],[.050,.002,-.13],[.072,.002,-.20]],.0018,rubber,lampBase);

  // A mark on the boards stops exactly where the desk lip has been rubbed smooth by a forearm.
  const deskWear=kit.canvasTexture(1536,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);const r=rng(356);
    for(let i=0;i<1140;i++) {
      const x=r()*w,y=h*(.42+.55*r());
      g.strokeStyle=r()<.5?'rgba(148,108,76,.27)':'rgba(29,19,13,.35)';
      g.lineWidth=.22+r()*.49;g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+6,y+1,x+3+r()*25,y+(r()-.5)*3.3);g.stroke();
    }
    for(let i=0;i<480;i++){const x=r()*w;g.fillStyle='rgba(164,122,83,'+(.04+r()*.17)+')';g.fillRect(x,h-2-r()*1.6,1+r()*12,.5+r()*1.5);}
  });
  prop(new T.PlaneGeometry(1.65,.55).rotateX(-Math.PI/2),flat('#e0d0bc',.83,{map:deskWear,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),set,-.065,.00008,-.068).castShadow=false;

  // Stock used in the last session: an abraded eraser in its sleeve, two dividers, a hand-sharpened checking pencil.
  const flags=group(notebook);
  const tabStock=[flat('#867c55',.82),flat('#925e46',.82),flat('#747f78',.86)];
  for(const [i,z] of [-.059,-.039,.060].entries()){
    const tab=sheet(.020,.012,tabStock[i],flags,.148,.006+i*.0006,z,.018*(i-1),.0012);
    tab.rotation.z=-.057;
  }
  const pencil=group(set,-.061,.004,-.104,-.40);pencil.rotation.z=-Math.PI/2+.017;
  turned([[.0028,-.047],[.00335,-.047],[.00335,.041]],flat('#804837',.60),pencil,0,0,0,6);
  turned([[.00335,.041],[.0016,.0475],[.00065,.053]],cedar,pencil,0,0,0,6);
  turned([[.00067,.052],[.00023,.055],[0,.0556]],flat('#592e22',.88),pencil,0,0,0,12);
  turned([[.0034,-.049],[.0035,-.048],[.0035,-.041],[.00335,-.0402]],oldBrass,pencil);
  turned([[0,-.053],[.0028,-.053],[.0031,-.052],[.0031,-.049]],flat('#73564b',.94),pencil);
  const eraser=group(set,-.012,.001,-.103,-.20);
  block(.027,.014,.0085,.0025,flat('#999683',.97),eraser,0,0,0,.0014);
  block(.016,.0147,.0088,.0015,flat('#384544',.81),eraser,.003,.0002,0,.0005);
  const receipt=group(set,.195,.001,.108,.22);
  sheet(.043,.085,textPaper('history',5),receipt,0,0,0,0,.0065);
  // The rim left a weaker second print when the mug was put down at the edge of the open notebook.
  const rimPrint=kit.canvasTexture(256,256,(g,w,h)=>{
    const r=rng(19);g.clearRect(0,0,w,h);g.translate(w*.49,h*.52);
    for(let i=0;i<400;i++){let a=i/400*TAU;if(Math.sin(a*2-.3)+r()*.5<.35)continue;
      g.strokeStyle='rgba(100,67,37,'+(.07+r()*.25)+')';g.lineWidth=1+r()*3;
      g.beginPath();g.arc(0,0,103+r()*1.7,a,a+.024);g.stroke();}
  });
  const ringMark=prop(new T.PlaneGeometry(.066,.066).rotateX(-Math.PI/2),flat('#bc9a71',.94,{map:rimPrint,transparent:true,depthWrite:false}),history,-.019,.0056,.047);
  ringMark.castShadow=false;
  const darkGlass=flat('#302c28',.33,{metalness:.22});
  block(.023,.0055,.0005,.0005,darkGlass,calculator,.012,.0088,-.047).castShadow=false;
  repeat(new T.PlaneGeometry(.00033,.0048).rotateX(-Math.PI/2),clipSteel,calculator,[0,1,2].map(i=>({x:.006+i*.006,y:.00935,z:-.047})),false);
  // Small wear patches on the spacebar and home row are partly polished into the mould texture.
  const capsPolish=flat('#615e55',.27);
  repeat(slab(T,.006,.004,.00019,.0018,.00005),capsPolish,board,[{x:-.018,y:.02876,z:.033,sx:2.6},{x:-.027,y:.02902,z:.0006}],false);

  const windowGroup=group(set,.055,0,-.438);
  const sash=flat('#36494e',.57,{metalness:.37});
  block(1.53,.054,.014,.002,sash,windowGroup,0,.002,.065,.0009);
  block(1.53,.003,.006,.001,sash,windowGroup,0,.015,.049);
  block(1.53,.004,.009,.001,sash,windowGroup,0,.015,.062);
  block(1.53,.012,.005,.001,sash,windowGroup,0,.058,-.026);
  block(1.49,.048,.010,.001,sash,windowGroup,0,-.038,0);
  block(.016,.023,.32,.001,sash,windowGroup,-.12,-.14,-.010);
  block(.011,.023,.32,.001,sash,windowGroup,.36,-.14,-.010);
  windowGroup.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  jack.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  set.add(aoField.build());
  await yieldFrame?.();
  const outside=kit.canvasTexture(1024,256,(g,w,h)=>{
    const gradient=g.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#284451');gradient.addColorStop(.52,'#314652');gradient.addColorStop(1,'#162733');
    g.fillStyle=gradient;g.fillRect(0,0,w,h);
    const r=rng(19);
    for(let i=0;i<65;i++){let x=r()*w,roof=52+r()*98,bw=9+r()*54;g.fillStyle=r()<.5?'#1b303b':'#172c38';g.fillRect(x,roof,bw,h-roof);
      g.fillStyle='rgba(141,165,169,.34)';for(let j=0;j<7;j++)if(r()<.7)g.fillRect(x+4+r()*(bw-8),roof+9+r()*75,1+r()*3,2);}
  });
  const windowPane=prop(new T.PlaneGeometry(2.6,.52),new T.MeshBasicMaterial({map:outside,color:'#a3b4b6'}),windowGroup,0,-.205,-.25);
  windowPane.castShadow=false;
  const street=kit.bokehPoints([
    [-.36,-.060,'#86adbf',.0028,.95],[-.354,-.064,'#6897ad',.002,.65],[-.18,-.078,'#a4b9bd',.0021,1.1],
    [.043,-.051,'#b0c3c8',.003,1.05],[.054,-.047,'#7fa2b4',.0026,1.0],[.094,-.033,'#7899a7',.002,.52],
    [.25,-.069,'#acc5d2',.003,1.2],[.272,-.067,'#9bbdc2',.0027,.65],
  ].map(([x,y,color,size,power])=>({position:[x,y,-.65],size,color,power})),look,{softness:.30});scene.add(street);

  // The tapered cone, knurled section, hex flats, ferrule, sprung clip and clicker are a single moving body.
  const wrist = group(scene), pen = group(wrist);
  const barrel = kit.metalMaterial(renderer,{color:'#52585b',roughness:.39,repeat:2});
  const gripMat = flat('#727779',.39,{metalness:.78});
  const knurl = kit.bake(renderer,{size:512,normal:.0022,body:`float height(vec2 uv) {
    vec2 q=uv*vec2(32.,40.);
    return min(abs(fract(q.x+q.y)-.5),abs(fract(q.x-q.y)-.5)); }`});
  gripMat.normalMap = knurl; gripMat.normalScale = new T.Vector2(.75,.75);
  const hex = turned([[.00385,-.052],[.00445,-.0514],[.00445,.0325],[.004,.0332]],barrel,pen,0,0,0,6);
  hex.material.flatShading = true;
  turned([[.0029,-.062],[.0036,-.061],[.00365,-.054],[.0043,-.0534],[.0043,-.0518],[.0039,-.0516]],ink,pen);
  turned([[0,-.0697],[.0026,-.0697],[.0030,-.0691],[.0030,-.062]],brass,pen);
  turned([[.0038,.033],[.00425,.0336],[.00425,.0528],[.00385,.0536]],gripMat,pen);
  turned([[.00385,.0535],[.00365,.0556],[.0021,.0623],[.0013,.066],[.00085,.067]],steel,pen);
  turned([[.00087,.0668],[.0006,.0692],[.0002,.070],[0,.070]],brass,pen,0,0,0,16);
  for(const y of [.0345,.0513])turned([[.00423,y],[.00435,y+.00025],[.00424,y+.00052]],steel,pen,0,0,0,32);
  // Pressed brass ribbon; its return bend holds the clip a fraction of a millimetre clear of the barrel.
  const clipSection = new T.Shape(); clipSection.moveTo(-.0014,0);clipSection.lineTo(.0014,0);clipSection.lineTo(.00135,.00058);clipSection.lineTo(-.00135,.00058);clipSection.closePath();
  const clipPath = new T.CatmullRomCurve3([[.003,-.055,0],[.0058,-.054,0],[.0061,-.049,0],[.0058,-.032,0],[.0056,-.024,0],[.00445,-.022,0],[.0057,-.020,0]].map(p=>V(...p)));
  prop(new T.ExtrudeGeometry(clipSection,{extrudePath:clipPath,steps:28,bevelEnabled:false}), brass,pen);

  // The pen and the solve share wrist coordinates. The deterministic start pose also makes a direct seek reproducible.
  const handData=await loadHand(),skin=H.skinMaterial(renderer,{tone:'#bd9984',roughness:.58});
  const hand = new H.Hand(handData,{material:skin});
  const sharedSkin=skin.onBeforeCompile;
  skin.onBeforeCompile=shader=>{
    sharedSkin(shader);
    shader.uniforms.wbRest={value:hand.rig.matrix};
    shader.uniforms.wbFold={value:[2,3,7,8,12,13,17,22].map(i=>new T.Matrix4().fromArray(handData.joints[i].inverse))};
    shader.fragmentShader=shader.fragmentShader.replace('varying vec3 vRest;', 'uniform mat4 wbRest; uniform mat4 wbFold[8]; varying vec3 vRest;').replace('#include <color_fragment>', `#include <color_fragment>
      vec3 wp=(wbRest*vec4(vRest,1.)).xyz;
      float dors=smoothstep(-.006,.004,wp.y)*smoothstep(-.115,-.075,wp.z);
      float vein=exp(-abs(wp.x-.012-.006*sin(wp.z*72.)-.003*cos(wp.z*156.))*540.);
      vein+=.66*exp(-abs(wp.x+.016+.004*sin(wp.z*89.+.3)-wp.z*.10)*710.);
      diffuseColor.rgb*=1.-vec3(.12,.049,.023)*vein*dors;
      for(int i=0;i<8;i++){
        vec3 q=(wbFold[i]*vec4(vRest,1.)).xyz;
        float crown=smoothstep(.001,.0065,q.y)*(1.-smoothstep(.004,.010,abs(q.x)));
        float z=q.z+.001*cos(q.x*260.)+.0005*sin(q.x*720.+float(i));
        float crease=exp(-abs(z)*1700.)+.62*exp(-abs(z-.0023)*2400.);
        diffuseColor.rgb*=1.-crown*crease*vec3(.16,.20,.20);
      }`);
  };
  skin.customProgramCacheKey=()=> 'workbench-skin';
  wrist.add(hand.root);
  const sleeve = H.makeSleeve({jacket,shirt:kit.clothMaterial(renderer,{color:'#606365',repeat:18,sheen:.21}),cuff:.015,length:.49});
  hand.root.add(sleeve); sleeve.rotation.set(-.10,.10,.06);
  // The supports are measured in wrist space, in mm. On the fast middle half of the turn the shaft
  // rides the dorsal side of the IP joint. The ends of this spline creep round the fleshy tip.
  const holdC=V(-.014025,-.061639,-.111103), holdD=V(.58047,.79756,.16418).normalize();
  const thumbNormal=V(.75443,-.45088,-.47701).normalize(), dorsal=V(-.95,-.08,-.25).normalize();
  const across=V().crossVectors(thumbNormal,dorsal).normalize(), rollToBack=thumbNormal.angleTo(dorsal);
  const support=new T.CatmullRomCurve3([
    [-14.025,-61.639,-111.103],[-13.7,-61.7,-111.3],[-13,-62.4,-112.7],[-14.1,-63.9,-115.6],
    [-19.2,-65.4,-119.2],[-28,-64.2,-120],[-35.7,-59.5,-115.9],[-40.1,-54.3,-110.6],
    [-39.2,-49.9,-105.3],[-36.7,-47.9,-102.7],[-36.8,-47.8,-102.6],[-36.8,-47.8,-102.6],
    [-36.6,-47.8,-102.5],[-36.3,-47.8,-102.5],[-36,-47.8,-102.4],[-35.7,-47.7,-102.3],
    [-36.5,-47.8,-102.5],[-38.7,-48,-103.1],[-37.9,-47.9,-102.9],[-36.7,-47.8,-102.6],
    [-36.7,-48.3,-103.1],[-36.2,-50.1,-104.9],[-34.7,-53,-108],[-34.1,-58.2,-114],
    [-29.6,-63.7,-119.8],[-21.6,-65.2,-119.7],[-15.9,-64.4,-116.9],[-13.4,-63,-114],
    [-13.2,-62,-112.1],[-13.8,-61.7,-111.2],[-14.025,-61.639,-111.103],
  ].map(p=>V(...p).multiplyScalar(.001)),false,'catmullrom',.44);
  const fingers=['thumb','index','middle'];
  const contact=[thumbNormal.clone().negate(),thumbNormal.clone().applyAxisAngle(holdD,.532),thumbNormal.clone().applyAxisAngle(holdD,.206)];
  const station=[0,-.020286,-.006155], up=V(0,1,0);
  const restPose=[[.493,.29555,.03681,0],[.63859,.63353,-.11057,-.12026],[.56537,.97411,-.15735,-.25631]];
  // Middle pushes then folds out of the sweep. Index clears to the radial side, then closes first.
  const middleKeys=[
    [0,.565,.974,-.157],[.033,.45,1.07,-.04],[.050,.23,1.105,.028],[.067,.28,1.26,.04],[.083,.35,1.50,.125],[.10,.58,1.54,.12],
    [.15,.83,1.54,.04],[.21,1.02,1.25,-.10],[.65,1.05,1.25,-.12],[.80,.89,1.54,-.03],
    [.86,.69,1.51,.14],[.90,.24,1.38,.13],[.94,.28,1.20,-.012],[.967,.30,.89,-.10],[1,.565,.974,-.157],
  ];
  const direction=V(),c=V(),axis=V(),tmp=V(),target=V(),viewDir=V(),penWorld=V(),focusGrid=V();
  const rollQ=new T.Quaternion(),inPen=new T.Quaternion(),spinNormal=V();
  const debug=new URLSearchParams(globalThis.location?.search).get('workbenchView');
  const q=new URLSearchParams(globalThis.location?.search);
  const altView=q.get('view')==='alt'||(q.get('view')!=='main'&&(++visits%2===0));
  const miss=[0,0,0];
  function action(t) {
    const phaseTime=phase(t),u=kit.clamp(phaseTime);
    const cyc = (((t + 0.15) % SPIN_CYCLE + SPIN_CYCLE) % SPIN_CYCLE) / SPIN_CYCLE;
    const lift=smooth(0,.31,u)*(1-smooth(.64,1,u)), atRest=1-smooth(0,.12,u)*(1-smooth(.87,1,u));
    const theta=TAU*(.15*smooth(0,.42,u)+.70*smooth(.13,.84,u)+.15*smooth(.55,1,u));
    // Natural rhythmic hand up-and-down bobbing + gentle wrist wave synced to each continuous pen spin!
    const bobY = Math.sin(cyc * TAU - .85) * .0068 + Math.sin(t * 1.85) * .0034;
    const bobX = Math.cos(cyc * TAU - .4) * .0024;
    const bobPitch = Math.sin(cyc * TAU - .55) * .062 + Math.sin(t * 1.75) * .022;
    const bobRoll = Math.cos(cyc * TAU - .65) * .048;
    const tap=Math.sin(2.5*t+.4*Math.sin(t))*.016*atRest;
    wrist.position.set(.156 + bobX + drift(t,2)*.0014, .092 + bobY + drift(t,3)*.001, .106 + drift(t,4)*.0012);
    wrist.rotation.set(.062 + bobPitch + drift(t,5)*.010 + tap, .78 + drift(t,7)*.016, -1.04 + bobRoll + .024*drift(t,8), 'YXZ');
    wrist.updateMatrixWorld(true);
    // Ring and little finger: loosely bent, never still — they ride the same breath as the wrist and the little
    // finger is tucked a touch deeper than the ring, so it reads shorter, as a hand actually does.
    const soft=Math.sin(cyc*TAU-1.15)*.026+Math.sin(t*1.7+.6)*.009;
    hand.cup=.38;hand.set('ring',{a:1.00+soft,b:1.20+soft*.8,c:.72+soft*.6,s:-.02});hand.set('pinky',{a:1.26+soft*1.1,b:1.48+soft*.9,c:.90+soft*.6,s:-.07});
    for(let i=0;i<3;i++){
      const [a,b,s,twist]=restPose[i];hand.set(fingers[i],{a,b,c:b*(i ? .66 : .6),s,twist});
    }
    hand.apply();hand.root.updateMatrixWorld(true);

    support.getPoint(u,c);
    spinNormal.copy(thumbNormal).applyAxisAngle(across,rollToBack*lift);
    const clearance=.00075*smooth(.09,.105,u)*(1-smooth(.128,.146,u))+.0009*smooth(.758,.78,u)*(1-smooth(.79,.813,u));
    c.addScaledVector(spinNormal,clearance);
    axis.copy(holdD).applyAxisAngle(across,rollToBack*lift).applyAxisAngle(spinNormal,theta);
    const tilt=.010*Math.sin(t*2.45)*atRest;
    axis.applyAxisAngle(thumbNormal,tilt);
    pen.position.copy(c).addScaledVector(axis,-.0075);
    // Use the support normal as the second basis vector. This avoids a half-turn in the clip
    // when the travelling shaft passes through the antipode of setFromUnitVectors.
    spinNormal.addScaledVector(axis,-spinNormal.dot(axis)).normalize();
    direction.crossVectors(spinNormal,axis).normalize();
    pen.quaternion.setFromRotationMatrix(frame.makeBasis(direction,tmp.copy(axis).negate(),spinNormal));
    pen.quaternion.multiply(rollQ.setFromAxisAngle(up,1.1-Math.PI+.19*Math.sin(t*2.45)*atRest+.36*Math.sin(theta)));
    inPen.copy(pen.quaternion).invert();

    // Intersect each pad ray with the flat of the hexagon, including barrel roll.
    const free=smooth(0,.023,u)*(1-smooth(.979,1,u));
    if(free<1)for(let i=0;i<3;i++){
      const n=target.copy(contact[i]).applyAxisAngle(thumbNormal,tilt);
      tmp.copy(n).applyQuaternion(inPen);
      const a=Math.atan2(tmp.x,tmp.z),faceAngle=((a% (Math.PI/3))+Math.PI/3)%(Math.PI/3)-Math.PI/6;
      const radius=.00445*Math.cos(Math.PI/6)/Math.cos(faceAngle);
      n.multiplyScalar(radius).add(holdC).addScaledVector(tmp.copy(holdD).applyAxisAngle(thumbNormal,tilt),station[i]);
      wrist.localToWorld(n);
      miss[i]=hand.reach(fingers[i],n,{pad:1,iterations:8});
    }
    if(u>0) {
      const open=smooth(0,.21,u)*(1-smooth(.78,1,u)),clear=smooth(.721,.759,u)*(1-smooth(.791,.821,u));
      const [a,b,s]=restPose[1],idx=hand.pose.index;
      idx.a=lerp(idx.a,lerp(a,-.08,open)-.14*clear,free);
      idx.b=lerp(idx.b,lerp(b,.38,open)-.065*clear,free);idx.c=idx.b*.66;
      idx.s=lerp(idx.s,lerp(s,-.19,open)-.13*clear,free);
      const next=middleKeys.findIndex(row=>row[0]>=u),lo=middleKeys[next-1],hi=middleKeys[next];
      const f=smooth(lo[0],hi[0],u),mid=hand.pose.middle;
      const flick=smooth(.049,.072,u)*(1-smooth(.078,.096,u));
      mid.a=lerp(mid.a,lerp(lo[1],hi[1],f)-.08*flick,free);
      mid.b=lerp(mid.b,lerp(lo[2],hi[2],f),free);mid.c=mid.b*.66;
      mid.s=lerp(mid.s,lerp(lo[3],hi[3],f)+.08*flick,free);
    }
    hand.apply();
    penWorld.copy(c);wrist.localToWorld(penWorld);
  }
  const frame=new T.Matrix4(), benchPivot=V();
  notebook.updateWorldMatrix(true,false);
  notebook.localToWorld(focusGrid.set(-.0909,.0117,-.0397));
  if(debug==='probe')globalThis.__bench={action,phase,hand,pen,wrist,miss,T};
  // Light from the shade and the broad, cool reflection of the off-screen monitor.
  shade.updateWorldMatrix(true,false);
  const lamp=shade.localToWorld(V(0,-.003,0));
  // Merge all static desk props and pen sub-parts by material (cuts ~250 draw calls down to ~45).
  kit.mergeStatic(set);
  kit.mergeStatic(pen);
  const key=new T.SpotLight('#ffdbb3',.68,2,1.08,.87,2);
  key.position.copy(lamp);key.target.position.set(.107,.025,.044);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=.025;key.shadow.camera.far=1.2;key.shadow.radius=3.2;key.shadow.bias=-.00018;key.shadow.normalBias=.00025;
  const monitor=new T.SpotLight('#6993b8',.95,2,1.08,.91,2);
  monitor.position.set(-.48,.36,-.38);monitor.target.position.set(-.11,0,-.23);
  const spill=new T.PointLight('#ffdfbd',.13,1.1,2);spill.position.copy(lamp);
  const bounce=new T.PointLight('#ffdec2',.021,.7,2);bounce.position.set(-.060,.091,.155);
  scene.add(key,key.target,spill,bounce,monitor,monitor.target,new T.HemisphereLight('#809cb0','#46372d',.53));
  const cone=kit.lightCone({top:.044,bottom:.21,height:.33,color:'#ecad73',strength:.012});
  cone.position.copy(lamp);cone.quaternion.setFromUnitVectors(V(0,-1,0),V().subVectors(key.target.position,lamp).normalize());scene.add(cone);
  const rand = rng(42); const dust=kit.bokehPoints(Array.from({length:58},()=>({position:[.04+rand()*.22,.03+rand()*.21,-.15+rand()*.22],color:'#edbd88',size:.00021,power:.08+.1*rand()})),look,{drift:.009,softness:.5});
  scene.add(dust);
  return {scene,camera,look,
    update(t,dt,view) {
      action(t);
      const s=t/meta.duration;
      camera.position.set(-.006-.025*s+drift(t*.65,1)*.0016,.365-.035*s+drift(t*.64,2)*.0015,.485-.056*s+drift(t*.64,3)*.0013);
      benchPivot.set(-.030+.011*s-Math.max(0,1.6-view.aspect)*.036,.043,.005);
      camera.lookAt(benchPivot);
      camera.rotateZ(-.021+.002*drift(t*.7,3));
      if(debug==='side'){camera.position.copy(penWorld).add(tmp.set(-.16,.07,-.32)); camera.lookAt(penWorld);}
      else if(debug==='overhead'){camera.position.copy(penWorld).add(tmp.set(-.042,.33,.006));camera.lookAt(penWorld);}
      else if(altView){camera.position.copy(penWorld).add(tmp.set(.008,.055,.315));camera.lookAt(penWorld);camera.rotateZ(-.02);}
      else { kit.applyLookParallax(camera,view.pointer,{pivot:benchPivot,yaw:.10,pitch:.065,shiftX:.048,shiftY:.024,roll:.014,minY:.14}); }
      if(debug)globalThis.__workbenchMiss=phase(t)<=0?miss.map(x=>+(x*1000).toFixed(3)):null;
      camera.getWorldDirection(viewDir);
      const rack=smooth(11.8,12.65,t)*(1-smooth(13.65,14.55,t));
      look.focus=tmp.copy(penWorld).lerp(focusGrid,rack).sub(camera.position).dot(viewDir);
      dust.userData.tick(t,view.height);street.userData.tick(t,view.height);
    },
    dispose(){
      scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
      if(debug){if(globalThis.__bench?.hand===hand)delete globalThis.__bench;delete globalThis.__workbenchMiss;}
      hand.dispose();env.dispose();key.shadow.dispose();
    }
  };
}
