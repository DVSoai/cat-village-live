// Adaptive quality is driven ONLY by measured frame times; never claims hardware FPS.
export class AdaptiveQuality {
 constructor({minDpr=.65,maxDpr=2,initialDpr=1,lowFps=28,highFps=48,intervalMs=2000}={}){
  this.minDpr=minDpr;this.maxDpr=maxDpr;this.dpr=Math.min(maxDpr,Math.max(minDpr,initialDpr));
  this.lowFps=lowFps;this.highFps=highFps;this.intervalMs=intervalMs;this.started=0;this.frames=0;this.low=0;this.high=0;
  this.lastFps=null;this.minObserved=null;this.maxObserved=null;this.samples=0;
 }
 sample(now){if(!this.started){this.started=now;return null}this.frames++;const elapsed=now-this.started;if(elapsed<this.intervalMs)return null;
  const fps=this.frames*1000/elapsed;this.frames=0;this.started=now;this.samples++;this.lastFps=fps;
  this.minObserved=Math.min(fps,this.minObserved??fps);this.maxObserved=Math.max(fps,this.maxObserved??fps);
  this.low=fps<this.lowFps?this.low+1:0;this.high=fps>this.highFps?this.high+1:0;
  let changed=false;
  if(this.low>=3&&this.dpr>this.minDpr){this.dpr=Math.max(this.minDpr,Math.round((this.dpr-.2)*100)/100);this.low=0;this.high=0;changed=true}
  if(this.high>=8&&this.dpr<this.maxDpr){this.dpr=Math.min(this.maxDpr,Math.round((this.dpr+.1)*100)/100);this.low=0;this.high=0;changed=true}
  return {fps,dpr:this.dpr,changed,samples:this.samples,minObserved:this.minObserved,maxObserved:this.maxObserved};
 }
}
// Reject impossible travel locations, prevents corrupted zone/position data from poisoning world updates.
export function clampCatPosition(position,{bound=14}={}){
 for(const key of ['x','y','z'])if(!Number.isFinite(position[key]))position[key]=0;
 position.x=Math.max(-bound,Math.min(bound,position.x));position.z=Math.max(-bound,Math.min(bound,position.z));
 position.y=Math.max(-.1,Math.min(3,position.y));return position;
}
export function measureSoak({minutes=120,microMs=90000,majorMs=300000,milestoneMs=1800000}={}){
 const duration=Math.floor(minutes*60*1000);return {duration,micro:Math.floor(duration/microMs),major:Math.floor(duration/majorMs),milestone:Math.floor(duration/milestoneMs)};
}
