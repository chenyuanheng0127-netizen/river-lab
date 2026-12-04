// An original convention-floor approach, leading into the existing Forma set.
export function buildConcourse({T,V,mat,lamp,iron,silver,box,rod,ball,mesh,panel,lettering,canvasMap,light,structure}){
 const plaster=mat(0x737a7e),base=mat(0x404b52),wood=mat(0x675a52),trim=mat(0x909398),sconce=lamp(0xe3d6b8);
 const floorTexture=canvasMap(512,512,(c)=>{
  c.fillStyle='#444b55';c.fillRect(0,0,512,512);
  for(let x=-512;x<1024;x+=64){c.strokeStyle='#505962';c.lineWidth=3;c.beginPath();c.moveTo(x,0);c.lineTo(x+512,512);c.stroke();
   c.strokeStyle='#48515b';c.beginPath();c.moveTo(x,512);c.lineTo(x+512,0);c.stroke();}
  c.fillStyle='#686359';c.fillRect(0,2,512,4);
 });
 floorTexture.wrapS=floorTexture.wrapT=T.RepeatWrapping;floorTexture.repeat.set(19,2.5);
 mesh(new T.PlaneGeometry(67,9.6),new T.MeshStandardMaterial({map:floorTexture,roughness:1}),V(-59,0,.017));
 box(V(-59,0,4.4),V(67,9.7,.13),mat(0x7a7a75));
 for(const side of [-1,1]){
  box(V(-59,side*4.82,2.15),V(67,.18,4.4),plaster);
  box(V(-59,side*4.69,.35),V(67,.125,.68),base);
  box(V(-59,side*4.63,.70),V(67,.035,.029),trim);
  for(let x=-90;x<-27;x+=7){
   box(V(x,side*4.54,1.98),V(.54,.43,3.92),wood);
   box(V(x,side*4.36,3.97),V(1.10,.66,.16),trim);
   box(V(x+3.5,side*4.55,3.57),V(6.31,.09,.045),lamp(0xbfb6a0));
   box(V(x,side*4.27,2.38),V(.20,.085,.52),sconce);
   box(V(x,side*4.31,2.40),V(.28,.08,.65),base);
  }
 }
 box(V(-92,0,2.1),V(.2,9.6,4.2),base);
 const sign=(p,w,h,label,normal)=>panel(p,w,h,lettering(label,'#26373b','#e4dfce',1024,120),normal);
 for(const [x,name] of [[-78,'CONVENTION CENTER'],[-63,'EVENT CENTER   ›'],[-47,'TOURNAMENT FLOOR   ›']]){
  box(V(x,0,3.84),V(.22,4.15,.61),base);
  sign(V(x-.125,0,3.84),3.91,.47,name,V(-1,0,0));
  box(V(x,0,4.28),V(1.3,6,.045),sconce);
 }
 for(let x=-87;x<-29;x+=5.5){
  box(V(x,0,4.26),V(.32,5.2,.04),lamp(0xc2c9c6));
  if(x<-54)for(const y of [-2.8,2.8])box(V(x,y,4.15),V(1.15,.08,.09),sconce);
 }
 for(const [x,side] of [[-80,1],[-71,-1],[-60,1],[-51,-1],[-40,1]]){
  for(const dx of [-.55,.55]){
   box(V(x+dx,side*4.68,1.30),V(1.04,.15,2.59),mat(0x434e55));
   box(V(x+dx,side*4.58,1.12),V(.81,.06,.036),silver);
   box(V(x+dx,side*4.57,1.82),V(.26,.025,.42),mat(0x6d7981));
  }
 }
 // At the hotel end, open queue lanes. Near the portal, camera cases and a media table.
 for(let i=0;i<6;i++){
  const x=-74+i*1.7,y=2.8;
  rod(V(x,y,.02),V(x,y,1.02),.035,silver);ball(V(x,y,.054),V(.16,.16,.05),base);
  if(i<5)box(V(x+.85,y,.92),V(1.64,.027,.075),base);
 }
 box(V(-54.7,1.93,.54),V(2.45,.89,1.03),wood);
 sign(V(-54.7,1.47,.65),1.65,.24,'CREDENTIALS',V(0,-1,0));
 for(const y of [-3.9,3.9]){
  box(V(-36,y,.71),V(2.72,1.06,1.4),base);
  for(const dx of [-1.2,1.2])box(V(-36+dx,y,.71),V(.045,1.1,1.42),silver);
 }
 for(const y of [-3.4,3.4]){
  box(V(-27.7,y,2.05),V(.34,3.2,4.1),base);
 }
 box(V(-27.7,0,3.63),V(.35,4.2,.82),base);
 sign(V(-27.9,0,3.60),2.99,.40,'FINAL TABLE   /   PLAYERS',V(-1,0,0));
 light(V(-84,1.20,2.46),0xffdbaf,16,6);
 light(V(-55,-1.5,2.8),0xc4d5db,17,6);
 light(V(-30.3,-1.4,2.42),0xb8cfd5,10,5);
}
