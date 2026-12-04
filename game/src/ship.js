import { MAP_WIDTH, MAP_HEIGHT } from './config.js';
export function updateShip(w,input,dt) {
  const s=w.ship;
  let ax=Number(input.down('KeyD','ArrowRight'))-Number(input.down('KeyA','ArrowLeft'));
  let ay=Number(input.down('KeyS','ArrowDown'))-Number(input.down('KeyW','ArrowUp'));
  const magnitude=Math.hypot(ax,ay);s.thrust=magnitude>0 && s.fuel>0 ? 1:0;
  if(s.thrust) {ax/=magnitude;ay/=magnitude;s.vx+=ax*190*dt;s.vy+=ay*190*dt;s.fuel=Math.max(0,s.fuel-dt*2.5);}
  if(input.down('Space') && s.fuel>0) {const brake=Math.exp(-dt*3);s.vx*=brake;s.vy*=brake;s.fuel=Math.max(0,s.fuel-dt*.75);}
  const speed=Math.hypot(s.vx,s.vy);if(speed>430){s.vx*=430/speed;s.vy*=430/speed;}
  s.vx*=Math.exp(-dt*.045);s.vy*=Math.exp(-dt*.045);
  s.x=Math.max(50,Math.min(MAP_WIDTH-50,s.x+s.vx*dt));s.y=Math.max(50,Math.min(MAP_HEIGHT-50,s.y+s.vy*dt));
  const desired=Math.atan2(input.mouse.y-380,input.mouse.x-484),delta=Math.atan2(Math.sin(desired-s.angle),Math.cos(desired-s.angle));s.angle+=delta*Math.min(1,dt*10);
  s.trail.push({x:s.x,y:s.y});if(s.trail.length>65)s.trail.shift();
}
