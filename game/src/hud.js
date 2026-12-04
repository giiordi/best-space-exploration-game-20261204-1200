import { COLORS as C, MAP_WIDTH, MAP_HEIGHT } from './config.js';
export function text(ctx,value,x,y,size=12,color=C.text,font='monospace') {ctx.fillStyle=color;ctx.font=`${size}px ${font}`;ctx.fillText(value,x,y);}
export function line(ctx,x1,y1,x2,y2,color=C.line) {ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
export function panel(ctx,x,y,w,h){ctx.fillStyle='rgba(9,19,30,.96)';ctx.fillRect(x,y,w,h);ctx.strokeStyle=C.line;ctx.strokeRect(x+.5,y+.5,w-1,h-1);}
export function drawStarChart(ctx,w,x,y,width,height,large=false) {
  panel(ctx,x,y,width,height);const pad=large?55:22;
  const project=(a,b)=>({x:x+pad+a/MAP_WIDTH*(width-pad*2),y:y+pad+b/MAP_HEIGHT*(height-pad*2)});
  ctx.save();ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();
  for(let i=1;i<4;i++){line(ctx,x+i*width/4,y,x+i*width/4,y+height,'#152633');line(ctx,x,y+i*height/4,x+width,y+i*height/4,'#152633');}
  for(let i=0;i<w.systems.length;i++) {
    const s=w.systems[i],p=project(s.x,s.y);
    if(i<11){const next=w.systems[i+1],q=project(next.x,next.y);ctx.setLineDash([3,5]);line(ctx,p.x,p.y,q.x,q.y,'#34414a');ctx.setLineDash([]);}
    ctx.fillStyle=s.charted?C.teal:C.gold;ctx.beginPath();ctx.arc(p.x,p.y,large?5:3,0,Math.PI*2);ctx.fill();
    if(s.charted){ctx.strokeStyle='#528e80';ctx.beginPath();ctx.arc(p.x,p.y,large?11:7,0,7);ctx.stroke();}
    if(large){text(ctx,s.name,p.x+15,p.y+4,11,s.charted?C.text:C.dim);text(ctx,s.charted?'SURVEYED':'UNEXPLORED',p.x+15,p.y+19,8,s.charted?C.teal:C.dim);}
  }
  if(w.veilVisible){const v=w.bodies.find(b=>b.id==='veil'),p=project(v.x,v.y);ctx.strokeStyle='#c8adff';ctx.strokeRect(p.x-8,p.y-8,16,16);if(large)text(ctx,'VEIL SIGNAL',p.x-70,p.y-20,10,'#c8adff');}
  const sh=project(w.ship.x,w.ship.y);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(sh.x,sh.y-6);ctx.lineTo(sh.x-4,sh.y+5);ctx.lineTo(sh.x+4,sh.y+5);ctx.closePath();ctx.fill();ctx.restore();
}
function wrap(ctx,value,x,y,max,size,color,maxLines=2){ctx.font=`${size}px monospace`;const words=value.split(' ');let row='',n=0;for(const word of words){if(ctx.measureText(row+word).width>max){text(ctx,row,x,y+n*15,size,color);row='';n++;if(n>=maxLines)return;}row+=word+' ';}if(n<maxLines)text(ctx,row,x,y+n*15,size,color);}
export function drawHUD(ctx,w) {
  ctx.fillStyle='rgba(7,13,24,.94)';ctx.fillRect(0,0,1280,84);line(ctx,0,84,1280,84);
  text(ctx,'STELLAR / DRIFT',30,31,20,C.text,'Arial');text(ctx,'VEIL SURVEY INITIATIVE   /   SD–07',31,54,9,C.dim);
  const gauge=(label,val,x,color)=>{text(ctx,label,x,27,9,C.dim);text(ctx,`${Math.ceil(val)}%`,x+100,27,12,color);ctx.fillStyle='#20303b';ctx.fillRect(x,39,133,4);ctx.fillStyle=color;ctx.fillRect(x,39,133*Math.max(0,val)/100,4);};
  gauge('FUEL',w.ship.fuel,315,w.ship.fuel<20?C.danger:C.teal);gauge('HULL',w.ship.hull,480,w.ship.hull<35?C.danger:C.teal);
  text(ctx,'SURVEY DATA',652,27,9,C.dim);text(ctx,String(w.data).padStart(4,'0'),652,53,24,C.gold);
  const minutes=Math.floor(w.time/60),seconds=Math.floor(w.time%60);text(ctx,'WINDOW REMAINING',809,27,9,C.dim);text(ctx,`${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`,809,53,22,w.time<180?C.danger:C.text);
  text(ctx,'CARTOGRAPHER',995,29,9,C.dim);text(ctx,'VESSEL 07  /  '+(w.refueling?'DOCKED':'NOMINAL'),995,52,13,w.refueling?C.teal:C.text);
  ctx.fillStyle=C.panel;ctx.fillRect(968,84,312,636);line(ctx,968,84,968,720);
  text(ctx,'01 / LOCAL STAR CHART',991,112,11,C.teal);drawStarChart(ctx,w,990,129,267,176);text(ctx,'M  EXPAND CHART',1004,292,9,C.dim);
  const charted=w.systems.filter(s=>s.charted).length;
  text(ctx,'EXPEDITION PROGRESS',992,333,9,C.dim);text(ctx,`${String(charted).padStart(2,'0')} / 12`,992,363,25,C.text);text(ctx,'SYSTEMS CHARTED',1110,360,9,C.dim);line(ctx,991,380,1256,380);
  text(ctx,'02 / DISCOVERY LOG',992,407,11,C.teal);text(ctx,`${String(w.log.length).padStart(2,'0')} RECORDS`,1180,407,9,C.dim);
  if(!w.log.length){wrap(ctx,'The chart is empty. A thousand worlds are waiting for a name.',992,447,240,12,C.dim,4);}
  w.log.slice(0,4).forEach((entry,i)=>{const y=435+i*59;text(ctx,`\u25c7 ${String(entry.index).padStart(2,'0')}`,992,y+9,9,C.gold);wrap(ctx,entry.title,1023,y+9,222,11,i===0?C.text:'#9fb2bc',2);text(ctx,`+${entry.data} DATA`,1023,y+42,8,C.teal);if(i<3)line(ctx,1023,y+50,1252,y+50,'#182b36');});
  text(ctx,'FIND THE VEIL. LEAVE A RECORD.',992,705,8,C.dim);
  ctx.fillStyle='rgba(7,13,24,.94)';ctx.fillRect(0,675,968,45);line(ctx,0,675,968,675);
  text(ctx,'W A S D  THRUST',25,702,10,C.dim);text(ctx,'SPACE  BRAKE',195,702,10,C.dim);text(ctx,'E / HOLD CLICK  SCAN',350,702,10,C.teal);text(ctx,'M  CHART',580,702,10,C.dim);text(ctx,'ESC  PAUSE',712,702,10,C.dim);text(ctx,w.muted?'Q  SOUND OFF':'Q  SOUND ON',835,702,9,C.dim);
  const speed=Math.hypot(w.ship.vx,w.ship.vy);text(ctx,`DRIFT ${speed.toFixed(0).padStart(3,'0')} m/s`,28,644,11,C.dim);
  text(ctx,`SECTOR ${Math.floor(w.ship.x/1000)}.${Math.floor(w.ship.y/1000)}  /  SEED ${w.seed}`,28,660,8,C.dim);
  if(w.refueling){text(ctx,'\u25c7 TRANSFERRING FUEL / REPAIRING HULL',340,642,13,C.teal);}
  else if(w.noticeTime>0 && w.mode==='play'){panel(ctx,193,101,584,37);text(ctx,w.notice.length>69?w.notice.slice(0,66)+'…':w.notice,209,124,11,w.flash>.1?C.teal:C.dim);}
  if(w.chart && w.mode==='play') {
    panel(ctx,46,153,874,474);text(ctx,'THE VEIL / EXPEDITION ATLAS',72,185,21,C.text,'Arial');text(ctx,'DOTTED LANES ARE ROUTES, NOT AUTOPILOT. COAST TO CONSERVE FUEL.',72,207,9,C.dim);
    drawStarChart(ctx,w,66,225,831,352,true);text(ctx,'\u25c7 SURVEYED     \u2022 UNEXPLORED     \u25b3 YOUR VESSEL',87,604,10,C.teal);text(ctx,'M / TAB  CLOSE',738,604,10,C.dim);
  }
}
export function drawMenu(ctx,w) {
  if(w.mode==='play')return;
  if(w.mode==='title'){
    const grad=ctx.createLinearGradient(0,0,850,0);grad.addColorStop(0,'rgba(4,10,19,.98)');grad.addColorStop(.7,'rgba(4,10,19,.88)');grad.addColorStop(1,'rgba(4,10,19,0)');ctx.fillStyle=grad;ctx.fillRect(0,85,968,590);
    text(ctx,'A FIELD GUIDE TO THE UNKNOWN',59,180,11,C.teal);text(ctx,'STELLAR',53,264,83,C.text,'Arial');text(ctx,'DRIFT',53,344,83,C.text,'Arial');
    line(ctx,59,372,119,372,C.gold);text(ctx,'CARTOGRAPHER OF THE VEIL',137,377,15,C.gold);
    text(ctx,'Twelve suns. One hidden signal.',59,424,19,C.text,'Arial');text(ctx,'Bring back a map of what lies beyond.',59,453,19,C.dim,'Arial');
    text(ctx,'01   THRUST. DRIFT. MAKE EVERY DROP COUNT.',59,500,11,C.dim);text(ctx,'02   HOLD E NEAR WORLDS TO REVEAL THEIR STORIES.',59,524,11,C.dim);text(ctx,'03   CHART ALL 12 SYSTEMS. FIND THE VEIL.',59,548,11,C.dim);
    ctx.fillStyle=C.teal;ctx.fillRect(59,580,275,50);text(ctx,'BEGIN EXPEDITION   \u2192',80,611,15,C.ink);text(ctx,'ENTER / CLICK',358,611,10,C.dim);
  }else{
    ctx.fillStyle='rgba(3,8,16,.76)';ctx.fillRect(0,85,968,590);panel(ctx,169,215,630,303);
    text(ctx,w.mode==='paused'?'EXPEDITION ON HOLD':w.mode==='complete'?'THE VEIL REMEMBERS':'TRANSMISSION ENDED',201,268,29,C.text,'Arial');
    wrap(ctx,w.mode==='paused'?'Your vessel is holding position. Resume when you are ready.':w.mode==='complete'?'Twelve suns charted. The hidden fold is found. Your discoveries are now part of the map.':w.notice,202,314,553,15,C.dim,3);
    text(ctx,`${w.systems.filter(s=>s.charted).length} SYSTEMS   /   ${w.data} DATA   /   ${w.log.length} DISCOVERIES`,202,405,13,C.gold);text(ctx,w.mode==='paused'?'ENTER / ESC   RESUME':'ENTER / CLICK   NEW EXPEDITION',202,469,14,C.teal);
  }
}
