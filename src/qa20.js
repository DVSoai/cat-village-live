// V2.0 local QA telemetry: never stores viewer names or TikTok credentials.
export class QAMonitor {
 constructor({now=()=>Date.now()}={}){this.now=now;this.startedAt=now();this.lastFrame=0;this.frames=0;this.stalls=0;this.invalidCats=0;this.samples=0;this.fpsSum=0;this.fpsMin=null;this.fpsMax=null;this.below30=0;this.events={micro:0,major:0,milestone:0,race_start:0,race_end:0,mini_start:0,mini_end:0,chest_open:0,weather:0};this.errors=[]}
 frame(t,cats=[]){this.frames++;if(this.lastFrame&&t-this.lastFrame>2500)this.stalls++;this.lastFrame=t;for(const c of cats)if(!Number.isFinite(c.group?.position?.x)||!Number.isFinite(c.group?.position?.z))this.invalidCats++}
 fps(n){if(!Number.isFinite(n)||n<=0)return;this.samples++;this.fpsSum+=n;this.fpsMin=Math.min(this.fpsMin??n,n);this.fpsMax=Math.max(this.fpsMax??n,n);if(n<30)this.below30++}
 event(type){if(Object.hasOwn(this.events,type))this.events[type]++}
 error(message){if(this.errors.length<100)this.errors.push(String(message).slice(0,250))}
 report({renderer='',resolution='',dpr=null}={}){return {schema:'cat-village-qa/v2',startedAt:new Date(this.startedAt).toISOString(),endedAt:new Date(this.now()).toISOString(),seconds:Math.floor((this.now()-this.startedAt)/1000),fps:{samples:this.samples,min:this.fpsMin,max:this.fpsMax,average:this.samples?Math.round(this.fpsSum/this.samples*10)/10:null,under30:this.below30},frames:this.frames,stalls:this.stalls,invalidCats:this.invalidCats,events:{...this.events},errors:[...this.errors],renderer,resolution,dpr}}
 }
}
