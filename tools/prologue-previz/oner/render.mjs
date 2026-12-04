// node tools/prologue-previz/oner/render.mjs /absolute/path/to/plate.mp4
// Add integer frame numbers after the output path to render review stills instead.
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {writeFile,mkdir,rename,mkdtemp,rm} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import puppeteer from 'puppeteer-core';

const root=fileURLToPath(new URL('../../../',import.meta.url));
const args=process.argv.slice(2);
const mode=args[0]==='--director'?'director':args[0]==='--chip'?'chip':null;
if(mode)args.shift();
const output=args.shift(),stills=args.map(Number);
if(!output||stills.some(f=>!Number.isInteger(f)||f<0))throw Error('Pass an output path, then optional nonnegative frame numbers.');
const prefixes=['/tools/prologue-previz/oner/','/tools/prologue-previz/vendor/','/web/assets/cg/prologue/previz/set_whitebox.glb'];
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.glb':'model/gltf-binary'};
const server=createServer((req,res)=>{
 const route=new URL(req.url,'http://localhost').pathname,ext=path.extname(route);
 if(!types[ext]||!prefixes.some(p=>route.startsWith(p))){res.writeHead(404).end();return}
 const stream=createReadStream(path.join(root,route));stream.on('error',()=>res.writeHead(404).end());
 stream.on('open',()=>{res.writeHead(200,{'Content-Type':types[ext]});stream.pipe(res)});
});
server.listen(0,'127.0.0.1');await once(server,'listening');
let browser,child,temporary;
try{
 browser=await puppeteer.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-timer-throttling','--no-first-run','--enable-webgl']});
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await page.goto('http://127.0.0.1:'+server.address().port+'/tools/prologue-previz/oner/index.html'+(mode?'?take='+mode:''));
 await page.waitForFunction(()=>window.take,{timeout:30000});
 const frames=await page.evaluate(()=>window.take.frames);
 if(stills.some(f=>f>=frames))throw Error('Frame outside take');
 await mkdir(path.dirname(output),{recursive:true});
 let done;
 if(!stills.length){
  temporary=await mkdtemp(path.join(path.dirname(output),'.oner-'));
  child=spawn(process.env.FFMPEG||'/tmp/bin/ffmpeg',['-hide_banner','-loglevel','error','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','pipe:0','-an','-vf','scale=out_color_matrix=bt709:out_range=tv,setsar=1','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-movflags','+faststart',path.join(temporary,'plate.mp4')],{stdio:['pipe','ignore','inherit']});
  done=once(child,'close');child.stdin.on('error',()=>{});
 }
 for(const f of (stills.length?stills:Array.from({length:frames},(_,i)=>i))){
  const b64=await page.evaluate(n=>{window.take.render(n);return window.take.canvas.toDataURL('image/jpeg',.97).split(',')[1]},f);
  const buf=Buffer.from(b64,'base64');
  if(stills.length)await writeFile(output+'-'+String(f).padStart(3,'0')+'.jpg',buf);
  else if(!child.stdin.write(buf))await once(child.stdin,'drain');
  if(f%120===0)console.log('frame',f);
 }
 if(errors.length)throw Error(errors.join('\n'));
 if(child){child.stdin.end();const [code]=await done;if(code!==0)throw Error('ffmpeg '+code);await rename(path.join(temporary,'plate.mp4'),output)}
}finally{if(child&&child.exitCode===null)child.kill();if(browser)await browser.close();server.close();if(temporary)await rm(temporary,{recursive:true,force:true})}
