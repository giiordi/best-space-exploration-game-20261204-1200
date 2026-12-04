export function createAudio() {
  let context=null,muted=false;
  return {setMuted(value){muted=value;},unlock(){try{context??=new (window.AudioContext||window.webkitAudioContext)();context.resume();}catch{}},play(kind){
    if(!context||muted)return;
    const now=context.currentTime,notes=kind==='discovery'?[440,660,880,1320]:kind==='hit'?[110,70]:[330,440];
    notes.forEach((f,i)=>{const o=context.createOscillator(),g=context.createGain(),t=now+i*.09;o.type=kind==='hit'?'triangle':'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.32);o.connect(g);g.connect(context.destination);o.start(t);o.stop(t+.34);});
  }};
}
