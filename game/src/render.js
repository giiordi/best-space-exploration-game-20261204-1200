import { COLORS as C, VIEW } from './config.js';
import { seededRandom } from './world.js';
import { drawHUD, drawMenu, text, line } from './hud.js';
function circle(ctx,x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
export function createRenderer(canvas) {
  const ctx=canvas.getContext('2d'),random=seededRandom(3217);
  const stars=Array.from({length:630},()=>({x:random()*1600,y:random()*1000,r:random()*1.25+.25,z:random()*.45+.05,a:random()*.65+.2}));
  function drawPlanet(b,x,y,t) {
    if(b.kind==='station') {
      ctx.save();ctx.translate(x,y);ctx.rotate(.2);ctx.strokeStyle=C.teal;ctx.lineWidth=2;ctx.strokeRect(-19,-19,38,38);ctx.strokeRect(-33,-7,66,14);circle(ctx,0,0,8,'#bdf6dd');ctx.restore();text(ctx,b.name,x-45,y+51,10,C.teal);text(ctx,'FUEL + REPAIR',x-45,y+66,8,C.dim);return;
    }
    if(b.kind==='anomaly') {
      ctx.save();ctx.translate(x,y);for(let i=0;i<8;i++){ctx.strokeStyle=`rgba(184,153,255,${.6-i*.065})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,40+i*8,70+i*5,t*.2+i*.2,0,7);ctx.stroke();}circle(ctx,0,0,25,'#060915');ctx.restore();text(ctx,b.name,x-72,y+119,13,'#c8adff');return;
    }
    const r=b.radius,p=b.palette;
    const halo=ctx.createRadialGradient(x,y,r*.8,x,y,r*1.22);halo.addColorStop(0,p[0]+'33');halo.addColorStop(1,p[0]+'00');circle(ctx,x,y,r*1.22,halo);
    ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();
    const base=ctx.createLinearGradient(x-r,y-r,x+r,y+r);base.addColorStop(0,p[0]);base.addColorStop(.45,p[1]);base.addColorStop(1,p[2]);ctx.fillStyle=base;ctx.fillRect(x-r,y-r,r*2,r*2);
    const rng=seededRandom(b.pattern);
    for(let i=0;i<22;i++) {
      ctx.fillStyle=i%3===0?p[0]+'44':p[2]+'55';ctx.beginPath();const px=x+(rng()-.5)*r*2,py=y+(rng()-.5)*r*2;ctx.ellipse(px,py,r*(.08+rng()*.4),r*(.02+rng()*.1),-.25,0,7);ctx.fill();
    }
    for(let i=0;i<8;i++){ctx.strokeStyle=p[0]+'22';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y-r+i*r/4,r*1.1,r*.14,-.2,0,7);ctx.stroke();}
    const shadow=ctx.createRadialGradient(x-r*.5,y-r*.4,r*.15,x+r*.25,y+r*.25,r*1.35);shadow.addColorStop(0,'#00000000');shadow.addColorStop(.45,'#02091622');shadow.addColorStop(1,'#020715f5');circle(ctx,x,y,r,shadow);
    ctx.restore();ctx.strokeStyle=p[0]+'88';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,r,-2.8,-.4);ctx.stroke();
    if(b.kind==='planet' && b.pattern%3===0){ctx.strokeStyle=p[0]+'66';ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(x,y,r*1.5,r*.31,-.27,0,7);ctx.stroke();}
    line(ctx,x+r*.75,y+r*.75,x+r+27,y+r+22,'#446275');text(ctx,b.name.toUpperCase(),x+r+34,y+r+25,b.kind==='moon'?9:13,b.friendly?C.teal:C.text);text(ctx,b.scanned?'SURVEY COMPLETE':b.friendly?'HABITABLE / REFUEL':'UNSURVEYED',x+r+34,y+r+42,8,b.scanned?C.teal:C.dim);
  }
  function drawShip(w,t) {
    const s=w.ship;ctx.save();ctx.translate(484,380);ctx.rotate(s.angle);
    if(s.thrust){const length=29+Math.sin(t*35)*8;ctx.fillStyle='#66ddcc55';ctx.beginPath();ctx.moveTo(-11,-9);ctx.lineTo(-length-15,0);ctx.lineTo(-11,9);ctx.fill();ctx.fillStyle=C.teal;ctx.beginPath();ctx.moveTo(-14,-4);ctx.lineTo(-length,0);ctx.lineTo(-14,4);ctx.fill();circle(ctx,-15,0,4,'#fff6d8');}
    ctx.shadowColor='#69d9ce';ctx.shadowBlur=14;ctx.fillStyle='#cddfdc';ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(-17,-14);ctx.lineTo(-10,-3);ctx.lineTo(-14,0);ctx.lineTo(-10,3);ctx.lineTo(-17,14);ctx.closePath();ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle='#263c4b';ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-7,-5);ctx.lineTo(-3,0);ctx.lineTo(-7,5);ctx.closePath();ctx.fill();line(ctx,3,0,-13,0,C.teal);ctx.restore();
    ctx.strokeStyle='#89b9b044';ctx.beginPath();ctx.arc(484,380,34,-.6,.6);ctx.stroke();
  }
  return {draw(w,t,input){
    ctx.fillStyle=C.ink;ctx.fillRect(0,0,1280,720);ctx.save();ctx.beginPath();ctx.rect(0,84,VIEW,591);ctx.clip();
    const cx=w.ship.x-484,cy=w.ship.y-380;
    const nebula=ctx.createRadialGradient(700,300,10,650,350,700);nebula.addColorStop(0,'#15333b');nebula.addColorStop(.5,'#101d2e');nebula.addColorStop(1,'#070d18');ctx.fillStyle=nebula;ctx.fillRect(0,84,968,591);
    for(const s of stars){const x=((s.x-w.ship.x*s.z)%1600+1600)%1600,y=((s.y-w.ship.y*s.z)%1000+1000)%1000;circle(ctx,x,y,s.r,`rgba(194,220,231,${s.a})`);if(s.r>1.3){line(ctx,x-3,y,x+3,y,'#72939955');line(ctx,x,y-3,x,y+3,'#72939955');}}
    ctx.strokeStyle='#25404a33';ctx.lineWidth=1;for(let x=(-cx%200);x<968;x+=200)line(ctx,x,84,x,675,'#25404a22');for(let y=(-cy%200);y<675;y+=200)line(ctx,0,y,968,y,'#25404a22');
    for(const sys of w.systems){const x=sys.x-cx,y=sys.y-cy;
      ctx.strokeStyle='#759eab16';ctx.setLineDash([3,9]);for(const r of [410,770]){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();}ctx.setLineDash([]);
      if(x<-500||x>1468||y<-500||y>1175)continue;
      const flare=(w.elapsed+sys.phase)%42<4,r=sys.starRadius;
      const g=ctx.createRadialGradient(x,y,r*.2,x,y,r*3.6);g.addColorStop(0,'#fff4c9');g.addColorStop(.2,'#f8bc6d');g.addColorStop(.32,'#d0783544');g.addColorStop(1,'#a85b2200');circle(ctx,x,y,r*3.6,g);circle(ctx,x,y,r,'#f5cb91');
      if(flare){ctx.strokeStyle='#ffab6455';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,300+Math.sin(t)*20,0,7);ctx.stroke();text(ctx,'SOLAR FLARE',x-45,y-r-35,11,C.danger);}
      text(ctx,sys.name.toUpperCase(),x-r,y+r+30,10,C.gold);
    }
    for(const f of w.fields){if(Math.abs(f.x-cx-484)>900||Math.abs(f.y-cy-380)>700)continue;for(const r of f.rocks){ctx.save();ctx.translate(r.x-cx,r.y-cy);ctx.rotate(r.angle);ctx.fillStyle='#344453';ctx.strokeStyle='#67717a';ctx.beginPath();for(let i=0;i<6;i++){const a=i/6*6.28,rad=r.r*(i%2?.8:1);ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}text(ctx,'DEBRIS BELT / CAUTION',f.x-cx-80,f.y-cy-158,8,C.gold);}
    for(const b of w.bodies){const x=b.x-cx,y=b.y-cy;if(x>-300&&x<1268&&y>-250&&y<950)drawPlanet(b,x,y,t);}
    ctx.strokeStyle='#7ce8c344';ctx.lineWidth=2;ctx.beginPath();w.ship.trail.forEach((p,i)=>{if(i===0)ctx.moveTo(p.x-cx,p.y-cy);else ctx.lineTo(p.x-cx,p.y-cy);});ctx.stroke();
    if(w.target && w.mode==='play' && !w.chart){const b=w.target,x=b.x-cx,y=b.y-cy,r=b.radius+24;
      ctx.setLineDash([6,8]);ctx.strokeStyle='#9ae6cc66';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();ctx.setLineDash([]);
      if(!b.scanned){ctx.strokeStyle=C.teal;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+b.progress*Math.PI*2);ctx.stroke();ctx.lineWidth=1;
        if(w.scanActive){const scan=r+12+(t*35%28);ctx.strokeStyle='#85eccc44';ctx.beginPath();ctx.arc(x,y,scan,0,7);ctx.stroke();ctx.setLineDash([3,5]);line(ctx,484,380,x,y,'#93efd577');ctx.setLineDash([]);}
        text(ctx,w.scanActive?`RESONANCE SCAN / ${Math.floor(b.progress*100)}%`:'HOLD E TO SCAN / BRAKE TO STABILIZE',Math.max(28,x-r),Math.min(608,y+r+68),11,C.teal);
      }
    }
    drawShip(w,t);
    if(w.mode==='play'&&!w.chart){const route=w.systems.find(s=>!s.charted);if(route){const a=Math.atan2(route.y-w.ship.y,route.x-w.ship.x),x=484+Math.cos(a)*290,y=380+Math.sin(a)*205;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.strokeStyle=C.gold;ctx.beginPath();ctx.moveTo(-6,-5);ctx.lineTo(3,0);ctx.lineTo(-6,5);ctx.stroke();ctx.restore();text(ctx,route.name.toUpperCase(),x-40,y+23,9,C.gold);text(ctx,`${Math.round(Math.hypot(route.x-w.ship.x,route.y-w.ship.y))} m`,x-20,y+38,8,C.dim);}}
    if(w.flash>.05){ctx.strokeStyle=`rgba(121,227,194,${w.flash*.5})`;ctx.lineWidth=8;ctx.strokeRect(4,88,960,582);ctx.lineWidth=1;}
    if(w.damageCooldown>1){ctx.fillStyle='#ff4b3b13';ctx.fillRect(0,84,968,591);}
    ctx.restore();drawHUD(ctx,w);drawMenu(ctx,w);
    if(input && w.mode==='play' && !w.chart){const {x,y}=input.mouse;if(x<968&&y>84&&y<675){ctx.strokeStyle='#accac455';ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.stroke();line(ctx,x-14,y,x-5,y,'#accac477');line(ctx,x+5,y,x+14,y,'#accac477');}}
  }};
}
