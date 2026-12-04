import { addLog, revealVeil } from './world.js';
export function stageShot(w,shot) {
  if(![1,2,3,4].includes(shot)) return false;
  w.mode=shot===1?'title':'play';w.elapsed=386;w.time=1114;w.ship.fuel=72;w.ship.hull=94;
  const p=w.bodies[0];w.ship.x=p.x-265;w.ship.y=p.y+105;w.ship.angle=-.38;w.ship.thrust=1;w.ship.vx=68;w.ship.vy=-24;
  for(let i=0;i<5;i++){const b=w.bodies[i*5];b.scanned=true;w.systems[i].charted=true;addLog(w,b.detail[0],`${b.name} / ${b.detail[1]}`,120);}
  w.target=p;p.scanned=shot!==3;p.progress=shot===3?.79:1;
  if(shot===3){
    w.ship.x=p.x-205;w.ship.y=p.y+80;w.scanActive=true;
    addLog(w,p.detail[0],`${p.name} / ${p.detail[1]}`,120);
    w.flash=.7;w.notice='DISCOVERY · Luminous tidal forests';w.noticeTime=10;
  }
  if(shot===4){for(let i=5;i<10;i++){const b=w.bodies[i*5];w.systems[i].charted=true;addLog(w,b.detail[0],`${b.name} / ${b.detail[1]}`,120);}revealVeil(w);w.chart=true;w.data=1435;w.notice='Veil signal triangulated · plan your final passage';}
  if(shot===2){w.notice='Nacre · a living world at the edge of the known';w.noticeTime=10;}
  for(let i=0;i<60;i++)w.ship.trail.push({x:w.ship.x-i*3,y:w.ship.y+i*1.1});
  w.flash=shot===3?.7:0;return true;
}
