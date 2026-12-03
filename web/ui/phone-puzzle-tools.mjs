import {
  CAMERA_SCAN_TARGETS, FORENSIC_PHOTOS, PHONE_DIAL_ROUTES, PHONE_CLIPS, NOTEBOOK_PAGES,
  LEDGER_CASES, AUTH_NOTICES, ACROSTIC, PAWN_THREAD, CLOCK_THREADS, sanitizePuzzleEffects, normalizeNumber, wifiMatches,
} from '../core/phone-puzzles-data.mjs';

export function ensurePhonePuzzleStyles() {
  if (typeof document === 'undefined' || document.getElementById('iosPuzzleStyles')) return;
  const sheet = document.createElement('link');
  sheet.id = 'iosPuzzleStyles';
  sheet.rel = 'stylesheet';
  sheet.href = new URL('../css/phone-puzzle-tools.css', import.meta.url).href;
  document.head.append(sheet);
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset = path => new URL(`../${path}`, import.meta.url).href;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Number(n) || 0));
const zoomStops = [[0.5,13],[1,24],[2,48],[3,77]];
const tabNames = {recents:'最近通话',keypad:'拨号键盘',voicemail:'语音信箱'};
const spade = '\u2660';
const stageOrder = s => /^\d-\d$/.test(s) ? Number(s[0])*10 + Number(s[2]) : 0;
const byAsset = (records, id) => records.find(r => [r.id, r.src, r.src.split('/').pop(), r.src.split('/').pop().replace(/\.jpg$/,'')].includes(id));
const button = (action, label, attrs = '') => `<button type="button" data-pz="${action}" ${attrs}>${label}</button>`;
const say = msg => `<p class="pz-status" role="status">${esc(msg)}</p>`;
const shell = (tool,title,body,back='主屏幕',extraClass='') => `<section class="pz-shell pz-${tool}${extraClass ? ` ${extraClass}` : ''}" data-pz-view="${tool}">
  <header class="pz-nav">${button('back',`‹ ${esc(back)}`)}<strong>${esc(title)}</strong></header>${body}</section>`;
const photoLabels = ['设备','焦距','光圈','快门','ISO'];
const photoKeys = ['device','focal','aperture','shutter','iso'];
const stageArt = { '1-1':'assets/backdrops/ch1_campus_rearview_rain.jpg','2-3':'assets/photos/wsop_seat_card_table42.jpg','4-1':'assets/photos/justinian_escrow_receipt.jpg','5-4':'assets/photos/wsop_bracelet_dawn.jpg' };
const locator = (view, action) => view.querySelector(`[data-pz="${action}"]`);
const optic = label => `<div class="pz-optic" tabindex="0" role="group" aria-label="${esc(label)}；方向键移动，回车对焦"><div class="pz-plane"><canvas class="pz-plate" aria-hidden="true"></canvas></div><span class="pz-aim" aria-hidden="true"></span></div>`;

// The bitmap and the painted plate use the same UV plane, including after resizing and panning.
function paintPlate(ctx, art, width, height, spots = []) {
  ctx.save();
  ctx.scale(width/1000, height/700);
  const poly = (color,...xy) => {
    ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2) ctx.lineTo(xy[i],xy[i+1]);
    ctx.closePath(); ctx.fill();
  };
  const oval = (x,y,rx,ry,color) => {
    ctx.fillStyle=color; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
  };
  const ink = (s,x,y,color,size=20) => {
    ctx.fillStyle=color; ctx.font=`${size}px Georgia, serif`; ctx.fillText(s,x,y);
  };
  const night='#121a26', blue='#284351', light='#e59a3c', rust='#94502a', paper='#b7a17a';
  poly(night,0,0,1000,0,1000,700,0,700);
  const sky=ctx.createLinearGradient(40,0,920,580);
  sky.addColorStop(0,'#182935');sky.addColorStop(.56,'#75593b');sky.addColorStop(.8,'#d4762c');sky.addColorStop(1,'#211f27');
  ctx.fillStyle=sky; ctx.fillRect(0,0,1000,490);
  poly(blue,0,280,194,208,317,257,490,172,643,254,790,210,1000,303,1000,440,0,482);
  poly('#18282c',0,397,239,276,411,309,658,239,861,319,1000,252,1000,550,0,582);
  poly('#47423a',0,474,1000,357,1000,700,0,700);
  if (art==='wall' || art==='exit') {
    for(let i=0;i<7;i++) {
      const x=i*146-22, y=145+i*12;
      poly('#705538',x,y,x+127,y+10,x+127,480,x,505);
      poly('#2b2d30',x+15,y+12,x+110,y+19,x+93,460,x+10,480);
      poly('#c18145',x+13,y+98,x+40,y+103,x+57,y+63,x+72,y+67,x+83,y+104,x+114,y+45,x+96,y+135,x+49,y+152,x+40,y+174,x+32,y+143,x+16,y+146);
    }
    poly('#222c2d',0,512,1000,417,1000,448,0,630);
    poly('#c18349',0,655,522,513,965,456,642,527,95,690);
  } else if (art==='tower') {
    poly('#835834',428,559,472,45,520,27,579,551);
    poly('#242e36',480,52,519,37,544,543,460,548);
    for(let i=0;i<25;i++) poly(i%5===0?light:'#be743b',481,78+17*i,512,76+17*i,511,80+17*i,481,83+17*i);
    poly('#947451',364,536,603,521,658,591,334,599);
  } else if (art==='book' || art==='board') {
    poly('#171a21',43,129,860,61,982,585,87,652);
    poly(paper,78,117,490,105,518,575,101,607);
    poly('#d5c19b',490,105,882,88,947,559,518,575);
    if (art==='board') poly('#b7bbb0',78,117,882,88,947,559,101,607);
    for(let col=0;col<2;col++) for(let i=0;i<17;i++) {
      const x=129+col*401, y=166+22*i;
      poly(i%4===0?'#685948':'#998a70',x,y,x+290-(i*53%91),y-7,x+291-(i*53%91),y-4,x,y+2);
    }
    if (art==='book') ink('XXXVII',553,145,'#725e46',25);
  } else if (art==='watch') {
    poly('#35271e',0,105,986,42,998,583,0,660);
    oval(282,384,202,224,'#3c3329'); oval(268,366,191,218,'#bd9257'); oval(268,368,170,193,paper);
    ctx.strokeStyle='#413827';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(235,451);ctx.lineTo(268,368);ctx.lineTo(325,414);ctx.stroke();
    for(let i=0;i<12;i++) oval(268+145*Math.sin(i*Math.PI/6),368-164*Math.cos(i*Math.PI/6),4,8,'#463a2e');
    poly('#d1b078',405,503,759,437,810,546,456,625);ink('SILVER DOLLAR',475,525,'#763926');
  } else if (art==='stove' || art==='tire') {
    poly('#6b7470',15,241,887,72,1000,458,82,684);
    for(let i=0;i<6;i++) oval(art==='stove'?490:386,360,285-i*29,227-i*23,[night,'#455155','#23282d','#555854','#272a28','#584e40'][i]);
    if(art==='tire') for(let i=0;i<17;i++) {
      const x=553+(i*41)%350,y=429+(i*59)%180;
      poly('#af7439',x,y,x+14,y-17,x+12,y-5,x+30,y-5,x+9,y+10,x-7,y+3);
    }
  } else if (art==='valet') {
    for(let i=0;i<9;i++) poly(i%2?rust:'#4d463b',88*i,50,88*i+21,47,88*i+34,370,88*i+3,376);
    poly('#0b151d',110,418,209,344,386,319,467,236,673,205,757,270,897,325,914,481,727,524,204,513);
    poly('#486575',380,324,470,246,646,222,692,293);
    poly('#101d27',704,298,659,225,748,272,792,302);poly('#ab673d',356,343,706,292,887,335,740,321);
    oval(275,485,62,73,night);oval(781,480,55,70,night);
  }
  for (const {x,y} of spots) {
    const px=x*1000,py=y*700;
    poly(art==='book'?'#c2ac82':'#5c4b37',px-52,py-14,px+51,py-23,px+57,py+16,px-48,py+22);
    poly('#d39456',px-51,py-14,px+51,py-23,px+46,py-19,px-51,py-10);
    for(let k=0;k<4;k++) poly('#302d29',px-38,py-4+k*4,px+32-(k*5),py-8+k*4,px+29-(k*5),py-6+k*4,px-38,py-2+k*4);
  }
  let seed=1789;
  const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(let i=0;i<1500;i++) {
    const x=random()*1000,y=random()*700,len=3+random()*20;
    poly(i%2?'rgba(241,199,135,.065)':'rgba(7,17,29,.10)',x,y,x+len,y-4,x+len*.7,y-1,x+1,y+1);
  }
  ctx.restore();
}

function mountOptic(view, record, initialSource, signal) {
  const frame=view.querySelector('.pz-optic'), plane=frame.firstElementChild, canvas=plane.firstElementChild;
  let ratio=record.ratio || 1.5, scale=1, cx=.5, cy=.5, requested='', token=0, rect;
  function layout() {
    const w=frame.clientWidth || 320,h=frame.clientHeight || 260;
    const pw=Math.min(w,h*ratio)*scale, ph=pw/ratio;
    const left=pw>w?clamp(w/2-cx*pw,w-pw,0):(w-pw)/2;
    const top=ph>h?clamp(h/2-cy*ph,h-ph,0):(h-ph)/2;
    rect={left,top,pw,ph};
    Object.assign(plane.style,{left:`${left}px`,top:`${top}px`,width:`${pw}px`,height:`${ph}px`});
  }
  function setSource(path) {
    if (path===requested) return;
    requested=path;
    const generation=++token;
    ratio=record.ratio || 1.5;
    canvas.width=1000; canvas.height=Math.round(1000/ratio);
    const ctx=canvas.getContext('2d');
    if (ctx) paintPlate(ctx,record.art,canvas.width,canvas.height,record.spots);
    layout();
    function load(candidate) {
      if (!candidate) return;
      const img=new Image();
      img.onload=()=>{
        if(signal.aborted || generation!==token) return;
        ratio=img.naturalWidth/img.naturalHeight;
        canvas.width=Math.min(img.naturalWidth,2200); canvas.height=Math.round(canvas.width/ratio);
        ctx?.drawImage(img,0,0,canvas.width,canvas.height); layout();
      };
      img.onerror=()=>{if (!signal.aborted && generation===token && record.fallback && candidate!==record.fallback) load(record.fallback);};
      img.src=asset(candidate);
    }
    load(path);
  }
  const viewport = (clientX,clientY) => {
    const box=frame.getBoundingClientRect();return {x:clientX-box.left,y:clientY-box.top};
  };
  const uv = (p) => ({x:(p.x-rect.left)/rect.pw,y:(p.y-rect.top)/rect.ph});
  function zoom(z,anchor) {
    const p=anchor || {x:frame.clientWidth/2,y:frame.clientHeight/2};
    const point=uv(p);scale=z;layout();
    cx=point.x+(frame.clientWidth/2-p.x)/rect.pw;cy=point.y+(frame.clientHeight/2-p.y)/rect.ph;
    layout();
  }
  function pan(dx,dy) {
    cx=(frame.clientWidth/2-rect.left-dx)/rect.pw;cy=(frame.clientHeight/2-rect.top-dy)/rect.ph;layout();
  }
  const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(layout):null;
  resize?.observe(frame); signal.addEventListener('abort',()=>resize?.disconnect(),{once:true});
  layout();setSource(initialSource);
  return {frame,plane,canvas,uv,zoom,pan,viewport,setSource,screen:p=>({x:rect.left+p.x*rect.pw,y:rect.top+p.y*rect.ph})};
}

function markAim(view,p,locked=false) {
  const aim=view.querySelector('.pz-aim');
  Object.assign(aim.style,{left:`${p.x}px`,top:`${p.y}px`});
  aim.classList.toggle('pz-locked',locked);
}

const mountScopes = new WeakMap();
export function createPhonePuzzleTools(deps = {}) {
  ensurePhonePuzzleStyles();
  const local={axes:{},flags:{},phonePuzzle:{}};
  const career=()=>deps.getCareer?.() || local;
  const stage=(state={})=>deps.getCareer?.()?.currentStageId || state?.stageId || state?.currentStageId || '1-1';
  const since=(id,state)=>stageOrder(stage(state))>=stageOrder(id);
  const flag=key=>career().flags?.[key] ?? career().axes?.[key] ?? career().sideState?.[key] ?? career()[key];
  const play=(name,opts)=>deps.sound?.play?.(name,opts);
  const save=()=>deps.save?.();
  const journal=()=>career().phonePuzzle ||= {};
  function recordFlag(key,thread) {
    if (flag(key)) return;
    (career().flags ||= {})[key]=true;
    deps.applyEffects?.(sanitizePuzzleEffects({[key]:true}));
    if(thread) deps.unlockThread?.(thread,thread==='MYS1_03_PAWNSHOP'?{flag:key,contact:'当铺 Sal',turns:PAWN_THREAD}:{flag:key});
    save();
  }
  function bind(root,tool,onAction) {
    const view=root?.matches?.(`[data-pz-view="${tool}"]`)?root:root?.querySelector?.(`[data-pz-view="${tool}"]`);
    if(!view) return null;
    mountScopes.get(view)?.abort();
    const controller=new AbortController(), {signal}=controller;
    mountScopes.set(view,controller);
    // The phone host replaces panels with innerHTML and has no unmount hook.
    const observe=new MutationObserver(()=>{if(!view.isConnected) controller.abort();});
    observe.observe(view.ownerDocument,{childList:true,subtree:true});
    signal.addEventListener('abort',()=>observe.disconnect(),{once:true});
    view.addEventListener('click',e=>{
      const el=e.target.closest?.('button[data-pz]');
      if(!el || el.disabled || !view.contains(el)) return;
      play('ios_tap');
      if(el.dataset.pz==='back') {
        const close=view.closest('#iosPhotoViewer')?.querySelector('[data-ipv-close]');
        controller.abort();
        if (close) { close.click(); return; }
        deps.navigateHome?.();return;
      }
      onAction?.(el.dataset.pz,el,e);
    },{signal});
    return {view,signal,controller};
  }
  const empty=(tool,title,text)=>shell(tool,title,say(text));
  function storyClock(s={}) {
    if(s.clock) return s.clock;
    const base=deps.getClock?.() || {};
    const live=career().liveStageClock?.[stage(s)];
    const rawDate=s.date || live?.iso || live?.date || base.iso || base.date || '';
    const translated=String(rawDate).match(/(?:(\d{4})年)?\s*(\d{1,2})月\s*(\d{1,2})日/);
    const year=translated?.[1] || String(base.iso || base.date || '').match(/^\d{4}/)?.[0];
    const date=translated && year?`${year}-${translated[2].padStart(2,'0')}-${translated[3].padStart(2,'0')}`:rawDate;
    return {...base,date,time:s.time || (typeof live==='string'?live:live?.time) || base.time};
  }
  function cameraRecord(s={}) {
    const id=stage(s), clock=storyClock(s), list=CAMERA_SCAN_TARGETS.filter(r=>r.stage===id);
    const scene=s.sceneId || s.scene, active=s.targetId || scene;
    const match=list.find(r=>[r.id,r.scene,r.src,r.src.split('/').pop().slice(0,-4)].includes(active)
      || (r.art==='wall' && active==='ch1_2_citadel_drive'));
    if(match) return match;
    if(s.targetId || scene) return null;
    return list.find(r=>r.date===clock.date) || list[0];
  }
  function cameraClock(s,r) {
    const c=storyClock(s);
    return {date:c.date || s.date || r?.date, time:c.time || s.time || r?.window[0] || '12:00',tz:c.tz || 'PDT'};
  }
  function inWindow(r,c) {
    return !!r && r.date===c.date && c.tz==='PDT' && c.time.slice(0,5)>=r.window[0] && c.time.slice(0,5)<=r.window[1];
  }
  function renderCameraMarkup(s={}) {
    s=s || {};
    const target=cameraRecord(s), c=cameraClock(s,target), z=clamp(s.zoom ?? 1,.5,3.5);
    const list=CAMERA_SCAN_TARGETS.filter(r=>r.stage===stage(s));
    return shell('camera','相机',`<div class="pz-hud"><span>闪光灯 关闭</span><time>${esc(c.time)} ${esc(c.tz)}</time><span>${inWindow(target,c) && target.art==='wall'?'LOW SUN 12°':'自动测光'}</span></div>
      <div class="pz-cam-finder">${optic('相机取景器')}<label class="pz-exposure"><svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3" fill="currentColor"/><path stroke="currentColor" d="M10 1v3m0 12v3M1 10h3m12 0h3M4 4l2 2m8 8 2 2M4 16l2-2m8-8 2-2"/></svg>
      <input data-pz="ev" aria-label="曝光补偿 EV" type="range" min="-2" max="2" step=".1" value="0"><output>0 EV</output></label></div>
      <div class="pz-cam-controls"><div class="pz-cam-zoom-arc">${zoomStops.map(([v,mm])=>button('focal',`${v.toFixed(1)}×<small>${mm} mm</small>`,`data-value="${v}" aria-pressed="${z===v}"`)).join('')}</div>
      <input data-pz="zoom" aria-label="光学变焦" type="range" min=".5" max="3.5" step=".05" value="${z}"><output data-pz="readout">${z.toFixed(1)}×</output>
      ${say(target && !inWindow(target,c)?target.outside:'点按画面移动准星，调焦后按快门。')}
      <div class="pz-capture-row"><span>${esc(target?.title || s.city || '现场')}</span>${button('shutter','','class="pz-shutter" aria-label="拍摄现场照片"')}<span>照片</span></div>
      ${list.length && !s.sceneId ? `<label>拍摄地点 <select data-pz="scene">${s.scene?'<option value="">当前位置</option>':''}${list.map(r=>`<option value="${r.id}" ${r===target?'selected':''}>${esc(r.title)}</option>`).join('')}</select></label>`:''}
      ${journal().captures?.length?button('roll','最近拍摄'):''}<div class="pz-camera-roll" hidden></div></div>`);
  }
  function replacePanel(view, markup, mount) {
    const next=view.ownerDocument.createElement('template');
    next.innerHTML=markup.trim();
    const panel=next.content.firstElementChild;
    mountScopes.get(view)?.abort();
    view.replaceWith(panel);mount(panel);
  }

  function mountCamera(root,s={}) {
    s ||= {};
    const target=cameraRecord(s), ch=stage(s);
    const record=target || {src:stageArt[ch] || 'assets/backdrops/ch1_2_citadel_i5_drive.jpg',art:'road',ratio:16/9,spots:[]};
    let zoom=clamp(s.zoom ?? 1,.5,3.5), aimed, pending, locked, timer, review=false;
    let reviewPhoto=journal().capturePhotos?.[s.photoId] || journal().lastPhoto;
    const binding=bind(root,'camera',(action,el)=>{
      if(action==='focal') setZoom(Number(el.dataset.value));
      if(action==='shutter') capture();
      if(action==='again') {s.shot='';s.photoId='';replacePanel(view,renderCameraMarkup(s),next=>mountCamera(next,s));}
      if(action==='roll') {
        const roll=view.querySelector('.pz-camera-roll');roll.hidden=!roll.hidden;
        roll.innerHTML=CAMERA_SCAN_TARGETS.filter(r=>since(r.stage,s) && flag(r.spots[0].flag)).map(r=>button('inspect-shot',esc(r.title),`data-id="${r.id}"`)).join('');
      }
      if(action==='inspect-shot') {
        const item=journal().capturePhotos?.[el.dataset.id];
        if(item) {
          s.shot=item.src;s.photoId=el.dataset.id;reviewPhoto=item;
          view.querySelector('.pz-camera-roll').hidden=true;reset();showReview(item.alt);
        } else replacePanel(view,renderPhotoExifMarkup(el.dataset.id,s),next=>mountPhotoExif(next,el.dataset.id,s));
      }
      if(action==='message-photo') {
        if(reviewPhoto) deps.openThread?.(el.dataset.contact || s.returnToContact || 'Danny',{attachment:reviewPhoto});
      }
    });
    if(!binding) return;
    const {view,signal}=binding, range=locator(view,'zoom'), status=view.querySelector('.pz-status');
    const source=()=>record.wide && zoom<record.minZoom?record.wide:record.src;
    const lens=mountOptic(view,record,source(),signal), frame=lens.frame;
    const inside=()=>stage(s)===ch && inWindow(target,cameraClock(s,target));
    function showReview(message) {
      review=true;
      view.querySelector('.pz-cam-finder').innerHTML=`<img class="pz-shot" src="${esc(s.shot)}" alt="刚拍摄的照片">`;
      view.querySelector('.pz-cam-zoom-arc').hidden=true;range.hidden=true;locator(view,'readout').hidden=true;
      const location=locator(view,'scene')?.closest('label');
      if(location) location.hidden=true;
      status.textContent=message;
      const recipients=new Set([s.returnToContact,'老妈','Danny','Mirage 戒网瘾五排群','Sora']);
      if(!since('2-2') || (since('3-2') && !since('4-3'))) recipients.delete('Sora');
      for (const n of [...recipients]) {
        if (!n || deps.isPresentAtLiveTable?.(n)) recipients.delete(n);
      }
      view.querySelector('.pz-capture-row').innerHTML=button('again','重拍')+
        [...recipients].filter(Boolean).map(n=>button('message-photo',`发给${esc(n)}`,`data-contact="${esc(n)}"`)).join('');
    }
    if(s.shot && s.shot===reviewPhoto?.src) {showReview('现场照片已保存。');return;}
    if(!target && s.scene) {
      import('./art/scene-painters.mjs').then(({getScenePainter})=>{
        if(signal.aborted || !view.isConnected) return;
        const paint=getScenePainter(s.scene),ctx=lens.canvas.getContext('2d');
        const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        let last=-Infinity,raf=0;
        function draw(t) {
          if(signal.aborted || !view.isConnected || review) return;
          if(t-last>66 && !document.hidden) {
            const pointer=aimed?{x:aimed.x/frame.clientWidth*2-1,y:aimed.y/frame.clientHeight*2-1}:{x:0,y:0};
            paint(ctx,lens.canvas.width,lens.canvas.height,t/1000,pointer);last=t;
          }
          if(!reduced) raf=requestAnimationFrame(draw);
        }
        signal.addEventListener('abort',()=>cancelAnimationFrame(raf),{once:true});draw(performance.now());
      }).catch(()=>{});
    }
    function develop(point) {
      const layer=view.ownerDocument.createElement('canvas');
      layer.className='pz-developed';layer.width=lens.canvas.width;layer.height=lens.canvas.height;
      const ctx=layer.getContext('2d'),w=layer.width,h=layer.height;
      const x=point.x*w,y=point.y*h,rx=point.r*w,ry=point.r*h;
      ctx.save();ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);ctx.clip();
      ctx.filter='contrast(1.5) saturate(.85)';ctx.drawImage(lens.canvas,0,0);ctx.filter='none';
      const rim=ctx.createLinearGradient(x-rx,y+ry,x+rx,y-ry);
      rim.addColorStop(0,'rgba(9,13,20,.58)');rim.addColorStop(.7,'rgba(9,13,20,0)');rim.addColorStop(1,'rgba(229,154,60,.63)');
      ctx.fillStyle=rim;ctx.fillRect(x-rx,y-ry,rx*2,ry*2);
      ctx.fillStyle='#f8ce8e';ctx.font=`600 ${Math.max(9,Math.round(w*.015))}px monospace`;ctx.textAlign='center';
      point.text.split(' · ').forEach((part,i)=>ctx.fillText(part,x,y+i*w*.019,rx*1.8));
      ctx.restore();lens.plane.append(layer);
    }
    function reset() {
      clearTimeout(timer); pending=null;locked=null;
      view.querySelector('.pz-developed')?.remove();
      view.classList.remove('pz-focused');
    }
    function focus(p) {
      if(review) return;
      aimed=p;markAim(view,p);
      const uv=lens.uv(p), point=record.spots.find(h=>Math.hypot(uv.x-h.x,uv.y-h.y)<=h.r);
      if(!inside() || zoom<record.minZoom || !point) {
        reset(); status.textContent=target && !inside()?target.outside:'点按画面移动准星，调焦后按快门。';return;
      }
      if (point===locked) {markAim(view,p,true);return;}
      if(point===pending) return;
      reset();pending=point;status.textContent='正在测光…';
      timer=setTimeout(()=>{
        if(signal.aborted || !view.isConnected || !inside()) return;
        locked=point;develop(point);markAim(view,aimed,true);view.classList.add('pz-focused');play('camera_focus_pip');
        status.textContent=`AE/AF LOCK · ${point.text}　按快门存档`;
      },1200);
    }
    function setZoom(value,quiet=false) {
      const z=clamp(value,.5,3.5), old=zoom;
      if(!quiet && zoomStops.some(([v])=>(old<v && z>=v) || (old>=v && z<v))) play('camera_zoom_detent');
      zoom=z;s.zoom=z;range.value=z;
      reset();lens.setSource(source());
      // Each close-up is already framed at its marked focal length.
      lens.zoom(record.minZoom && zoom>=record.minZoom ? zoom/record.minZoom : (record.wide?Math.max(.78,zoom):Math.max(.78,zoom/(record.minZoom || 1))));
      locator(view,'readout').textContent=`${zoom.toFixed(2).replace(/0$/,'')}×`;
      view.querySelectorAll('[data-pz="focal"]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.value)===zoom));
      if(aimed) focus(aimed);
    }
    function capture() {
      if(review) return;
      const selected=inside() && zoom>=record.minZoom && locked;
      review=true;play('camera_shutter');
      const snapshot=view.ownerDocument.createElement('canvas');
      snapshot.width=600;snapshot.height=Math.max(1,Math.round(600*(frame.clientHeight||1)/(frame.clientWidth||1)));
      const ctx=snapshot.getContext('2d');
      const scale=snapshot.width/(frame.clientWidth||1), xy=lens.screen({x:0,y:0}), end=lens.screen({x:1,y:1});
      ctx.fillStyle='#090d14';ctx.fillRect(0,0,snapshot.width,snapshot.height);
      ctx.filter=lens.plane.style.filter || 'none';
      ctx.drawImage(lens.canvas,xy.x*scale,xy.y*scale,(end.x-xy.x)*scale,(end.y-xy.y)*scale);
      const overlay=view.querySelector('.pz-developed');
      if(overlay && selected) ctx.drawImage(overlay,xy.x*scale,xy.y*scale,(end.x-xy.x)*scale,(end.y-xy.y)*scale);
      reset();
      const src=snapshot.toDataURL('image/jpeg',.72), item={type:'photo',src,alt:selected?.text || record.title || '现场照片'};
      s.shot=src;s.photoId=selected?record.id:'';reviewPhoto=item;
      journal().lastPhoto=item;
      if(selected) {
        const album=journal().captures ||= [];
        if(!album.includes(record.id)) album.push(record.id);
        const clock=cameraClock(s,target);
        (journal().capturePhotos ||= {})[record.id]={...item,id:record.id,stageId:ch,date:clock.date,time:clock.time};
        recordFlag(selected.flag,record.art==='watch'?'MYS1_03_PAWNSHOP':null);
      }
      save();
      showReview(selected?`光学字迹已提取，已存入相册与方格本。${selected.text}`:'现场照片已保存。');
      if(selected && !locator(view,'roll')) view.querySelector('.pz-camera-roll').insertAdjacentHTML('beforebegin',button('roll','最近拍摄'));
    }
    range.addEventListener('input',()=>setZoom(range.value),{signal});
    const arc=view.querySelector('.pz-cam-zoom-arc');let drag=null,swiped=false;
    arc.addEventListener('pointerdown',e=>{swiped=false;drag={x:e.clientX,z:zoom};},{signal});
    arc.addEventListener('pointermove',e=>{
      if(!drag || !e.buttons) return;
      const dx=e.clientX-drag.x;if(Math.abs(dx)<5 && !swiped) return;
      swiped=true;if(e.isTrusted) arc.setPointerCapture?.(e.pointerId);
      setZoom(Math.round((drag.z+dx*3/Math.max(1,arc.clientWidth))*20)/20);
    },{signal});
    for(const event of ['pointerup','pointercancel']) arc.addEventListener(event,()=>{drag=null;},{signal});
    arc.addEventListener('click',e=>{if(swiped) {e.stopPropagation();swiped=false;}},{signal,capture:true});
    locator(view,'ev').addEventListener('input',e=>{
      const n=Number(e.target.value);lens.plane.style.filter=`brightness(${2**(n*.5)})`;
      e.target.nextElementSibling.textContent=`${n>0?'+':''}${n.toFixed(1)} EV`;
    },{signal});
    const aimEvent=e=>focus(lens.viewport(e.clientX,e.clientY));
    frame.addEventListener('pointerdown',e=>{if(e.isTrusted) frame.setPointerCapture?.(e.pointerId);aimEvent(e);},{signal});
    frame.addEventListener('pointermove',e=>{if(e.buttons) aimEvent(e);},{signal});
    frame.addEventListener('pointercancel',reset,{signal});
    frame.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)) return;
      e.preventDefault();const p=aimed || {x:frame.clientWidth/2,y:frame.clientHeight/2};
      focus({x:clamp(p.x+({ArrowLeft:-8,ArrowRight:8}[e.key]||0),0,frame.clientWidth),y:clamp(p.y+({ArrowUp:-8,ArrowDown:8}[e.key]||0),0,frame.clientHeight)});
    },{signal});
    locator(view,'scene')?.addEventListener('change',e=>{
      s.targetId=e.target.value;replacePanel(view,renderCameraMarkup(s),next=>mountCamera(next,s));
    },{signal});
    view.classList.toggle('pz-glare',!!target && !inside() && cameraClock(s,target).time>='08:00' && cameraClock(s,target).time<'18:00');
    view.classList.toggle('pz-night',!!target && !inside() && !view.classList.contains('pz-glare'));
    signal.addEventListener('abort',reset,{once:true});setZoom(zoom,true);
  }

  function findPhoto(id,s={}) {
    const input=typeof id==='object'?id?.id || id?.src:id;
    const path=s?.src || (typeof id==='object'?id?.src:input);
    const records=[...FORENSIC_PHOTOS,...CAMERA_SCAN_TARGETS],known=byAsset(records,input) || byAsset(records,path);
    if(known) return since(known.stage,s) ? known:null;
    if(typeof path!=='string' || !/^assets\/(?:photos|backdrops)\/[\w-]+\.(?:jpe?g|gif|png|webp)$/i.test(path)) return null;
    return {src:path,title:s?.title || s?.alt || '照片',ratio:4/3,art:'road',spots:[]};
  }
  function renderPhotoExifMarkup(id,s={}) {
    const r=findPhoto(id,s); if(!r) return empty('exif','照片','最近项目里还没有这张照片。');
    const fields=[r.device,r.focal,r.aperture && `ƒ/${r.aperture}`,r.shutter && `${r.shutter} s`,r.iso];
    const anomaly=key=>r.anomalyFields?.includes(key)?'pz-anomaly':'';
    const map=r.gps?`<div class="pz-map"><svg viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 54L59 51 115 34 178 41 300 12M10 0l53 80m29-80 62 80m31-80 56 80M0 21l300 36M0 76l300-40"/><circle cx="152" cy="39" r="5"/></svg><span>${esc(r.location)}<small>${esc(r.gps)}</small></span></div>`:'<small>未附 GPS 定位</small>';
    return shell('exif',r.title,`${optic('照片，轻点放大，拖动查看局部')}<div class="pz-toolbar">
      ${button('minus','−','aria-label="缩小"')}<output data-pz="readout">1.0×</output>${button('plus','+','aria-label="放大"')}
      ${button('info','<span class="pz-i-badge" aria-hidden="true">i</span> 信息','class="pz-info-btn" aria-expanded="false" aria-label="查看照片信息 (Information)"')}</div>${say('轻点可放大细节，点底栏 ⓘ 查看拍摄信息。')}
      <section class="pz-drawer" hidden><i class="pz-grip"></i><div class="pz-date-card ${anomaly('date')}"><span class="pz-date-kicker">拍摄日期与时间</span><strong class="${anomaly('date')}">${esc(r.date || '拍摄时间未记录')}</strong></div>
      <small>${esc(r.src.split('/').pop())} · ${esc(r.resolution || '—')} · ${esc(r.size || '大小未记录')}</small>
      <div class="pz-lens">${esc(r.device || '设备未记录')}<small>${esc(r.lens || '未附镜头资料')}${r.ev?` · ${esc(r.ev)} EV`:''}</small></div>
      <dl class="pz-strip">${photoLabels.map((label,i)=>`<div class="${anomaly(photoKeys[i])}"><dt>${label}</dt><dd>${esc(fields[i] || '—')}</dd></div>`).join('')}</dl>
      ${r.received?`<small>收到时间 ${esc(r.received)}</small>`:''}${r.source?`<small class="${anomaly('source')}">来源 ${esc(r.source)}</small>`:''}
      ${r.anomaly?`<p class="pz-anomaly">${esc(r.anomaly)}</p>`:''}${map}</section>`, '返回');
  }
  function mountPhotoExif(root,id,s={}) {
    let zoom=1,read=false,lastSpot=null;
    const r=findPhoto(id,s);
    const binding=bind(root,'exif',action=>{
      if(!r) return;
      if(action==='info') showInfo(drawer.hidden);
      if(action==='plus' || action==='minus') setZoom(zoom+(action==='plus'?.5:-.5));
    });
    if(!binding || !r) return;
    const {view,signal}=binding,lens=mountOptic(view,r,r.src,signal),frame=lens.frame;
    const drawer=view.querySelector('.pz-drawer'),status=view.querySelector('.pz-status'), pointers=new Map();
    let start, previous, pinch=0, hadPinch=false, dragged=false, aim;
    const center=()=>({x:frame.clientWidth/2,y:frame.clientHeight/2});
    function lock(point) {
      aim=point;
      const uv=lens.uv(point);
      const h=zoom>=2.2 && r.spots.find(h=>Math.hypot(uv.x-h.x,uv.y-h.y)<=h.r);
      markAim(view,point,!!h);frame.classList.toggle('pz-found',!!h);
      if(!h) return;
      if(lastSpot!==h) play('camera_focus_pip');
      lastSpot=h;status.textContent=h.text;
      if(r.minZoom && !flag(h.flag)) {status.textContent='原照的表面有一层反光，得在现场测光。';return;}
      if(!r.anomaly || read) recordFlag(h.flag);
      else status.textContent+=' · 上滑核对拍摄信息。';
    }
    function showInfo(open) {
      drawer.hidden=!open;locator(view,'info').setAttribute('aria-expanded',open);
      if(open) {
        read=true;
        if(!r.minZoom) {
          if(lastSpot) recordFlag(lastSpot.flag);
          else if(r.anomaly || r.anomalyFields?.length) {
            for(const h of r.spots || []) if(h.flag) recordFlag(h.flag);
          }
        }
        drawer.scrollIntoView?.({block:'nearest'});
      }
    }
    function setZoom(z,p=aim || center()) {
      zoom=clamp(z,1,3.5);lens.zoom(zoom,p);locator(view,'readout').textContent=`${zoom.toFixed(1)}×`;lock(p);
    }
    const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
    frame.addEventListener('pointerdown',e=>{
      const p=lens.viewport(e.clientX,e.clientY);pointers.set(e.pointerId,p);if(e.isTrusted) frame.setPointerCapture?.(e.pointerId);
      if(pointers.size===1) {start=previous=p;hadPinch=dragged=false;}
      if(pointers.size===2) {pinch=distance();hadPinch=true;}
    },{signal});
    frame.addEventListener('pointermove',e=>{
      if(!pointers.has(e.pointerId)) return;
      const p=lens.viewport(e.clientX,e.clientY);pointers.set(e.pointerId,p);
      if(pointers.size===2) {
        const [a,b]=[...pointers.values()],d=distance();
        if(pinch>0) setZoom(zoom*d/pinch,{x:(a.x+b.x)/2,y:(a.y+b.y)/2});pinch=d;
      } else if(!hadPinch) {
        if(Math.hypot(p.x-start.x,p.y-start.y)>5) dragged=true;
        if(dragged && zoom>1) {lens.pan(p.x-previous.x,p.y-previous.y);lock(p);}
      }
      previous=p;
    },{signal});
    frame.addEventListener('pointerup',e=>{
      if(!pointers.has(e.pointerId)) return;
      const p=lens.viewport(e.clientX,e.clientY);pointers.delete(e.pointerId);
      if(!pointers.size && !hadPinch) {
        if(zoom===1 && p.y<start.y-30) showInfo(true);
        else if(!dragged) {if(zoom<2.2) setZoom(2.4,p);else lock(p);}
      }
    },{signal});
    frame.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);hadPinch=true;},{signal});
    frame.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.002),lens.viewport(e.clientX,e.clientY));},{passive:false,signal});
    frame.addEventListener('keydown',e=>{
      if(e.key==='Enter' || e.key===' ') {e.preventDefault();setZoom(Math.max(2.4,zoom),aim||center());return;}
      const shift={ArrowLeft:[18,0],ArrowRight:[-18,0],ArrowUp:[0,18],ArrowDown:[0,-18]}[e.key];
      if(shift) {e.preventDefault();lens.pan(...shift);lock(center());}
    },{signal});
  }
  let phoneTab='keypad', number='', call=null, padOpen=false, extension='', redrawPhone=null, player=null, voiceIndex=null;
  const pad=()=>`<div class="pz-keys">${[...'123456789*0#'].map((k,i)=>button('digit',`<b>${k}</b><small>${['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ','','+',''][i]}</small>`,`data-key="${k}" aria-label="${k}"`)).join('')}</div>`;
  const timecode=n=>`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}`;
  function stopPlayer() {player?.abort();player=null;}
  async function phoneVoice(id,signal) {
    if(typeof window==='undefined' || deps.sound?.muted) return;
    voiceIndex ||= fetch(asset('assets/voice/manifest.json')).then(r=>r.ok?r.json():null).catch(()=>null);
    const clip=(await voiceIndex)?.clips?.[id];
    if(!clip?.file || signal.aborted || deps.sound?.muted) return;
    const voice=deps.voiceover || globalThis.riverLabVoiceover;
    if(voice?.speak) {
      signal.addEventListener('abort',()=>voice.stop?.('phone_puzzle'),{once:true});
      await voice.speak({clipId:id,speaker:PHONE_CLIPS[id].name,category:'phone_puzzle',priority:3});
      return;
    }
    const AC=window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    const ctx=new AC();
    signal.addEventListener('abort',()=>ctx.close().catch(()=>{}),{once:true});
    const response=await fetch(asset(`assets/voice/${clip.file}`),{signal});
    if(!response.ok) return;
    const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
    if(signal.aborted) return;
    const src=ctx.createBufferSource(),hi=ctx.createBiquadFilter(),lo=ctx.createBiquadFilter();
    const comp=ctx.createDynamicsCompressor(),gain=ctx.createGain();
    src.buffer=buffer;hi.type='highpass';hi.frequency.value=300;lo.type='lowpass';lo.frequency.value=3400;
    gain.gain.value=deps.sound?.volume ?? .7;
    src.connect(hi).connect(lo).connect(comp).connect(gain).connect(ctx.destination);
    await ctx.resume();if(!signal.aborted) src.start();
  }
  function playClip(view,id,onFinish,toneAlreadyPlayed=false) {
    stopPlayer();
    const c=PHONE_CLIPS[id],box=view.querySelector('.pz-vm');
    if(!c || !box) return;
    player=new AbortController();const {signal}=player,begin=Date.now();
    if(id==='vo_sit_sora_dead') {if(!toneAlreadyPlayed) play('sit_disconnected');}
    else play('desert_voicemail_bed');
    let spoken=-1,lastBed=0;
    function tick() {
      if(signal.aborted || !view.isConnected) {stopPlayer();return;}
      const t=Math.min(c.duration,(Date.now()-begin)/1000);
      const current=c.lines.filter(([at])=>at<=t);
      box.querySelector('progress').value=t;
      box.querySelector('time').textContent=`${timecode(t)} / ${timecode(c.duration)}`;
      if(spoken!==current.length) {
        spoken=current.length;
        const transcript=box.querySelector('.pz-transcript');
        transcript.textContent=current.map(([,line])=>line).join('\n');transcript.scrollTop=transcript.scrollHeight;
      }
      if(id==='vo_vm_artie_last' && t-lastBed>=6) {play('desert_voicemail_bed');lastBed=t;}
      if(t>=c.duration) {stopPlayer();onFinish?.();}
    }
    const interval=setInterval(tick,180);
    signal.addEventListener('abort',()=>clearInterval(interval),{once:true});
    phoneVoice(id,signal).catch(()=>{});tick();
  }
  function vmMarkup(id) {
    const clip=PHONE_CLIPS[id];
    return `<article class="pz-vm"><header><strong>${esc(clip.name)}</strong><time>0:00 / ${timecode(clip.duration)}</time></header>
      <div class="pz-wave" aria-hidden="true">${Array.from({length:46},(_,i)=>`<i style="height:${12+Math.abs(Math.sin(i*3.7)*Math.cos(i*.58))*87}%"></i>`).join('')}</div>
      <progress max="${clip.duration}" value="0" aria-label="播放进度"></progress><small>实时转写</small><p class="pz-transcript" aria-live="polite"></p></article>`;
  }
  function dialNumber(rawNumber) {
    const n=normalizeNumber(rawNumber);
    if(!n) return {ok:false};
    stopPlayer();number=n;extension='';padOpen=false;
    const route=PHONE_DIAL_ROUTES[n];
    const visible=route && since(route.stage);
    const disconnected=!visible || (n==='3105550350' && since('3-2'));
    call={number:n,name:visible?route.name:n,clip:disconnected?'vo_sit_sora_dead':route.clip,
      message:disconnected?'号码已停用 · Disconnected':route.message, sms:visible && route.sms,disconnected};
    const recents=journal().recents ||= [];
    recents.unshift({number:n,stage:stage(),time:storyClock().time || '—'});recents.splice(30);
    if(n==='8005550199') recordFlag('dialedHr800');
    save();phoneTab='keypad';
    if(redrawPhone) redrawPhone(true);
    else if(disconnected) {play('sit_disconnected');call.sitPlayed=true;}
    return {ok:true,...call};
  }
  function phoneBody() {
    const tabs=`<nav class="pz-tabs" aria-label="电话">${Object.entries(tabNames).map(([id,name])=>button('tab',name,`data-tab="${id}" aria-pressed="${id===phoneTab}"`)).join('')}</nav>`;
    if(call) return `<div class="pz-call"><small>蜂窝通话</small><h2>${esc(call.name)}</h2><p>${esc(call.number)}</p>
      ${call.clip?vmMarkup(call.clip):say(call.message)}${call.disconnected?say('号码已停用 · Disconnected'):''}
      <div class="pz-extension" aria-live="polite">${esc(extension)}</div><div data-pz="inpad" ${padOpen?'':'hidden'}>${pad()}</div>
      <div class="pz-call-actions">${!call.disconnected?button('toggle','小键盘',`aria-expanded="${padOpen}"`):''}${call.sms?button('sms','发送短信'):''}${button('end','结束通话','class="pz-end"')}</div></div>`;
    if(phoneTab==='recents') {
      const rows=(journal().recents || []).filter(r=>since(r.stage));
      return `<h2>最近通话</h2>${rows.map(r=>button('dial-stored',`<strong>${esc(PHONE_DIAL_ROUTES[r.number] && since(PHONE_DIAL_ROUTES[r.number].stage)?PHONE_DIAL_ROUTES[r.number].name:r.number)}</strong><small>${esc(r.number)} · ${esc(r.time)}</small>`,`class="pz-list-row" data-number="${esc(r.number)}"`)).join('') || say('最近还没有通话。')}${tabs}`;
    }
    if(phoneTab==='voicemail') {
      const clips=[];
      if(flag('mys1_heard_artie_voicemail') && since('1-3')) clips.push(['vo_vm_artie_last','2025-09-18 23:41 PDT']);
      if(since('3-2')) clips.push(['vo_vm_ray_3_1','21:40 PDT']);
      return `<h2>语音信箱</h2>${clips.map(([id,time])=>button('listen',`<strong>${esc(PHONE_CLIPS[id].name)}</strong><small>${time} · ${timecode(PHONE_CLIPS[id].duration)}</small>`,`class="pz-list-row" data-clip="${id}"`)).join('') || say('没有已保存的留言。')}<div class="pz-playback"></div>${tabs}`;
    }
    return `<div class="pz-dial"><input class="pz-number" data-pz="number" type="tel" aria-label="电话号码" inputmode="tel" maxlength="24" value="${esc(number)}" placeholder="输入号码">
      ${pad()}<div class="pz-dial-actions">${button('call','呼叫','class="pz-call-key"')}${button('erase','退格','aria-label="删除最后一位"')}</div>
      ${flag('mys1_saw_dial_760') && since('1-2')?button('dial-stored','方格本 · 760-555-0198','data-number="7605550198" class="pz-list-row"'):''}</div>${tabs}`;
  }
  function renderPhoneKeypadMarkup(tab='keypad') {
    if(Object.hasOwn(tabNames,tab)) phoneTab=tab;
    return shell('phone','电话',`<div class="pz-phone-body">${phoneBody()}</div>`);
  }
  function mountPhoneKeypad(root) {
    let endedTimer=0;
    const binding=bind(root,'phone',(action,el)=>{
      if(action==='digit') press(el.dataset.key);
      if(action==='call') dialNumber(number);
      if(action==='erase') {play('ios_backspace_tick');number=number.slice(0,-1);locator(view,'number').value=number;}
      if(action==='dial-stored') dialNumber(el.dataset.number);
      if(action==='tab') {phoneTab=el.dataset.tab;draw(false);}
      if(action==='toggle') {
        padOpen=!padOpen;locator(view,'inpad').hidden=!padOpen;el.setAttribute('aria-expanded',padOpen);
      }
      if(action==='sms') {
        const dialMap={'7025550173':'当铺 Sal','7025550112':'Prof. Hal','7605550198':'Barstow 仓储'};
        const targetContact=dialMap[call?.number] || call?.name || call?.number;
        end();
        if (targetContact) deps.openThread?.(targetContact);
      }
      if(action==='end') end();
      if(action==='listen') {
        view.querySelector('.pz-playback').innerHTML=vmMarkup(el.dataset.clip);
        playClip(view,el.dataset.clip);
      }
    });
    if(!binding) return;
    const {view,signal}=binding;
    function end() {call=null;number='';extension='';padOpen=false;draw(false);}
    function draw(speak) {
      clearTimeout(endedTimer);stopPlayer();
      view.querySelector('.pz-phone-body').innerHTML=phoneBody();
      if(!speak || !call) return;
      if(call.clip) playClip(view,call.clip,['vo_vm_artie_last','vo_sit_sora_dead'].includes(call.clip)?end:null,call.sitPlayed);
      else if(call.number==='7025550149') {
        play('dtmf',{key:'0'});play('dtmf',{key:'0',delay:1});
        endedTimer=setTimeout(()=>{const msg=call?.message;end();locator(view,'number')?.insertAdjacentHTML('afterend',say(msg));},2000);
      } else play(call.number==='639175550184'?'chip_stack':call.number==='7025550173'?'tick':'ios_recv');
    }
    function press(key) {
      if(!/^[\d*#]$/.test(key)) return;
      play('dtmf',{key});
      if(!call) {number=(number+key).slice(0,24);locator(view,'number').value=number;return;}
      if(!padOpen) return;
      extension=key==='*'?'*':(extension+key).slice(-12);
      view.querySelector('.pz-extension').textContent=extension;
      if(key!=='#' || call.number!=='7605550198') return;
      if(extension==='*134088#' && since('1-3')) {
        play('relay_latch');recordFlag('mys1_heard_artie_voicemail');
        call.clip='vo_vm_artie_last';call.name='Artie Vance';extension='';padOpen=false;draw(true);
      } else {play('ios_error_buzz');extension='';view.querySelector('.pz-extension').textContent='未接通留言箱，请重试。';}
    }
    view.addEventListener('input',e=>{if(e.target.dataset.pz==='number') number=e.target.value;},{signal});
    view.addEventListener('keydown',e=>{
      if(e.target.matches('input')) {if(e.key==='Enter') dialNumber(number);return;}
      if(e.ctrlKey || e.metaKey || e.altKey) return;
      if(/^[\d*#]$/.test(e.key) && (padOpen || (!call && phoneTab==='keypad'))) {e.preventDefault();press(e.key);}
    },{signal});
    redrawPhone=draw;
    signal.addEventListener('abort',()=>{
      clearTimeout(endedTimer);
      if(redrawPhone===draw) {redrawPhone=null;stopPlayer();call=null;extension='';padOpen=false;}
    },{once:true});
    if(call) draw(true);
  }

  function renderLockedNoteMarkup(id='NOTE_BARSTOW_19') {
    if(id!=='NOTE_BARSTOW_19' || !since('1-3')) return empty('note','备忘录','这里还没有共享清单。');
    const unlocked=flag('mys1_unlocked_note');
    return shell('note','备忘录',`<h2>[Shared] BARSTOW_UNIT_19_INVENTORY</h2>${unlocked?`<article class="pz-inventory"><h3>19 号柜清点单</h3><p>上层铁盒 · Clara 的学费，已完税储蓄国债 $18,400。</p><hr><p>下层皮册 · 《西海岸地下私局做局实录》</p><p>休斯顿老规矩，护牌码抵住表盘边缘：十二点 Ace，三点 Jack，六点 Ten。</p></article>`:
      `<div class="pz-lockgate"><svg viewBox="0 0 64 72" width="50" height="58" aria-hidden="true"><path d="M17 33V21a15 15 0 0 1 30 0v12" fill="none" stroke="currentColor" stroke-width="5"/><rect x="8" y="31" width="48" height="36" rx="7" fill="currentColor"/><path d="M32 45v11" stroke="#121a26" stroke-width="5"/></svg><h3>This note is locked.</h3>${button('view-note','View Note')}
      <form class="pz-password" hidden><label for="pz-note-pass">Wild Bill's Black Pair ×2 + Unit # (6 chars)</label><input id="pz-note-pass" name="pass" type="password" maxlength="6" minlength="6" autocomplete="off" autocapitalize="characters" required aria-label="六位备忘录密码"><button type="submit" data-pz="unlock">解锁</button></form>${say('')}</div>`}`);
  }
  function mountLockedNote(root,id='NOTE_BARSTOW_19') {
    const binding=bind(root,'note',action=>{
      if(action==='view-note') {form.hidden=false;form.elements.pass.focus();}
    });
    if(!binding) return;
    const {view,signal}=binding,form=view.querySelector('form');
    form?.addEventListener('submit',e=>{
      e.preventDefault();
      if(!since('1-3') || id!=='NOTE_BARSTOW_19') return;
      if(form.elements.pass.value.trim().toUpperCase()!=='AA8819') {
        play('ios_error_buzz');view.querySelector('.pz-status').textContent='密码不符，再看看牌谱上的两对黑牌。';
        form.animate?.([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],160);
        form.elements.pass.select();return;
      }
      play('cipher_unlock');recordFlag('mys1_unlocked_note');
      replacePanel(view,renderLockedNoteMarkup(id),next=>mountLockedNote(next,id));
    },{signal});
  }
  function g1() {
    const c=career(), a=c.axes || c;
    const branch=flag('G1') || c.gates?.G1;
    if(['1B','G1-1B'].includes(branch)) return false;
    if(['1A','G1-1A'].includes(branch) || flag('CLUE_CLOCK_TELL')) return true;
    return (a.ZOEY ?? a.zoey ?? 15)>=35 || (a.EGO ?? a.ego ?? 45)<=45;
  }
  function drawTable(canvas,solved) {
    const ctx=canvas?.getContext('2d');if(!ctx) return;
    const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#d2c6a7';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#a9b3a0';ctx.lineWidth=1;
    for(let x=0;x<w;x+=22){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=0;y<h;y+=22){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    ctx.beginPath();ctx.ellipse(w*.49,h*.51,w*.38,h*.37,-.025,0,Math.PI*2);
    ctx.fillStyle='#36524b';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#39423e';ctx.stroke();
    const coords=[];
    for(let i=1;i<=9;i++){
      const angle=i*2*Math.PI/9-Math.PI/2;
      const x=w*.49+Math.cos(angle)*w*.37,y=h*.51+Math.sin(angle)*h*.36;coords[i]=[x,y];
      ctx.fillStyle='#ded4b7';ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fill();
      ctx.textAlign='center';ctx.fillStyle='#313630';ctx.font='15px Georgia';ctx.fillText(i,x,y+5);
    }
    ctx.textAlign='center';ctx.fillStyle='#f1e1b9';ctx.font='23px Georgia';
    ctx.fillText(`T${spade}  7${spade}  3\u2663  2${spade}  5\u2666`,w*.49,h*.49);
    ctx.font='15px Georgia';ctx.fillText('River · 2× Pot',w*.49,h*.65);
    if(solved){ctx.strokeStyle='#a13d29';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(...coords[4]);ctx.lineTo(...coords[6]);ctx.lineTo(...coords[2]);ctx.stroke();}
  }
  function renderClockTellBoardMarkup() {
    if(!since('3-2')) return empty('clock','备忘录','还没有这局河牌的记录。');
    if(!g1()) return shell('clock','备忘录','<article class="pz-page pz-torn"><h2>撕掉的一页</h2><p>钢笔尖划穿了纸。剩下半圈桌沿，一团洇开的墨。</p></article>');
    const solved=!!flag('CLUE_CLOCK_TELL');
    const hint=flag('mys1_unlocked_note') || flag('rayMentorBond');
    return shell('clock','钟面复盘',`<article class="pz-page"><small>山谷大道 · 02:55</small><h2>河牌圈，谁弃了什么？</h2>
      <canvas class="pz-table" width="520" height="235" aria-label="九人桌，公共牌 T 黑桃，7 黑桃，3 梅花，2 黑桃，5 方块"></canvas>
      <p>8 号 Justin Q${spade}9${spade} · 6 号 Marcus K${spade}8${spade}</p>
      ${hint?'<aside class="pz-stickynote">12 点 Ace，3 点 Jack，6 点 Ten。 — Houston</aside>':''}
      ${solved?`<p class="pz-stamp">A${spade} / J${spade} 已弃死 · Marcus K${spade}8${spade} 胜率 100%</p>
      ${!journal().clockBranch?`<div class="pz-clock-share">${button('clock-share','发给 Zoey','data-contact="zoey"')}${button('clock-share','请老 Ray 辨认','data-contact="ray"')}${button('clock-seal','把话留在草稿里')}</div>`:say(journal().clockBranch==='none'?'本地封存 · 账记在自己骨头上。':`图已存入${CLOCK_THREADS[journal().clockBranch]?.contact || ''}的会话。`)}`:`<fieldset class="pz-card-row"><legend>圈出两张传过信号的死张</legend>
      ${[...'AKQJT987'].map(k=>button('rank',k+spade,`data-rank="${k}" aria-pressed="false"`)).join('')}</fieldset>
      <fieldset class="pz-dials" disabled><legend>把护牌码拨回桌边的位置</legend>
      ${[[4,'Sora'],[2,'Victor']].map(([seat,name])=>`<label><span class="pz-clockface" data-face="${seat}"><i></i></span>座位 ${seat} · ${name}
      <select data-seat="${seat}" aria-label="座位 ${seat} 钟点"><option value="">钟点</option>${Array.from({length:12},(_,i)=>`<option value="${i+1}">${String(i+1).padStart(2,'0')}:00</option>`).join('')}</select></label>`).join('')}
      ${button('deduce','核对死张')}</fieldset>`}${say('')}</article>`);
  }
  function mountClockTellBoard(root) {
    const chosen=new Set();
    const binding=bind(root,'clock',(action,el)=>{
      if(!since('3-2') || !g1()) return;
      if(flag('CLUE_CLOCK_TELL')) {
        if(journal().clockBranch) return;
        if(action==='clock-share') {
          const branch=el.dataset.contact,thread=CLOCK_THREADS[branch];if(!thread) return;
          const attachment={type:'photo',src:view.querySelector('.pz-table').toDataURL('image/png'),alt:'07/26 · 死张复盘手稿'};
          journal().clockBranch=branch;save();
          deps.unlockThread?.('FORENSIC_2C_'+branch,{contact:thread.contact,text:thread.turns[0].beats[0],turns:thread.turns.map((turn,i)=>i?turn:{...turn,attachment})});
          deps.openThread?.(thread.contact);
        }
        if(action==='clock-seal') {
          const draft='你猜对了，我连本带利全栽了。';el.disabled=true;
          const area=view.querySelector('.pz-clock-share');area.replaceChildren();
          const input=view.ownerDocument.createElement('p');area.append(input);input.textContent=draft;
          let n=draft.length;
          const interval=setInterval(()=>{
            if(!view.isConnected){clearInterval(interval);return;}
            play('ios_backspace_tick');input.textContent=draft.slice(0,--n);
            if(!n){
              clearInterval(interval);journal().clockBranch='none';
              const effects=sanitizePuzzleEffects({clockSharedWith:'none',erasedCryForHelp_3_2:true,ego:2});
              deps.applyEffects?.(effects);save();play('ios_lock');input.textContent='本地加密。账记在自己骨头上，不用别人替我疼。';
            }
          },48);
          binding.signal.addEventListener('abort',()=>clearInterval(interval),{once:true});
        }
        return;
      }
      if(action==='rank'){
        const rank=el.dataset.rank;if(chosen.has(rank)) chosen.delete(rank);else chosen.add(rank);
        el.setAttribute('aria-pressed',chosen.has(rank));play('pen_sketch');
        const ready=chosen.size===2 && chosen.has('A') && chosen.has('J');
        view.querySelector('.pz-dials').disabled=!ready;
        status.textContent=ready?'两张弃牌已圈出。把筹码摆回表盘。':chosen.size>=2?'再对照一下公共牌和两手底牌。':'';
      }
      if(action==='deduce' && chosen.size===2 && chosen.has('A') && chosen.has('J')){
        if(view.querySelector('[data-seat="4"]').value!=='12' || view.querySelector('[data-seat="2"]').value!=='3'){
          status.textContent='两枚筹码和当晚的桌边记录对不上。';play('ios_error_buzz');return;
        }
        play('wire_thud');recordFlag('CLUE_CLOCK_TELL','FORENSIC_2C');
        replacePanel(view,renderClockTellBoardMarkup(),mountClockTellBoard);
      }
    });
    if(!binding) return;
    const {view,signal}=binding,status=view.querySelector('.pz-status');
    drawTable(view.querySelector('.pz-table'),flag('CLUE_CLOCK_TELL'));
    view.querySelectorAll('[data-seat]').forEach(input=>input.addEventListener('change',()=>{
      view.querySelector(`[data-face="${input.dataset.seat}"] i`).style.transform=`rotate(${Number(input.value)*30}deg)`;
      play('chip');
    },{signal}));
  }

  function notebookDiagram(type) {
    const line=(d,color='currentColor')=>`<path d="${d}" stroke="${color}" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const label=(x,y,value,size=13)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="currentColor">${esc(value)}</text>`;
    let drawing='';
    if(['garage','rfid','final'].includes(type)){
      const labels=type==='garage'?['1','2','3 陈叔','4','5','6','7','8']:type==='final'?['Justin','Ivey','Negreanu','Chidwick','老臧','Tony Lin','Fedor','Koon','Mateos']:['1','2','3','4','5','Marcus','7','8','9'];
      drawing=line('M69 42 C110 21 229 24 254 52 Q284 91 238 111 C183 137 80 126 56 100 Q32 63 69 42Z');
      drawing+=label(155,82,type==='garage'?'#688':type==='rfid'?'RFID · 8 CAM':'HORSESHOE',16);
      labels.forEach((name,i)=>{
        const a=i*Math.PI*2/labels.length-Math.PI/2,x=153+124*Math.cos(a),y=76+59*Math.sin(a);
        drawing+=label(x,y,name,12);
        if((type==='garage' && i===2) || (type==='rfid' && i===5)) drawing+=`<ellipse cx="${x}" cy="${y-3}" rx="20" ry="11" transform="rotate(-8 ${x} ${y-3})" fill="none" stroke="#983d2c" stroke-width="2"/>`;
      });
    } else if(type==='pulse'){
      drawing=line('M13 81 L44 80 48 43 53 103 58 79 111 77 116 39 121 103 126 78 177 78 183 40 188 104 194 76 249 75 254 40 259 105 265 76 301 75');
      drawing+=line('M50 117v9m0-4h67m0-6v10','#9b4635')+label(82,145,'4.80 s')+label(211,27,'½ Kelly');
    } else if(type==='ray'){
      for(let i=0;i<5;i++) drawing+=`<ellipse cx="${105+i*3}" cy="${94-i*9}" rx="44" ry="12" fill="#e8dbba" stroke="currentColor" stroke-width="2"/>`;
      drawing+=line('M256 18q-57 4-83 26l-29 21q-10 9 0 13l35-14q-13 20-2 24l28-25 54-14')+line('M141 34l17 11m-15 1 17-11','#993e2d')+label(208,126,'先松开食指');
    } else if(type==='clock'){
      for(const [x,n] of [[85,12],[217,3]]){
        drawing+=`<circle cx="${x}" cy="73" r="40" fill="none" stroke="currentColor" stroke-width="2"/>`;
        if(flag('CLUE_CLOCK_TELL')) drawing+=line(n===12?`M${x} 73v-34`:`M${x} 73h34`,'#923e2f');
        drawing+=label(x,140,n===12?'Seat 4':'Seat 2');
      }
      if(!g1()) drawing+=line('M15 109L111 35 62 123 188 12 127 129 246 29 190 118 283 47','#443a30');
    } else if(type==='redline'){
      drawing=line('M23 12v113h270')+line('M30 111l25-10 14 4 12-14 13 6 27-22 13 9 14-25 17 7 21-21 17 2 10-16 11 6 22-15 39-7','#953e32')+label(223,149,'142,800 hands');
    } else {
      drawing=line('M32 80L149 38 271 81 156 117Z')+label(149,26,'Justin')+label(45,102,'台北 · 15%')+label(265,103,since('4-4')?'澳门 · 25%':'签字栏')+label(155,143,'两边各留一份');
    }
    return `<svg class="pz-ink" viewBox="0 0 310 155" role="img" aria-label="钢笔手绘图">${drawing}</svg>`;
  }
  const auth=()=>flag('C9_2_AUTH') || career().axes?.dannyAuthority;
  function availablePages() {
    const c=storyClock();
    if(stage()==='1-2' && (c.date<'2026-03-21' || (c.date==='2026-03-21' && c.time<'19:40'))) return [];
    return NOTEBOOK_PAGES.filter(p=>since(p.stage));
  }
  function renderBlackNotebookMarkup(pageIndex=0) {
    const pages=availablePages();
    if(!pages.length) return empty('notebook','黑色硬壳方格本','文具店的橱窗里摆着一本黑色方格本。');
    const index=Math.trunc(clamp(pageIndex,0,pages.length-1)),p=pages[index];
    const marginal=[];
    if(index===0 && flag('mys1_saw_dial_760')) marginal.push('翼牛左翼：760-555-0198');
    if(index===1 && (flag('whistleblowMark8841') || flag('mys4_decoded_sec_foia'))) marginal.push('绝不打抽水 80% 的期权外行桌。');
    if(index===2 && flag('BUFF_204_FIBER')) marginal.push(flag('vegasFishSchedule')?'Hal · 鱼群时刻表，凌晨两点散桌。':'Hal · 把对面分成蠢货和强盗，借钱前先分清楚。');
    if(index===3 && flag('CLUE_CLOCK_TELL')) marginal.push(`12 点 · A${spade} DEAD / 3 点 · J${spade} DEAD`);
    if(index===5) {
      if(since('4-4')) marginal.push('澳门八号风球，口头换股 25%。');
      if(Object.hasOwn(AUTH_NOTICES,auth())) marginal.push(`财务防线 · ${{full_power:'全权代理',limited_audit:'仅限对账',salary_only:'只领工资'}[auth()]}`);
    }
    for(const r of CAMERA_SCAN_TARGETS.filter(r=>r.stage===p.stage)) {
      if(flag(r.spots[0].flag) && r.art!=='wall') marginal.push(r.spots[0].text);
    }
    if(index===2 && since('2-3')) marginal.push('WSOP · Table 42');
    const chip=index===7 && (flag('ITEM_MOJAVE_GHOST_CHIP') || flag('itemGhostChip'));
    const imageSrc=p.image || (index===2 && since('2-3')?'assets/photos/wsop_seat_card_table42.jpg':'');
    return shell('notebook','黑色硬壳方格本',`<div class="pz-book"><article class="pz-page pz-leaf" data-page="${index}">
      <small>Justin · 手记 ${index+1} / ${pages.length}</small><h2>${esc(p.title)}</h2><div class="pz-ink-title">${esc(p.heading)}</div>
      ${notebookDiagram(p.type)}${index===0?'<p class="pz-red"><s>诈唬</s>　6 / 8 三条街。</p>':''}
      ${index===1?'<table class="pz-kelly"><caption>等赔率 · 凯利仓位线</caption><thead><tr><th>胜率</th><th>全凯利</th><th>半凯利</th></tr></thead><tbody><tr><td>50%</td><td>0%</td><td>停手</td></tr><tr><td>52%</td><td>4%</td><td>2%</td></tr><tr><td>55%</td><td>10%</td><td>5%</td></tr></tbody></table>':''}
      <p>${esc(p.note)}</p>${marginal.map(t=>`<p class="pz-red">${esc(t)}</p>`).join('')}
      ${imageSrc?`<img class="pz-paste" alt="${esc(p.title)}的照片" src="${esc(asset(imageSrc))}">`:''}
      <footer>P.${p.n}</footer>${chip?button('chip','<span>1998</span><small>NEVER FOLD<br>TO THIEVES</small>','class="pz-chip" aria-label="敲响 1998 幽灵银芯泥码"'):''}</article></div>
      <nav class="pz-toolbar">${button('prev','‹ 上一页',index?'':'disabled')}${button('next','下一页 ›',index===pages.length-1?'disabled':'')}</nav>`);
  }
  function mountBlackNotebook(root) {
    const binding=bind(root,'notebook',action=>{
      if(action==='chip') {play('ghost_chip_clink');return;}
      if(action==='prev' || action==='next'){
        play('notebook_page');
        const index=Number(binding.view.querySelector('[data-page]').dataset.page);
        replacePanel(binding.view,renderBlackNotebookMarkup(index+(action==='next'?1:-1)),mountBlackNotebook);
      }
    });
  }
  function ledgerCase(id) {
    const value=String(id || '').replaceAll('…','...').toLowerCase();
    return Object.entries(LEDGER_CASES).find(([key,c])=>(key.toLowerCase()===value || c.stage===value || c.rows.some(row=>row[0].toLowerCase()===value)) && since(c.stage))?.[1];
  }
  function renderLedgerExplorerMarkup(id) {
    const c=ledgerCase(id);
    if(!c) return shell('ledger','交易详情',say('此哈希尚无本地交易记录。'),'主屏幕','dmd-coinbase');
    const field=(k,v)=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;
    const ledger=c.rows.map(([hash,block,time,from,to,value,method,memo],i)=>{
      const date=new Date(`${c.date}T${time}${c.offset}`),age=Math.floor((new Date(`${c.date}T${c.asOf}${c.offset}`)-date)/1000);
      const relative=age>=3600?`${Math.floor(age/3600)}h ${Math.floor(age%3600/60)}m ago`:`${Math.floor(age/60)}m ${age%60}s ago`;
      return `<article class="pz-tx"><header><strong>${esc(value)} USDT</strong><span class="pz-confirmed">Confirmed</span></header><dl>
      ${field('Transaction Hash',hash)}${field('Result / Status','Success · Confirmed')}${field('Block',`#${block}`)}
      ${field('Timestamp (UTC)',date.toISOString().replace('T',' ').slice(0,19))}${field('Local time',`${time} ${c.zone} · ${relative}`)}
      ${field('From',from)}${field('To',to)}${field('Token Transfer',`${c.stage==='3-1'?'TRC-20':'ERC-20'} · ${value} USDT`)}
      ${field('Method / Memo',`${method} · ${memo}`)}</dl>${c.stage==='3-1' && i===1?button('diff','Δt = 5m 35s · 核对分流','class="pz-risk"'):''}</article>`;
    }).join('');
    const notice=auth();
    const compare=c.stage==='5-1'?`<article class="pz-tx"><small>2027-06-05 23:18 KST</small><h3>清算函件</h3>
      <p>+63 917-555-0184 · Manila</p><p>${esc(AUTH_NOTICES[notice] || '这份存档没有代理授权记录，函件权属待核。')}</p>
      ${button('compare','与 4-1 备忘录比对')}</article>`:'';
    const proof=flag('FORENSIC_2B_HASH_CAUGHT') && c.stage==='3-1'?`<aside class="pz-proof">取证截屏 · 02:14:09 → 02:19:44 · 800 USDT 转入滚球盘。${button('forward','发送到 Danny 会话')}</aside>`:'';
    return shell('ledger','交易详情',`<div class="pz-ledger-content"><small>Block Explorer · On-Chain</small><h2>${esc(c.title)}</h2>${ledger}${compare}${proof}
      ${c.image?`<img class="pz-receipt" alt="300,000 USDT 多签锁仓回执" src="${esc(asset(c.image))}">`:''}${say('')}</div>`,'主屏幕','dmd-coinbase');
  }
  function mountLedgerExplorer(root,id) {
    const binding=bind(root,'ledger',action=>{
      const c=ledgerCase(id);if(!c) return;
      if(action==='diff' && c.stage==='3-1'){
        const card=binding.view.ownerDocument.createElement('canvas');card.width=780;card.height=478;
        const ctx=card.getContext('2d');
        ctx.fillStyle='#121a26';ctx.fillRect(0,0,780,478);
        ctx.fillStyle='#e59a3c';ctx.fillRect(0,0,8,478);ctx.font='26px -apple-system, sans-serif';
        ctx.fillText('USDT  /  Transaction Details',32,52);
        const entries=['2026-07-19  /  PDT',...c.rows.slice(0,2).map(r=>r[2]+'    '+r[5]+' USDT'),
          'From   '+c.rows[1][3],'To     '+c.rows[1][4],'Memo   '+c.rows[1][7],'Hash   '+c.rows[1][0],'Δt     5m 35s'];
        ctx.font='24px monospace';entries.forEach((text,i)=>{
          ctx.fillStyle=i===2 || i===7?'#f4b671':'#d7e1e3';ctx.fillText(text,32,106+i*44,720);
        });
        journal().ledgerEvidence={type:'photo',src:card.toDataURL('image/png'),alt:'02:14:09 → 02:19:44 PDT · 800 USDT · SoCal_SportsBook_LiveRoll',caseId:id};
        play('ledger_alert');recordFlag('FORENSIC_2B_HASH_CAUGHT');save();
        replacePanel(binding.view,renderLedgerExplorerMarkup(id),next=>mountLedgerExplorer(next,id));
      }
      if(action==='forward' && flag('FORENSIC_2B_HASH_CAUGHT')) {
        if(!journal().ledgerEvidence?.src) {
          binding.view.querySelector('[data-pz="diff"]')?.click();
        }
        const attachment=journal().ledgerEvidence;
        if(attachment?.src) deps.openThread?.('Danny',{attachment});
      }
      if(action==='compare' && c.stage==='5-1'){
        play('pen_sketch');binding.view.querySelector('.pz-status').textContent='4-1 · Vespera Ridge LP → Archipelago VIP Clearing ↔ +63 917-555-0184 · Manila。核销前缀吻合。';
        recordFlag('FORENSIC_2D_ARCHIPELAGO_LINK','FORENSIC_2D');
      }
    });
  }
  function verifyWifiCipher(ssid,input) {
    const ok=wifiMatches(ssid,input);
    if(ok && (!deps.getCareer || since('2-1'))) {
      if(!flag('BUFF_204_FIBER')) play('wifi_handshake');
      recordFlag('BUFF_204_FIBER','ROOM206');
    } else if(!ok) play('ios_error_buzz');
    return {ok};
  }
  function inspectAcrosticPost(id,answer) {
    if(id!==ACROSTIC.postId || (deps.getCareer && !since('1-2'))) return {ok:false};
    if(answer!==undefined && String(answer).trim().toUpperCase()!==ACROSTIC.solution) return {ok:false};
    recordFlag('mys4_decoded_sec_foia');
    return {ok:true,minutes:[...ACROSTIC.minutes],letters:[...ACROSTIC.letters],sequence:'S-E-C-F-O-I-A',solution:ACROSTIC.solution};
  }
  return {renderCameraMarkup,mountCamera,renderPhotoExifMarkup,mountPhotoExif,renderPhoneKeypadMarkup,mountPhoneKeypad,dialNumber,
    renderLockedNoteMarkup,mountLockedNote,renderClockTellBoardMarkup,mountClockTellBoard,renderBlackNotebookMarkup,mountBlackNotebook,
    renderLedgerExplorerMarkup,mountLedgerExplorer,verifyWifiCipher,inspectAcrosticPost};
}

globalThis.riverLabPuzzleTools={ensurePhonePuzzleStyles,createPhonePuzzleTools};
