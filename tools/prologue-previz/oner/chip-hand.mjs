// The chip and fingers share a wrist coordinate system: +X along the fingers,
// +Y toward the thumb. Distances are in metres.
export function buildChipHand({T,V,s,mat,mesh,ball,canvasMap},parent){
 const wrist=new T.Group();parent.add(wrist);
 const clay=mat(0xb4a493,.8),nail=mat(0xc0b3a4,.65);
 // Elliptical sections overlap the wrist and knuckle roots. The silhouette stays
 // continuous at every bend, including the thumb's return under the little finger.
 function skinTube(stations,radii,material){
  const n=12,g=new T.BufferGeometry(),coordinates=new Float32Array(stations*n*3),indices=[];
  for(let k=0;k<stations-1;k++)for(let j=0;j<n;j++){
   const a=k*n+j,b=k*n+(j+1)%n;indices.push(a,b,a+n,b,b+n,a+n);
  }
  g.setIndex(indices);g.setAttribute('position',new T.BufferAttribute(coordinates,3));
  const o=mesh(g,material,V(),wrist);o.frustumCulled=false;
  return points=>{
   for(let k=0;k<stations;k++){
    const tangent=points[Math.min(stations-1,k+1)].clone().sub(points[Math.max(0,k-1)]).normalize();
    const up=tangent.clone().cross(V(0,1,0)).normalize();
    const side=up.clone().cross(tangent).normalize(),[width,depth]=radii[k];
    for(let j=0;j<n;j++){
     const theta=2*Math.PI*j/n;
     const pt=points[k].clone().addScaledVector(side,width*Math.cos(theta)).addScaledVector(up,depth*Math.sin(theta));
     pt.toArray(coordinates,(k*n+j)*3);
    }
   }
   g.attributes.position.needsUpdate=true;g.computeVertexNormals();
  };
 }
 const palmX=[-.029,-.016,.003,.029,.053,.070,.080];
 const palm=skinTube(palmX.length,[[.013,.013],[.026,.018],[.031,.019],[.039,.022],[.043,.019],[.040,.014],[.029,.009]],clay);
 palm(palmX.map(x=>V(x,-.002,0)));
 ball(V(.026,.024,-.010),V(.040,.020,.021),clay,wrist);
 const fingers=[.030,.010,-.010,-.030].map((y,i)=>({
  y,len:[.075,.080,.074,.061][i],sweep:skinTube(7,[[.010,.012],[.010,.011],[.0095,.0098],[.0082,.0084],[.0078,.0082],[.0064,.006],[.001,.001]],clay),
  nail:ball(V(),V(.0084,.0055,.0014),nail,wrist)
 }));
 const thumb=skinTube(5,[[.014,.014],[.013,.012],[.0105,.010],[.009,.009],[.0015,.002]],clay);
 const edge=canvasMap(512,32,(c,w,h)=>{
  c.fillStyle='#a14832';c.fillRect(0,0,w,h);c.fillStyle='#e4d8b8';
  for(let i=0;i<8;i++){c.fillRect(i*w/8+8,0,15,h);c.fillRect(i*w/8+26,0,5,h)}
 });
 const face=canvasMap(256,256,(c,w,h)=>{
  c.translate(w/2,h/2);c.fillStyle='#a14b35';c.fillRect(-128,-128,256,256);
  for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);c.fillStyle='#e6dec6';c.fillRect(-11,-128,22,33);c.restore()}
  for(const [r,color] of [[88,'#dacdb0'],[82,'#574944'],[76,'#d5c7a7']]){
   c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fill();
  }
  c.fillStyle='#665347';c.beginPath();c.moveTo(0,-47);c.lineTo(29,0);c.lineTo(0,47);c.lineTo(-29,0);c.fill();
  c.fillStyle='#f2e1b7';c.beginPath();c.arc(0,0,11,0,2*Math.PI);c.fill();
 });
 const chip=new T.Group();wrist.add(chip);
 const m=t=>new T.MeshStandardMaterial({map:t,roughness:.67});
 const disk=mesh(new T.CylinderGeometry(.0201,.0201,.0038,64),[m(edge),m(face),m(face)],V(),chip);disk.rotation.x=Math.PI/2;
 function animate(t,active,grip){
  const beat=((t%2.15)+2.15)%2.15/2.15,carry=beat<.76;
  const u=carry?s(0,.76,beat):1-s(.76,1,beat);
  const across=3*u,angle=Math.PI*across,returnDip=carry?0:Math.sin(Math.PI*(beat-.76)/.24);
  const cy=.030-.060*u;
  fingers.forEach((f,i)=>{
   const lift=active*.011*Math.cos((across-i)*Math.PI)*Math.exp(-1.3*(across-i)**2);
   const curve=.35+.72*grip+.29*Math.sin((across-i)*Math.PI)*Math.exp(-.65*(across-i)**2)*active;
   let a=V(.065,f.y,.003),points=[a];
   [.43,.32,.25].forEach((length,j)=>{
    const bend=curve*(j+.18);
    const b=a.clone().add(V(f.len*length*Math.cos(bend),f.y*.026,-f.len*length*Math.sin(bend)+lift*(j===0?1:-.23)));

    points.push(b);a=b;
   });
   const mid=(a,b,f)=>a.clone().lerp(b,f);
   f.sweep([points[0],mid(points[0],points[1],.53),points[1],mid(points[1],points[2],.6),points[2],mid(points[2],points[3],.71),points[3]]);
   const p=points[2].clone().lerp(points[3],.53);p.z+=.0064;f.nail.position.copy(p);f.nail.rotation.y=curve*2;
  });
  const thumbBase=V(.012,.033,-.004),thumbElbow=V(.044,.049,-.021);
  const thumbTip=V(.084,.048-.063*returnDip*active,-.007-.014*returnDip);
  thumb([thumbBase,thumbBase.clone().lerp(thumbElbow,.61),thumbElbow,thumbElbow.clone().lerp(thumbTip,.75),thumbTip]);
  chip.position.set(.079-.043*returnDip,cy,.017+.0201*Math.abs(Math.sin(angle))-.043*returnDip);
  chip.rotation.set(angle,.05*Math.sin(angle),.09*Math.sin(2*angle));
 }
 return {wrist,chip,animate};
}
