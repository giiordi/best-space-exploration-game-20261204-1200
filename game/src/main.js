import { createWorld, updateSurvey } from './world.js';
import { updateShip } from './ship.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
const canvas=document.getElementById('game'),input=createInput(canvas),audio=createAudio(),renderer=createRenderer(canvas);
const params=new URLSearchParams(location.search),seed=Number(params.get('seed'))||731904;
let world=createWorld(seed),previous=0;
const shot=Number(params.get('shot')),demo=stageShot(world,shot);
function frame(stamp) {
  const dt=Math.min(.04,(stamp-previous)/1000||0);previous=stamp;
  if(!demo){
    if(input.take('KeyQ')){world.muted=!world.muted;audio.setMuted(world.muted);}
    if(input.take('Escape')||input.take('KeyP')||input.take('Blur')){if(world.mode==='play')world.mode='paused';else if(world.mode==='paused')world.mode='play';}
    if(input.take('KeyM')||input.take('Tab'))world.chart=!world.chart;
    if(input.take('Enter')||input.clicked && world.mode!=='play'){
      audio.unlock();if(world.mode==='title')world.mode='play';else if(world.mode==='paused')world.mode='play';else if(['lost','complete'].includes(world.mode)) {world=createWorld(seed);world.mode='play';}
    }
    if(world.mode==='play'){
      const count=world.log.length,hull=world.ship.hull;
      updateShip(world,input,dt);updateSurvey(world,input,dt);
      if(world.log.length>count){audio.play('discovery');document.getElementById('status').textContent=world.log[0].title;}
      if(world.ship.hull<hull)audio.play('hit');
    }
  }
  renderer.draw(world,demo?386:stamp/1000,input);input.end();
  if(demo)window.__shotReady=true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
