import { WIDTH, HEIGHT } from './config.js';
export function createInput(canvas) {
  const keys=new Set(),pressed=new Set();
  const input={mouse:{x:650,y:320},mouseDown:false,clicked:false,down:(...names)=>names.some(k=>keys.has(k)),take:(key)=>{const has=pressed.has(key);pressed.delete(key);return has;},end:()=>{input.clicked=false;pressed.clear();}};
  window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();if(!keys.has(e.code))pressed.add(e.code);keys.add(e.code);});
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{keys.clear();input.mouseDown=false;pressed.add('Blur');});
  canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();input.mouse.x=(e.clientX-r.left)*WIDTH/r.width;input.mouse.y=(e.clientY-r.top)*HEIGHT/r.height;});
  canvas.addEventListener('mousedown',()=>{input.mouseDown=true;input.clicked=true;canvas.focus();});
  window.addEventListener('mouseup',()=>input.mouseDown=false);
  return input;
}
