// Metres, Y up. The room is built once per location. Its mirror image and the key
// light's depth map share the same mesh, including the bevels on the joinery.
export const MATERIAL = Object.freeze({
  plaster: 0,
  walnut: 1,
  metal: 2,
  felt: 3,
  leather: 4,
  stone: 5,
  street: 6,
  water: 7,
  facade: 8,
  lamp: 9,
  monitor: 10,
  terrain: 11,
  travertine: 12,
  rangeScreen: 13,
  fourTables: 14,
  lettering: 15,
  print: 16,
  glass: 17,
  linen: 18,
  gridPaper: 19,
  signalLamp: 20,
  signalText: 21,
});

const TAU = 2 * Math.PI;
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((v, x, i) => v + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const len = Math.hypot(...v) || 1;
  return v.map((x) => x / len);
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
function matrixProduct(a, b) {
  return new Float32Array(
    Array.from({ length: 16 }, (_, i) => {
      const row = i % 4,
        col = i - row;
      return a[row] * b[col] + a[row + 4] * b[col + 1] + a[row + 8] * b[col + 2] + a[row + 12] * b[col + 3];
    })
  );
}
function viewProjection(eye, target, focal, aspect, mirror = false) {
  const z = unit(sub(eye, target)),
    x = unit(cross([0, 1, 0], z)),
    y = cross(z, x);
  const view = [
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    -dot(x, eye),
    -dot(y, eye),
    -dot(z, eye),
    1,
  ];
  const near = 0.12,
    far = 220;
  const projection = [
    focal / aspect,
    0,
    0,
    0,
    0,
    mirror ? -focal : focal,
    0,
    0,
    0,
    0,
    -(far + near) / (far - near),
    -1,
    0,
    0,
    (-2 * far * near) / (far - near),
    0,
  ];
  return matrixProduct(projection, view);
}

// Bevelled solids, turned sections and masonry arches. Smooth normals only where
// the physical surface curves; adjoining planks and machined flats keep their arris.
export function createSceneMesh() {
  const data = [],
    transmissive = [];
  const colors = new Map();
  let group = 0;
  let placement = null;
  function emit(point, normal, color, mat, uv) {
    if (placement) {
      const { x, y, z, c, s } = placement;
      const [px, py, pz] = point,
        [nx, ny, nz] = normal;
      point = [x + c * px + s * pz, y + py, z - s * px + c * pz];
      normal = [c * nx + s * nz, ny, -s * nx + c * nz];
    }
    if (!colors.has(color)) colors.set(color, rgb(color));
    const destination = mat === 'glass' || mat === 'linen' ? transmissive : data;
    destination.push(...point, ...normal, ...colors.get(color), MATERIAL[mat], ...uv, group);
  }
  const faceUV = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  function face(points, color, mat, normals, uv = faceUV) {
    const n = normals || points.map(() => unit(cross(sub(points[1], points[0]), sub(points[2], points[0]))));
    for (const i of points.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) emit(points[i], n[i], color, mat, uv[i]);
  }
  function block(x, y, z, w, h, d, color, mat = 'plaster', bevel = 0, yaw = 0) {
    const half = [w / 2, h / 2, d / 2],
      b = Math.min(bevel, ...half.map((v) => v * 0.87));
    const co = Math.cos(yaw),
      si = Math.sin(yaw);
    const rotate = (p) => [p[0] * co + p[2] * si, p[1], p[2] * co - p[0] * si];
    const pos = (p) => {
      const r = rotate(p);
      return [x + r[0], y + r[1], z + r[2]];
    };
    function panel(points, normal) {
      face(
        points.map(pos),
        color,
        mat,
        points.map(() => rotate(unit(normal)))
      );
    }
    for (let axis = 0; axis < 3; axis++)
      for (const sign of [-1, 1]) {
        const a = (axis + 1) % 3,
          c = (axis + 2) % 3,
          normal = [0, 0, 0];
        normal[axis] = sign;
        panel(
          [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([u, v]) => {
            const p = [0, 0, 0];
            p[axis] = sign * half[axis];
            p[a] = u * (half[a] - b);
            p[c] = v * (half[c] - b);
            return p;
          }),
          normal
        );
      }
    if (!b) return;
    for (let axis = 0; axis < 3; axis++)
      for (const u of [-1, 1])
        for (const v of [-1, 1]) {
          const a = (axis + 1) % 3,
            c = (axis + 2) % 3,
            n = [0, 0, 0];
          n[a] = u;
          n[c] = v;
          panel(
            [
              [-1, 0],
              [1, 0],
              [1, 1],
              [-1, 1],
            ].map(([end, k]) => {
              const p = [0, 0, 0];
              p[axis] = end * (half[axis] - b);
              p[a] = u * (half[a] - b * k);
              p[c] = v * (half[c] - b * (1 - k));
              return p;
            }),
            n
          );
        }
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        for (const s of [-1, 1]) {
          const signs = [u, v, s];
          panel(
            [0, 1, 2].map((k) => half.map((r, i) => signs[i] * (r - (i === k ? 0 : b)))),
            signs
          );
        }
  }
  function lathe(x, y, z, profile, color, mat, stretch = 1, steps = 40) {
    for (let j = 1; j < profile.length; j++) {
      const [r0, h0] = profile[j - 1],
        [r1, h1] = profile[j];
      const point = (r, h, t) => [x + r * Math.cos(t) * stretch, y + h, z + r * Math.sin(t)];
      const normal = (t) => unit([((h1 - h0) * Math.cos(t)) / stretch, r0 - r1, (h1 - h0) * Math.sin(t)]);
      for (let i = 0; i < steps; i++) {
        const a = (TAU * i) / steps,
          b = (TAU * (i + 1)) / steps;
        face([point(r0, h0, a), point(r0, h0, b), point(r1, h1, b), point(r1, h1, a)], color, mat, [
          normal(a),
          normal(b),
          normal(b),
          normal(a),
        ]);
      }
    }
  }
  function arch(x, y, z, r, thickness, depth, color) {
    const pt = (radius, t, offset) => [x + radius * Math.cos(t), y + radius * Math.sin(t), z + offset];
    for (let i = 0; i < 32; i++) {
      const a = (Math.PI * i) / 32,
        b = (Math.PI * (i + 1)) / 32,
        front = depth / 2,
        back = -front;
      for (const dz of [front, back])
        face(
          [pt(r, a, dz), pt(r, b, dz), pt(r + thickness, b, dz), pt(r + thickness, a, dz)],
          color,
          'travertine',
          Array(4).fill([0, 0, Math.sign(dz)])
        );
      for (const [radius, s] of [
        [r, -1],
        [r + thickness, 1],
      ]) {
        const n = (t) => [s * Math.cos(t), s * Math.sin(t), 0];
        face(
          [pt(radius, a, back), pt(radius, b, back), pt(radius, b, front), pt(radius, a, front)],
          color,
          'travertine',
          [n(a), n(b), n(b), n(a)]
        );
      }
    }
  }
  // Tailored sections follow the bones. Each ring supplies a centre, width and depth.
  function contour(rings, color, material = 'felt', sides = 12, level = false) {
    const rows = rings.map(([x, y, z, w, d], j) => {
      const prev = rings[Math.max(0, j - 1)],
        next = rings[Math.min(rings.length - 1, j + 1)];
      const axis = level ? [0, 1, 0] : unit([next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]]);
      const depth = unit(cross(Math.abs(axis[0]) < 0.96 ? [1, 0, 0] : [0, 0, 1], axis));
      const across = cross(axis, depth);
      const length = Math.hypot(next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]) || 1;
      return Array.from({ length: sides }, (_, i) => {
        const a = Math.cos((TAU * i) / sides),
          b = Math.sin((TAU * i) / sides);
        const slope = ((next[3] - prev[3]) * a * a + (next[4] - prev[4]) * b * b) / length;
        return {
          point: [x, y, z].map((v, k) => v + across[k] * w * a + depth[k] * d * b),
          normal: unit(across.map((v, k) => v * a * d + depth[k] * b * w - axis[k] * slope * Math.max(w, d))),
        };
      });
    });
    for (let j = 1; j < rows.length; j++) {
      for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides,
          quad = [rows[j - 1][i], rows[j][i], rows[j][k], rows[j - 1][k]];
        face(
          quad.map((v) => v.point),
          color,
          material,
          quad.map((v) => v.normal)
        );
      }
    }
  }

  function moving(id, build) {
    const previous = group;
    group = id;
    try {
      build();
    } finally {
      group = previous;
    }
  }
  // Bake local actor and prop coordinates into the static set at construction time.
  function placed(x, y, z, yaw, build) {
    const p = placement,
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    placement = p
      ? {
          x: p.x + p.c * x + p.s * z,
          y: p.y + y,
          z: p.z - p.s * x + p.c * z,
          c: p.c * c - p.s * s,
          s: p.s * c + p.c * s,
        }
      : { x, y, z, c, s };
    try {
      build();
    } finally {
      placement = p;
    }
  }
  function vertices() {
    const all = new Float32Array(data.length + transmissive.length);
    all.set(data);
    all.set(transmissive, data.length);
    return all;
  }
  return {
    block,
    lathe,
    contour,
    arch,
    face,
    moving,
    placed,
    vertices,
    get opaqueCount() {
      return data.length / 13;
    },
  };
}

const SCREEN = `#version 300 es
precision highp float;
out vec2 uv;
void main() {
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=p; gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const GEOMETRY = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 pigment;
layout(location=3) in float material;
layout(location=4) in vec2 faceUV;
layout(location=5) in float group;
uniform mat4 poses[8];
uniform float clock;
out vec2 chart;
uniform mat4 vp;
out vec3 P,N,C;
flat out int M;
void main() {
  chart=faceUV; P=position; N=normal; C=pigment; M=int(material+.5);
  if(group>.5) {
    mat4 model=poses[int(group+.5)];
    P=(model*vec4(P,1.)).xyz;
    N=mat3(model)*N;
  }
  if(M==18) {
    float hem=clamp((3.3-P.y)/2.8,0.,1.);
    P.z+=hem*(.16*sin(clock*1.45+P.x*2.3)+.06*sin(clock*2.2+P.y*3.));
  }
  gl_Position=vp*vec4(P,1.);
}`;
const OPTICS = `
float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
uniform vec3 zenith,horizon,accent;
uniform float haze, seed;
vec3 sky(vec3 ray) {
  float elevation=max(ray.y,0.);
  float t=1.-exp(-3.4*elevation);
  float clouds=noise(ray.xz/max(.07,elevation+.08)*3.+seed);
  clouds=.65*clouds+.35*noise(ray.xz/max(.07,elevation+.08)*8.-seed);
  vec3 air=mix(horizon,zenith,t)*mix(.83,1.12,clouds);
  return air + .12*horizon*exp(-13.*abs(ray.y-.035));
}
uniform vec3 eye, forwardDir,sideDir,upDir;
uniform vec2 lens;
vec3 cameraRay(vec2 uv) {
  return normalize(forwardDir + (uv.x*2.-1.)*lens.x*sideDir + (uv.y*2.-1.)*lens.y*upDir);
}
// Compact radiance for the portable RGBA8 reflection and scene targets.
vec3 encodeLight(vec3 c) { return sqrt(max(c,0.)/(1.+max(c,0.))); }
vec3 decodeLight(vec3 c) { vec3 v=c*c; return v/max(vec3(.001),1.-v); }
`;
const SKY =
  `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
` +
  OPTICS +
  `
void main(){ color=vec4(encodeLight(sky(cameraRay(uv))),1.); }`;
const DEPTH = `#version 300 es
precision highp float;
void main() {}`;

const SURFACE =
  `#version 300 es
precision highp float;
precision highp int;
in vec3 P,N,C; in vec2 chart; flat in int M;
uniform vec3 keyPos,keyColor,fillPos;
uniform mat4 lightVP, mirrorVP;
uniform sampler2D shadowMap, reflectionMap, typeMap;
uniform float downpour;
uniform float clock, daylight;
uniform bool inMirror;
out vec4 color;
` +
  OPTICS +
  `
float visibility(vec3 n,vec3 l) {
  vec4 clip=lightVP*vec4(P+n*.014,1.);
  vec3 q=clip.xyz/clip.w*.5+.5;
  if(clip.w<=0. || any(lessThan(q,vec3(0))) || any(greaterThan(q,vec3(1)))) return 1.;
  float bias=.00023+.0007*(1.-max(dot(n,l),0.));
  float center=texture(shadowMap,q.xy).r;
  float edge=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
  if(inMirror) return mix(1.,.26+.74*step(q.z-bias,center),smoothstep(0.,.11,edge));
  float receiver=.12*220./(220.-q.z*(220.-.12));
  float blocker=.12*220./(220.-center*(220.-.12));
  float radius=.003+clamp((receiver-blocker)/max(.2,blocker),0.,1.)*.025;
  float v=0.;
  for(int i=0;i<6;i++) {
    float a=float(i)*2.39996;
    vec2 off=radius*sqrt((float(i)+.5)/6.)*vec2(cos(a),sin(a));
    v+=step(q.z-bias,texture(shadowMap,q.xy+off).r);
  }
  return mix(1.,.23+.77*v/6.,smoothstep(0.,.11,edge));
}
void main() {
  bool floorSurface=M==5 || M==6 || M==7;
  if(inMirror && floorSurface) discard;
  vec3 n=normalize(N), v=normalize(eye-P), base=pow(C,vec3(2.2));
  vec2 st=abs(n.y)>.65?P.xz:(abs(n.x)>.65?P.zy:P.xy);
  float macro=noise(st*.65+seed), rough=.65, metallic=0.;
  float aa=clamp(1.-length(fwidth(st))*12.,0.,1.);
  if(M==1) {
    float curl=noise(st*.7)+.25*noise(st*2.7);
    float grain=noise(vec2(st.x*.85,st.y*37.+7.*curl));
    base*=.66+.52*grain+.16*macro; rough=.39;
  } else if(M==2) {
    metallic=.82; rough=.29;
    float brush=noise(vec2(st.x*1.7,st.y*180.));
    base*=.94+.12*aa*brush;
  } else if(M==3 || M==4) {
    rough=M==3?.91:.46;
    base*=.88+.18*noise(st*(M==3?180.:94.))*aa;
  } else if(M==0 || M==5 || M==8 || M==11 || M==12) {
    vec2 stroke=vec2(st.x*3.2,st.y*14.+macro*2.4);
    float impasto=noise(stroke);
    base*=.85+.29*macro+.34*(impasto-.5)*aa;
    // Tilt the local normal across the ridge of each paint stroke.
    float slope=(noise(stroke+vec2(0.,.18))-impasto)*.46*aa;
    vec3 across=abs(n.y)>.65?vec3(0.,0.,1.):vec3(0.,1.,0.);
    n=normalize(n+slope*(across-n*dot(across,n)));
  }
  vec3 l=keyPos-P; float dist=length(l); l/=max(dist,.001);
  vec3 halfV=normalize(l+v);
  float nl=max(dot(n,l),0.), nv=clamp(dot(n,v),.001,1.), nh=max(dot(n,halfV),0.);
  vec3 f0=mix(vec3(.042),base,metallic);
  vec3 fresnel=f0+(1.-f0)*pow(1.-max(0.,dot(halfV,v)),5.);
  float a2=pow(rough,4.), denom=nh*nh*(a2-1.)+1.;
  float ggx=a2/(3.14159*denom*denom+.0001), k=pow(rough+1.,2.)/8.;
  vec3 spec=ggx*fresnel/(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k)+.001);
  float vis=visibility(n,l);
  vec3 ambient=mix(vec3(.012,.024,.044),vec3(.028,.052,.078),n.y*.5+.5);
  vec3 fill=fillPos-P;
  vec3 c=base*(ambient + accent*max(dot(n,normalize(fill)),0.)*9./(2.+dot(fill,fill)));
  float direct=smoothstep(-.02,.14,dot(n,l))*nl;
  vec3 tungsten=keyColor*vec3(1.12,.91,.67);
  c+=(base*(1.-metallic)+spec)*tungsten*direct*vis*mix(3.,26.,smoothstep(-.12,.38,l.y))/(3.+dist*dist);
  c+=pow(1.-nv,3.2)*max(0.,dot(n,-l)*.35+.65)*tungsten*.18*vis;
  c+=base*daylight*max(dot(n,normalize(vec3(-.5,.45,-.8))),0.)*(.35+horizon);
  if(M==2) {
    vec3 r=reflect(-v,n);
    float strip=exp(-26.*abs(r.y-.23))+.45*exp(-18.*abs(r.x+.44));
    c+=f0*(sky(r)*.7+keyColor*strip*.33);
  }
  if(M==8) {
    vec2 grid=st*vec2(2.37,1.38);
    float bays=noise(vec2(floor(grid.y*.13),seed));
    vec3 glazed=mix(zenith,horizon,.24+.51*chart.y)*(.38+.35*bays);
    float sunSide=.48+.5*max(0.,dot(n,normalize(vec3(-.8,.05,.61))));
    c=mix(c,glazed*sunSide,.48);
    c*=.83+.17*smoothstep(.012,.095,fract(grid.y));
    vec2 f=abs(fract(grid)-.5);
    vec2 fw=clamp(fwidth(grid),vec2(.025),vec2(.48));
    vec2 pane=1.-smoothstep(vec2(.29,.16)-fw,vec2(.29,.16)+fw,f);
    float pick=hash(floor(grid)+floor(P.z*.86)+seed);
    float band=noise(vec2(floor(grid.x/4.),floor(grid.y)));
    vec3 glass=mix(zenith,horizon,.6)*(.10+.24*macro);
    vec3 light=mix(vec3(1.,.55,.24),vec3(.50,.75,.92),step(.73,pick));
    c+=glass + pane.x*pane.y*light*(.03+.62*pick)*smoothstep(.64,.98,pick+.20*band)*(.75-.45*daylight);
  }
  float pulse=.38+1.65*pow(max(0.,cos(2.*clock)),8.);
  if(M==9 || M==20) c=base*(2.8+.4*daylight)*(M==20?pulse:1.);
  if(M==17) {
    c=mix(c,sky(reflect(-v,n)),.76)+vec3(.024,.033,.037);
  }
  if(M==18) {
    float pleats=.7+.30*sin(P.x*28.+clock*.22);
    c+=base*pleats*(.13+.23*daylight);
  }
  if(M==19 && n.y>.8) {
    vec2 rule=abs(fract(P.xz*46.)-.5);
    float ink=1.-smoothstep(.015,.08+length(fwidth(P.xz))*12.,min(rule.x,rule.y));
    c*=1.-.25*ink;
  }
  if(M==15 || M==16 || M==21) {
    float ink=texture(typeMap,chart).a;
    if(ink<.28) discard;
    if(M!=16) c=base*(1.6+ink)*(M==21?pulse:1.);
  }
  if(M==13) {
    vec2 grid=chart*13., cell=floor(grid);
    float pair=1.-step(.5,abs(cell.x-cell.y));
    float suited=step(cell.x,cell.y);
    vec3 range=mix(vec3(.035,.28,.18),vec3(.34,.045,.048),step(.49,hash(cell+seed)+.13*suited));
    float grout=smoothstep(.02,.11,min(fract(grid.x),fract(grid.y)));
    c=range*(.48+.47*grout)+pair*vec3(.25,.13,.036);
  }
  if(M==10 || M==14) {
    // Phosphor behind the monitor glass: an oval layout, stacks and the action history.
    vec2 q=M==14?fract(chart*2.):chart;
    float table=length((q-vec2(.40,.53))/vec2(.336,.306));
    float oval=(1.-smoothstep(.94,1.,table))*.28;
    float rail=exp(-36.*abs(table-.95))*.14;
    vec2 pip=fract((q-vec2(.265,.466))*vec2(22.,15.));
    float cards=step(.265,q.x)*step(q.x,.492)*step(.466,q.y)*step(q.y,.53)
               *step(.09,pip.x)*step(pip.x,.85);
    float logRow=floor(q.y*22.);
    float logInk=step(.78,q.x)*step(q.x,.81+.14*hash(vec2(logRow,seed)))*step(.74,fract(q.y*22.));
    float header=step(.923,q.y)*(.4+.6*step(.64,fract(q.x*16.)));
    float screen=.065+oval+rail+.50*cards+.24*logInk+.2*header;
    c=base*screen*1.9+vec3(.014,.022,.027)+sky(reflect(-v,n))*.028;
  }
  if(floorSurface) {
    vec4 clip=mirrorVP*vec4(P.x,0.,P.z,1.);
    vec2 tc=clip.xy/clip.w*.5+.5;
    vec2 warp=vec2(noise(P.xz*vec2(4.,12.)+vec2(0.,clock*.37)),noise(P.zx*vec2(13.,2.)-clock*.19))-.5;
    float wet=M==7?1.:M==6?smoothstep(.19,.76,macro):.76;
    float ripple=M==7?.023:(M==6?.011:.0014);
    if(M==6 && downpour>0.) {
      vec2 cell=P.xz*2.7, delta=fract(cell)-.5;
      float age=fract(clock*.82+hash(floor(cell)));
      float wave=exp(-45.*abs(length(delta)-.5*age))*(1.-age);
      warp+=downpour*delta*wave*4.;
    }
    tc+=warp*ripple*wet;
    vec2 spread=vec2(.0022,.005)*(M==7?1.6:1.);
    vec3 refl=.5*(decodeLight(texture(reflectionMap,tc+spread).rgb)+decodeLight(texture(reflectionMap,tc-spread).rgb));
    float schlick=.035+.965*pow(1.-nv,5.);
    c=mix(c*(.76+.3*macro),refl,wet*(schlick+(M==7?.38:.13)));
    if(M==5) {
      vec2 cell=abs(fract(P.xz/vec2(2.7,1.35)+.5)-.5);
      float line=1.-smoothstep(.001,.006+length(fwidth(P.xz))*.2,min(cell.x,cell.y));
      c*=1.-.20*line;
    }
  }
  float fog=(1.-exp(-max(0.,length(P-eye)-11.)*haze));
  float opacity=M==17?.09+.22*pow(1.-abs(dot(n,v)),3.):M==18?.47+.14*sin(P.x*30.):1.;
  color=vec4(encodeLight(mix(c,horizon,fog)),opacity);
}`;
const FINISH =
  `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D imageMap, depthMap;
uniform vec3 keyPos,keyColor;
uniform vec2 resolution;
uniform float clock,rain,glassZ,shaft,wiper,downpour,storm;
uniform vec3 searchlight;
out vec4 color;
` +
  OPTICS +
  `
vec2 drops(vec2 pane,float size,float speed) {
  vec2 g=pane*size; g.x+=seed;
  float lane=floor(g.x); g.y+=hash(vec2(lane,seed))*9.+clock*speed;
  vec2 cell=floor(g); float r=hash(cell+seed);
  vec2 d=fract(g)-vec2(.2+.6*hash(cell+1.),.24+.48*r);
  d.x+=.028*sin(g.y*5.+lane);
  vec2 shape=d/vec2(.055+.052*r,.058+.07*r);
  float meniscus=1.-smoothstep(.55,1.,dot(shape,shape));
  float trail=(1.-smoothstep(.006,.024,abs(d.x)))*smoothstep(.02,.13,d.y)*(1.-smoothstep(.15,.46,d.y));
  return (shape*meniscus+vec2(sign(d.x)*trail*.24,0.))*smoothstep(.48,.83,r);
}
vec3 distantLights(vec3 ray,float distanceToHit) {
  vec2 plane=ray.xy/max(.20,-ray.z);
  vec2 grid=(plane+eye.xy/85.)*vec2(50.,75.);
  vec2 cell=floor(grid)+seed;
  float r=hash(cell);
  vec2 d=(fract(grid)-.5-(vec2(hash(cell+3.),hash(cell+6.))-.5)*.7)*vec2(1.,.67);
  float rad=.055+.20*r;
  float coc=1.-smoothstep(.42*rad,rad*1.25,length(d));
  float halo=exp(-dot(d,d)/(rad*rad*2.1));
  float coast=1.-smoothstep(.004,.046,abs(plane.y-.023-.025*sin(plane.x*5.+seed)));
  return mix(keyColor,accent,hash(cell+4.))*(coc*.28+halo*.035)*smoothstep(.68,.92,r)
    *coast*smoothstep(17.,62.,distanceToHit);
}
void main() {
  vec3 ray=cameraRay(uv);
  float depth=texture(depthMap,uv).r;
  float travel=.12*220./(220.-depth*(220.-.12))/max(.15,dot(ray,forwardDir));
  vec2 sampleUV=uv;
  float bead=0.,ghost=0.;
  float paneT=(glassZ-eye.z)/min(-.01,ray.z);
  vec3 pane=eye+ray*paneT;
  if(rain>0. && paneT>0. && paneT<travel-.025 && pane.y>.24 && abs(pane.x)<10.) {
    vec2 normal=drops(pane.xy,4.3,.22)+.54*drops(pane.xy,9.2,.095);
    if(wiper>0.) {
      for(int i=0;i<2;i++) {
        vec2 d=pane.xy-vec2(-.82+1.12*float(i),.78);
        float angle=atan(d.y,d.x);
        float phase=acos(clamp((angle-.92)/.75,-1.,1.));
        float elapsed=mod(clock*2.7,6.283185);
        float since=min(mod(elapsed-phase+6.283185,6.283185),mod(elapsed+phase,6.283185));
        if(angle>.17 && angle<1.67 && length(d)<1.04) normal*=smoothstep(.06,3.2,since);
      }
    }
    sampleUV+=rain*normal*vec2(.016,.022);
    bead=rain*pow(max(0.,dot(normal,vec2(-.61,.79))),2.);
    vec3 mirrorLamp=vec3(keyPos.xy,2.*glassZ-keyPos.z);
    float angle=length(cross(ray,normalize(mirrorLamp-eye)));
    ghost=.035*exp(-52.*angle)+.046*(1.-smoothstep(.009,.017,angle));
  }
  vec2 px=1./resolution;
  vec3 center=texture(imageMap,sampleUV).rgb;
  vec3 west=texture(imageMap,sampleUV-vec2(px.x,0)).rgb, east=texture(imageMap,sampleUV+vec2(px.x,0)).rgb;
  vec3 north=texture(imageMap,sampleUV+vec2(0,px.y)).rgb, south=texture(imageMap,sampleUV-vec2(0,px.y)).rgb;
  vec3 luminance=vec3(.2126,.7152,.0722);
  vec2 edge=vec2(dot(east-west,luminance),dot(north-south,luminance));
  vec2 tangent=vec2(-edge.y,edge.x)/(length(edge)+.0001);
  vec3 along=.5*(texture(imageMap,sampleUV+.66*tangent*px).rgb+texture(imageMap,sampleUV-.66*tangent*px).rgb);
  vec3 c=decodeLight(mix(center,along,.67*smoothstep(.035,.14,length(edge))));
  // Broad halation on luminous lines, in linear radiance before the film curve.
  for(int i=0;i<4;i++) {
    float a=float(i)*1.570796, r=2.5+mod(float(i),2.)*2.;
    vec3 lamp=decodeLight(texture(imageMap,sampleUV+vec2(cos(a),sin(a))*px*r).rgb);
    vec3 scatter=max(lamp-.92,0.);
    c+=.050*(scatter*vec3(1.,.68,.43)+dot(scatter,luminance)*vec3(.21,.054,.008));
  }
  if(travel>13.) {
    float blur=smoothstep(13.,80.,travel)*1.9;
    vec3 defocus=vec3(0.);
    for(int i=0;i<4;i++) {
      float a=float(i)*1.570796+.39;
      defocus+=decodeLight(texture(imageMap,sampleUV+blur*px*vec2(cos(a),sin(a))).rgb);
    }
    c=mix(c,defocus*.25,.73);
  }
  c+=distantLights(cameraRay(sampleUV),travel);
  c+=keyColor*(ghost+bead*.041);
  // Midpoint integration over the portion of the sight ray inside a finite lamp beam.
  // The opaque depth truncates the interval, including when a figure-sized object occludes it.
  if(shaft>.001) {
    vec3 axis=normalize(vec3(-.22,-1.,-.16)), beamCenter=keyPos+axis*2.35;
    float closest=dot(beamCenter-eye,ray);
    float lo=max(0.,closest-3.5), hi=min(travel,closest+3.5), span=max(0.,hi-lo);
    if(span>.01) {
      float density=0.;
      for(int i=0;i<6;i++) {
        vec3 p=eye+ray*(lo+(float(i)+.5)*span/6.)-keyPos;
        float h=dot(p,axis), radius=.12+.33*max(h,0.);
        float dist=length(p-axis*h)/radius;
        density+=exp(-3.4*dist*dist)*smoothstep(-.04,.18,h)*(1.-smoothstep(2.8,5.4,h))/(1.+.42*h*h);
      }
      c+=keyColor*vec3(1.13,1.,.84)*density*span/6.*shaft;
    }
  }
  if(downpour>0.) {
    vec2 streak=vec2((uv.x+.095*uv.y)*220.,uv.y*31.+clock*12.);
    float filament=exp(-32.*abs(fract(streak.x)-.5))*pow(fract(streak.y),5.)*hash(floor(streak));
    c+=downpour*filament*(.035+keyColor*.14);
  }
  if(storm>0.) {
    float flash=exp(-18.*mod(clock+2.1,9.7))+.42*exp(-23.*mod(clock+1.88,9.7));
    c+=vec3(.66,.76,1.)*flash*smoothstep(18.,85.,travel)*(.24+.76*noise(ray.xy*4.+seed));
  }
  if(searchlight.y>0. && ray.y>-.12) {
    float along=(searchlight.z-eye.z)/min(-.01,ray.z);
    vec3 hit=eye+ray*along-searchlight;
    float spread=.17+.027*max(hit.y,0.);
    c+=vec3(.82,.87,1.)*.68*exp(-2.2*hit.x*hit.x/(spread*spread))
       *smoothstep(-.1,.45,hit.y)*exp(-.026*max(hit.y,0.))*smoothstep(along-2.,along,travel);
  }
  vec3 film=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
  float luma=dot(film,luminance);
  vec3 shadowInk=mix(vec3(.051,.106,.165),vec3(.106,.227,.294),smoothstep(.015,.23,luma));
  film+=shadowInk*.95*sqrt(luma)*(1.-smoothstep(.08,.42,luma));
  vec3 amber=vec3(.957,.663,.251);
  film*=mix(vec3(1.),amber/dot(amber,luminance),.18*smoothstep(.34,.84,luma));
  film=mix(film,smoothstep(.02,.98,film),.28);
  film=pow(max(film,0.),vec3(1./2.2))*(1.-.24*dot(uv-.5,uv-.5));

  vec2 pixel=uv*resolution;
  float frame=mod(floor(clock*12.),2048.);
  float clumps=noise(pixel*.52+vec2(frame*17.3,seed*31.7))-.5;
  float crystals=hash(floor(pixel)+frame*13.+seed)-.5;
  luma=clamp(dot(film,luminance),0.,1.);
  float grainMask=mix(.35,1.,4.*luma*(1.-luma))*smoothstep(0.,.085,luma)*(1.-smoothstep(.86,1.,luma));
  vec3 grain=clumps*vec3(.76,.73,.69)+crystals*vec3(.25,.28,.32);
  color=vec4(clamp(film+.036*grainMask*grain,0.,1.),1.);
}`;

function link(gl, vert, frag) {
  const shaders = [];
  const program = gl.createProgram();
  try {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vert],
      [gl.FRAGMENT_SHADER, frag],
    ]) {
      const shader = gl.createShader(type);
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    const locations = {};
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const name = gl.getActiveUniform(program, i).name;
      locations[name] = gl.getUniformLocation(program, name);
    }
    return { program, locations };
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  } finally {
    for (const shader of shaders) gl.deleteShader(shader);
  }
}

function target(gl, width, height, depthOnly = false) {
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  function attachment(depth) {
    const tex = gl.createTexture(),
      filter = depth ? gl.NEAREST : gl.LINEAR;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      depth ? gl.DEPTH_COMPONENT24 : gl.RGBA8,
      width,
      height,
      0,
      depth ? gl.DEPTH_COMPONENT : gl.RGBA,
      depth ? gl.UNSIGNED_INT : gl.UNSIGNED_BYTE,
      null
    );
    gl.framebufferTexture2D(gl.FRAMEBUFFER, depth ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return tex;
  }
  const depth = attachment(true),
    color = depthOnly ? null : attachment(false);
  if (depthOnly) {
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
  }
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('Incomplete scene framebuffer');
  return { fbo, width, height, depth, color };
}

function renderer(surface, gl) {
  const meshPass = link(gl, GEOMETRY, SURFACE),
    shadowPass = link(gl, GEOMETRY, DEPTH);
  const skyPass = link(gl, SCREEN, SKY),
    finishPass = link(gl, SCREEN, FINISH);
  const vao = gl.createVertexArray(),
    buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [i, size, offset] of [
    [0, 3, 0],
    [1, 3, 12],
    [2, 3, 24],
    [3, 1, 36],
    [4, 2, 40],
    [5, 1, 48],
  ]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, 52, offset);
  }
  // Diegetic signs are rasterised once into an atlas; their quads participate in scene depth and reflections.
  const typeMap = gl.createTexture();
  function setType(labels = []) {
    gl.bindTexture(gl.TEXTURE_2D, typeMap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (!labels.length) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return;
    }
    const plate = globalThis.document?.createElement('canvas') ?? new OffscreenCanvas(512, 64);
    plate.width = 512;
    plate.height = 64 * labels.length;
    const ink = plate.getContext('2d');
    ink.fillStyle = '#ffffff';
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    ink.font = '600 46px "Helvetica Neue", "PingFang SC", sans-serif';
    labels.forEach((text, i) => ink.fillText(text, 256, 32 + i * 64, 492));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate);
  }
  const shadow = target(gl, 512, 512, true);
  let scene, mirror, shot, vertexCount, opaqueCount, lightVP;
  const meshCache = new Map(); // bounded LRU cache (max 4 scenes) to avoid rebuilding Float32Arrays
  let exposure = 1;
  let lastTime = -Infinity,
    lastShadowTime = -Infinity,
    lastCtx,
    lastWidth,
    lastHeight;
  const bind = (pass) => {
    gl.useProgram(pass.program);
    return pass.locations;
  };
  function attach(fbo) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo?.fbo ?? null);
    gl.viewport(0, 0, fbo?.width ?? surface.width, fbo?.height ?? surface.height);
  }
  function sampler(loc, slot, texture) {
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(loc, slot);
  }
  function release(t) {
    if (t) {
      gl.deleteFramebuffer(t.fbo);
      gl.deleteTexture(t.color);
      gl.deleteTexture(t.depth);
    }
  }
  function uniforms(loc, s, eye, aim, aspect, focal, mirrorSign = 1) {
    const forward = unit(sub(aim, eye)),
      side = unit(cross(forward, [0, 1, 0])),
      up = cross(side, forward);
    if (loc.forwardDir) {
      gl.uniform3fv(loc.forwardDir, forward);
      gl.uniform3fv(loc.sideDir, side);
      gl.uniform3fv(loc.upDir, up);
      gl.uniform2f(loc.lens, aspect / focal, mirrorSign / focal);
    }
    for (const [key, value] of Object.entries(s.colors)) {
      if (!loc[key]) continue;
      if (key === 'keyColor' && exposure !== 1)
        gl.uniform3f(loc[key], value[0] * exposure, value[1] * exposure, value[2] * exposure);
      else gl.uniform3fv(loc[key], value);
    }
    if (loc.eye) gl.uniform3fv(loc.eye, eye);
    if (loc.seed) gl.uniform1f(loc.seed, s.seed);
    if (loc.haze) gl.uniform1f(loc.haze, s.haze);
  }
  function paint(ctx, width, height, time, pointer, s, progress) {
    // Cinema owns the whole target canvas. Leave its last frame on screen between exposures.
    if (
      s === shot &&
      ctx === lastCtx &&
      width === lastWidth &&
      height === lastHeight &&
      time > lastTime &&
      time - lastTime < 1 / 24
    ) {
      return;
    }
    lastCtx = ctx;
    lastTime = time;
    lastWidth = width;
    lastHeight = height;
    const maxDim = s.hiRes ? 1440 : 840;
    const maxArea = s.hiRes ? 960000 : 320000;
    const scale = Math.min(1, maxDim / Math.max(width, height), Math.sqrt(maxArea / (width * height)));
    const w = Math.max(2, Math.round(width * scale)),
      h = Math.max(2, Math.round(height * scale));
    if (!scene || w !== scene.width || h !== scene.height || surface.width !== w || surface.height !== h) {
      release(scene);
      release(mirror);
      surface.width = w;
      surface.height = h;
      scene = target(gl, w, h);
      mirror = target(gl, Math.max(2, w >> 1), Math.max(2, h >> 1));
    }
    const changed = s !== shot;
    if (changed) {
      shot = s;
      setType(s.labels);
      let cached = meshCache.get(s.build);
      if (!cached) {
        const mesh = createSceneMesh();
        s.build(mesh, s);
        cached = { vertices: mesh.vertices(), opaqueCount: mesh.opaqueCount };
        if (meshCache.size >= 4) {
          const oldest = meshCache.keys().next().value;
          meshCache.delete(oldest);
        }
        meshCache.set(s.build, cached);
      } else {
        meshCache.delete(s.build);
        meshCache.set(s.build, cached);
      }
      vertexCount = cached.vertices.length / 13;
      opaqueCount = cached.opaqueCount;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, cached.vertices, gl.STATIC_DRAW);
      lightVP = viewProjection(s.key, s.keyAim, 0.78, 1);
    }
    exposure = s.flicker ? 1 - 0.45 * Math.pow(Math.max(0, Math.sin(time * 13.3) * Math.cos(time * 2.1)), 6) : 1;
    const p = progress * progress * (3 - 2 * progress);
    const poses = s.animate?.(time, p);
    function poseUniforms(u) {
      if (poses) gl.uniformMatrix4fv(u['poses[0]'], false, poses);
      gl.uniform1f(u.clock, time);
    }
    if (changed || (poses && (time < lastShadowTime || time - lastShadowTime >= 1 / 12))) {
      lastShadowTime = time;
      attach(shadow);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(vao);
      const u = bind(shadowPass);
      poseUniforms(u);
      gl.uniformMatrix4fv(u.vp, false, lightVP);
      gl.drawArrays(gl.TRIANGLES, 0, opaqueCount);
    }
    const eye = [s.eye[0], s.eye[1], s.eye[2]];
    const aim = [s.aim[0], s.aim[1], s.aim[2]];
    if (s.eyeEnd) {
      for (let i = 0; i < 3; i++) {
        eye[i] += (s.eyeEnd[i] - s.eye[i]) * p;
        aim[i] += (s.aimEnd[i] - s.aim[i]) * p;
      }
    }
    // Low-sensitivity, soft-clamped camera-space look rotation + subtle parallax (keeps compact 3D set boundaries strictly out of frame)
    const lookScale = s.lookScale ?? 1;
    const sx = Math.tanh(Math.max(-1, Math.min(1, pointer?.x || 0)) * 0.92) * lookScale;
    const sy = Math.tanh(Math.max(-1, Math.min(1, pointer?.y || 0)) * 0.92) * lookScale;
    const dx = aim[0] - eye[0], dy = aim[1] - eye[1], dz = aim[2] - eye[2];
    const dist = Math.hypot(dx, dy, dz) || 1;
    const fx = dx / dist, fy = dy / dist, fz = dz / dist;
    let rx = -fz, rz = fx;
    const rLen = Math.hypot(rx, rz) || 1;
    rx /= rLen; rz /= rLen;
    const ux = rz * fy, uy = fz * rx - fx * rz, uz = -rx * fy;
    const breathX = Math.sin(time * 0.105) * 0.022;
    const breathZ = Math.sin(time * 0.09) * 0.018;
    const swayRight = sx * 0.078 + breathX;
    const swayUp = -sy * 0.035;
    eye[0] += rx * swayRight + ux * swayUp;
    eye[1] += uy * swayUp;
    eye[2] += rz * swayRight + uz * swayUp + breathZ;
    const yaw = -sx * 0.105;   // max ~6.0 deg horizontal look
    const pitch = -sy * 0.052; // max ~3.0 deg vertical look
    const cy = Math.cos(yaw), syaw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const yfx = fx * cy + rx * -syaw;
    const yfy = fy;
    const yfz = fz * cy + rz * -syaw;
    const nfx = yfx * cp + ux * sp;
    const nfy = yfy * cp + uy * sp;
    const nfz = yfz * cp + uz * sp;
    aim[0] = eye[0] + nfx * dist;
    aim[1] = eye[1] + nfy * dist;
    aim[2] = eye[2] + nfz * dist;
    const focal = s.focal + ((s.focalEnd ?? s.focal) - s.focal) * p;
    const flip = (p) => [p[0], -p[1], p[2]],
      aspect = width / height;
    const reflected = viewProjection(flip(eye), flip(aim), focal, aspect, true);
    for (const reflecting of [true, false]) {
      const from = reflecting ? flip(eye) : eye,
        at = reflecting ? flip(aim) : aim;
      attach(reflecting ? mirror : scene);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      uniforms(bind(skyPass), s, from, at, aspect, focal, reflecting ? -1 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(vao);
      const u = bind(meshPass);
      uniforms(u, s, from, at, aspect, focal);
      poseUniforms(u);
      gl.uniformMatrix4fv(u.vp, false, reflecting ? reflected : viewProjection(eye, aim, focal, aspect));
      gl.uniformMatrix4fv(u.mirrorVP, false, reflected);
      gl.uniformMatrix4fv(u.lightVP, false, lightVP);
      gl.uniform3fv(u.keyPos, s.key);
      gl.uniform3fv(u.fillPos, s.fill);
      gl.uniform1f(u.daylight, s.day);
      gl.uniform1f(u.downpour, s.downpour || 0);
      gl.uniform1i(u.inMirror, reflecting);
      sampler(u.typeMap, 2, typeMap);
      sampler(u.shadowMap, 0, shadow.depth);
      sampler(u.reflectionMap, 1, reflecting ? null : mirror.color);
      gl.drawArrays(gl.TRIANGLES, 0, opaqueCount);
      if (opaqueCount < vertexCount) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES, opaqueCount, vertexCount - opaqueCount);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    }
    attach(null);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
    const u = bind(finishPass);
    uniforms(u, s, eye, aim, aspect, focal);
    gl.uniform3fv(u.keyPos, s.key);
    gl.uniform2f(u.resolution, w, h);
    gl.uniform1f(u.clock, time);
    gl.uniform1f(u.rain, s.rain);
    gl.uniform1f(u.glassZ, s.glassZ);
    gl.uniform1f(u.shaft, s.shaft);
    gl.uniform1f(u.wiper, s.wiper || 0);
    gl.uniform1f(u.storm, s.storm || 0);
    gl.uniform1f(u.downpour, s.downpour || 0);
    gl.uniform3fv(u.searchlight, s.searchlight || [0, 0, 0]);
    sampler(u.imageMap, 0, scene.color);
    sampler(u.depthMap, 1, scene.depth);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.drawImage(surface, 0, 0, width, height);
  }
  function trim() {
    release(scene);
    release(mirror);
    scene = null;
    mirror = null;
    lastTime = -Infinity;
    surface.width = 2;
    surface.height = 2;
  }
  return { paint, trim };
}

let shared, sharedTrim;
export function releaseWebGLSceneTargets() {
  try { sharedTrim?.(); } catch { /* ignore */ }
}
export function renderSceneMesh(ctx2d, width, height, timeSec, pointer, shot, shotT = 0) {
  if (!ctx2d || width <= 0 || height <= 0) return false;
  if (shared === undefined) {
    shared = null;
    const surface =
      globalThis.document?.createElement('canvas') ??
      (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(2, 2) : null);
    const gl = surface?.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      preserveDrawingBuffer: true,
      powerPreference: 'default',
    });
    if (gl) {
      const init = () => {
        try {
          const instance = renderer(surface, gl);
          shared = instance.paint;
          sharedTrim = instance.trim;
        } catch (e) {
          console.warn('[scene]', e.message);
          shared = null;
          sharedTrim = null;
        }
      };
      surface.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        shared = null;
        sharedTrim = null;
      });
      surface.addEventListener('webglcontextrestored', init);
      init();
    }
  }
  if (!shared) return false;
  shared(
    ctx2d,
    width,
    height,
    Number.isFinite(timeSec) ? timeSec : 0,
    pointer,
    shot,
    Math.max(0, Math.min(1, shotT || 0))
  );
  return true;
}

// Public entry point accepts the same stage or city metadata as the cinema director.
export { renderWebGLScene } from './scene-painters.mjs';
