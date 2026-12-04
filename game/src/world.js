import { SEED, SYSTEM_NAMES, PALETTES, DISCOVERIES, MISSION_SECONDS } from './config.js';
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => { a += 0x6D2B79F5; let t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function createWorld(seed = SEED) {
  const random = seededRandom(seed), systems = [], bodies = [], fields = [];
  for (let i=0;i<12;i++) {
    const x = 850 + i%4*1850 + (random()-.5)*140;
    const y = 850 + Math.floor(i/4)*1750 + (random()-.5)*140;
    const system = { id:i, name:SYSTEM_NAMES[i], x,y, charted:false, starRadius:70+random()*30, phase:random()*40 };
    systems.push(system);
    for (let j=0;j<2;j++) {
      const angle = j*2.7 + .6 + random()*.45, orbit=410+j*360;
      const body = { id:`p${i}-${j}`, system:i, kind:'planet', name:j===0 ? ['Nacre','Ember','Iris','Halcyon','Ochre','Lyra','Rime','Vesper','Prism','Ash','Pelagic','Penumbra'][i] : `${SYSTEM_NAMES[i].split(' ')[0]} II`, x:x+Math.cos(angle)*orbit, y:y+Math.sin(angle)*orbit, radius:j===0?105+random()*30:48+random()*32, palette:PALETTES[(i+j)%6], friendly:j===0 && i%3===0, scanned:false, progress:0, detail:DISCOVERIES[i], pattern:Math.floor(random()*10000), orbit };
      bodies.push(body);
      bodies.push({ id:`m${i}-${j}`, system:i, kind:'moon', name:`${body.name} · moon`, x:body.x+body.radius+100, y:body.y-95, radius:17+random()*10, palette:['#c1c6be','#6c7d82','#343e52'], scanned:false, progress:0, detail:['An untouched satellite','Impact glass records the age of this system.'], pattern:i*173+j });
    }
    bodies.push({ id:`s${i}`, system:i, kind:'station', name:`${i===0?'Wayfarer':'Relay'} ${String(i+1).padStart(2,'0')}`, x:x-300,y:y+310,radius:26,friendly:true,scanned:true,progress:1 });
    const fx=x+210, fy=y-380;
    fields.push({system:i,x:fx,y:fy,radius:220, rocks:Array.from({length:34},()=>({x:fx+(random()-.5)*430,y:fy+(random()-.5)*280,r:6+random()*18,angle:random()*6.28}))});
  }
  const first=bodies[0];
  return {seed,systems,bodies,fields,ship:{x:first.x-230,y:first.y+90,vx:0,vy:0,angle:-.25,fuel:100,hull:100,thrust:0,trail:[]}, time:MISSION_SECONDS,elapsed:0,data:0,log:[],flash:0,notice:'Welcome, Cartographer. Survey Nacre to begin.',noticeTime:8,target:null,scanActive:false,veilVisible:false,veilFound:false,mode:'title',chart:false,muted:false,refueling:false,damageCooldown:0,route:1};
}
export function addLog(w, title, detail, data=0) {
  w.log.unshift({title,detail,data,time:Math.floor(w.elapsed),index:w.log.length+1});
  w.log=w.log.slice(0,40); w.data+=data; w.notice=title; w.noticeTime=6; w.flash=1;
}
export function revealVeil(w) {
  if(w.veilVisible || w.systems.filter(s=>s.charted).length<6) return;
  w.veilVisible=true;
  w.bodies.push({id:'veil',kind:'anomaly',system:11,name:'The Veil Anomaly',x:w.systems[11].x+450,y:w.systems[11].y-500,radius:75,scanned:false,progress:0,detail:['The universe remembers us','A fold in spacetime contains the echo of every world you charted.']});
  addLog(w,'A signal beyond the chart','Six surveys triangulate a fold near Veil’s Edge.',80);
}
export function completeDiscovery(w, body) {
  if(body.scanned) return;
  body.scanned=true;body.progress=1;
  const sys=w.systems[body.system], first=!sys.charted;
  sys.charted=true;
  if(body.kind==='anomaly') w.veilFound=true;
  addLog(w,body.detail[0],`${body.name} / ${body.detail[1]}`,body.kind==='anomaly'?500:body.kind==='moon'?45:120);
  if(first) { w.notice=`${sys.name} charted · ${w.systems.filter(s=>s.charted).length} / 12 systems`; }
  revealVeil(w);
  if(w.veilFound && w.systems.every(s=>s.charted)) w.mode='complete';
}
export function updateSurvey(w,input,dt) {
  const sh=w.ship;
  let nearest=null, distance=Infinity;
  for(const b of w.bodies) {const d=Math.hypot(sh.x-b.x,sh.y-b.y)-b.radius;if(d<distance && b.kind!=='station'){distance=d;nearest=b;}}
  w.target=distance<220?nearest:null;
  w.scanActive=!!(w.target && !w.target.scanned && distance<165 && (input.down('KeyE')||input.mouseDown) && Math.hypot(sh.vx,sh.vy)<160);
  if(w.scanActive) {w.target.progress=Math.min(1,w.target.progress+dt/(w.target.kind==='anomaly'?5:3));if(w.target.progress>=1)completeDiscovery(w,w.target);}
  w.refueling=false;
  for(const b of w.bodies) if(b.friendly && Math.hypot(sh.x-b.x,sh.y-b.y)<b.radius+115 && Math.hypot(sh.vx,sh.vy)<110) {
    w.refueling=true;sh.fuel=Math.min(100,sh.fuel+dt*14);sh.hull=Math.min(100,sh.hull+dt*4);
  }
  w.damageCooldown=Math.max(0,w.damageCooldown-dt);
  for(const f of w.fields) if(!w.refueling && Math.hypot(sh.x-f.x,sh.y-f.y)<f.radius && w.damageCooldown===0) {sh.hull-=7;w.damageCooldown=1.4;w.notice='Micrometeor impact · leave the debris field';w.noticeTime=3;}
  for(const s of w.systems) {const d=Math.hypot(sh.x-s.x,sh.y-s.y);if(!w.refueling && d<215 && w.damageCooldown===0){sh.hull-=9;w.damageCooldown=1;w.notice='Stellar heat · increase separation';w.noticeTime=3;} if(!w.refueling && (w.elapsed+s.phase)%42<4 && d<450 && w.damageCooldown===0){sh.hull-=12;w.damageCooldown=1.5;w.notice='Solar flare · seek the outer orbit';w.noticeTime=4;}}
  w.time=Math.max(0,w.time-dt);w.elapsed+=dt;w.flash=Math.max(0,w.flash-dt*.42);w.noticeTime=Math.max(0,w.noticeTime-dt);
  if(sh.hull<=0 || w.time<=0 || sh.fuel<=0 && Math.hypot(sh.vx,sh.vy)<8 && !w.refueling){w.mode='lost';w.notice=sh.hull<=0?'Hull integrity lost':w.time<=0?'Survey window closed':'Fuel exhausted · stranded in the Veil';}
}
