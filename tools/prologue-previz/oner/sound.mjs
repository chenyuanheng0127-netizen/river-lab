// Builds the three designed sounds. Dialogue and arena commentary use the original
// performance files directly on the Editroom timeline.
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {distance} from './blocking.mjs';
const cg=fileURLToPath(new URL('../../../web/assets/cg/prologue/',import.meta.url));
const dest=path.join(cg,'previz/editroom/oner_v2/media');
mkdirSync(dest,{recursive:true});
const sr=48000,n=sr*30,channels=[new Float32Array(n),new Float32Array(n)];
let seed=7307;
function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
const tau=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
function envelope(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function cue(start,duration,pan,fn){
 const begin=Math.round(start*sr),end=Math.min(n,Math.round((start+duration)*sr));
 const left=Math.sqrt((1-pan)*.5),right=Math.sqrt((1+pan)*.5);
 for(let i=begin;i<end;i++){const a=fn((i-begin)/sr);channels[0][i]+=a*left;channels[1][i]+=a*right}
}
let low=0,wash=0,near=0;
cue(0,30,0,t=>{
 low+=.022*(noise()-low);wash+=.012*(low-wash);near+=.11*(noise()-near);
 const room=envelope(13.72,16.6,t);
 const breathing=.016*Math.exp(-((t-1.2)**2)/.35)+.011*Math.exp(-((t-3.7)**2)/.44);
 return .008*Math.sin(tau*54.75*t)+.003*Math.sin(tau*109.5*t)+wash*(.09+.21*room)+near*breathing*2.6;
});
let next=.68,count=0;
for(let f=1;f<distance.length;f++){
 if(distance[f]<next)continue;
 const at=(f-1+(next-distance[f-1])/(distance[f]-distance[f-1]))/24;
 next+=.68;count++;
 if(at>27.65)continue;
 const pan=count%2?.13:-.13,gain=at<7.7?.20:.145;
 let thud=0;
 cue(at,.29,pan,t=>{
  thud+=.10*(noise()-thud);
  const hit=Math.min(1,t/.008);
  return gain*hit*(Math.exp(-t*25)*Math.sin(tau*(68*t+1.1*(1-Math.exp(-t*36))))+.48*thud*Math.exp(-t*17));
 });
}
function rustle(at,duration,gain,pan){
 let slow=0,fast=0;cue(at,duration,pan,t=>{const x=noise();slow+=.018*(x-slow);fast+=.24*(x-fast);
 return (fast-slow)*gain*Math.sin(Math.PI*t/duration)**1.2;});
}
rustle(10.89,.14,.07,-.16);rustle(13.96,1.04,.075,.1);rustle(27.72,.46,.11,.12);
rustle(28.48,.31,.085,-.24);rustle(28.73,.36,.08,-.18);
cue(29.65,.14,.16,t=>.055*Math.min(t/.003,1)*Math.exp(-t*64)*Math.sin(tau*1220*t));
const pcm=Buffer.alloc(44+n*4);
pcm.write('RIFF');pcm.writeUInt32LE(pcm.length-8,4);pcm.write('WAVEfmt ',8);pcm.writeUInt32LE(16,16);
pcm.writeUInt16LE(1,20);pcm.writeUInt16LE(2,22);pcm.writeUInt32LE(sr,24);pcm.writeUInt32LE(sr*4,28);
pcm.writeUInt16LE(4,32);pcm.writeUInt16LE(16,34);pcm.write('data',36);pcm.writeUInt32LE(n*4,40);
for(let i=0;i<n;i++)for(let c=0;c<2;c++)pcm.writeInt16LE(Math.round(32767*Math.max(-1,Math.min(1,channels[c][i]))),44+4*i+2*c);
writeFileSync(path.join(dest,'foley.wav'),pcm);
function audio(file,filter,out){
 const r=spawnSync(process.env.FFMPEG||'/tmp/bin/ffmpeg',['-v','error','-y','-i',path.join(cg,'audio',file),'-af',filter,'-ac','2','-ar','48000','-c:a','pcm_s16le',path.join(dest,out)],{stdio:'inherit'});
 if(r.status!==0)throw Error('Sound render failed: '+out);
}
// Pull the score down as Justin stops. Cut on frame 712, when the second card rests.
const gain="if(lt(t,6.65),0.51,if(lt(t,7.7),0.51-0.37*(t-6.65)/1.05,if(lt(t,12.5),0.14,if(lt(t,17),0.14+0.63*(t-12.5)/4.5,0.77))))";
audio('m00_purple_robe.mp3',"atrim=end=29.666667,volume='"+gain+"':eval=frame,afade=t=out:st=29.662667:d=0.004",'score.wav');
audio('c01_lon_bed.mp3','atrim=end=6.6,highpass=f=140,lowpass=f=460,aecho=0.8:0.55:90:0.22,volume=0.31,afade=in:d=1.15,afade=out:st=5.0:d=1.55','hall_broadcast.wav');
