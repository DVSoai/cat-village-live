import {test} from 'node:test';import assert from 'node:assert/strict';
import {AdaptiveQuality,clampCatPosition,measureSoak} from '../src/performance20.js';
import {Retention} from '../src/retention.js';
import {Events12} from '../src/events12.js';
test('measured FPS reduces DPR after three low samples, recovers only after sustained high samples',()=>{
 const g=new AdaptiveQuality({initialDpr:1.5,minDpr:.65,maxDpr:1.5,intervalMs:1000});
 let t=1;g.sample(t);
 for(let i=0;i<3;i++){t+=1000;g.sample(t)}
 // one frame per interval is a measured 1 FPS
 assert.ok(g.dpr<1.5);
 const low=g.dpr;
 for(let i=0;i<12;i++){for(let j=0;j<65;j++){t+=1000/60;g.sample(t)}}
 assert.ok(g.dpr>low);
});
test('NaN coordinates and runaway cats are clamped without crashing',()=>{
 const p={x:Infinity,y:NaN,z:-900};clampCatPosition(p);
 assert.deepEqual(p,{x:0,y:0,z:-14});
});
test('two-hour deterministic virtual stress: regular 90s/5m/30m events and persistent state',()=>{
 let t=Date.UTC(2026,10,30,0),effects=[],memory=new Map();
 const store={getItem:key=>memory.get(key),setItem:(k,v)=>memory.set(k,v)};
 const retention=new Retention({now:()=>t,storage:store,onEffect:e=>effects.push(e)});
 const events=new Events12({now:()=>t,storage:store,onEffect:e=>effects.push(e)});
 const target=measureSoak();assert.equal(target.duration,7200000);
 for(let sec=0;sec<=7200;sec++){if(sec%30===0){retention.action('chat','Khách miễn phí','!an');events.command('Khách miễn phí','!hoa')}
  retention.tick();events.tick();t+=1000;
 }
 assert.ok(effects.filter(e=>e.type==='micro').length>=76);
 assert.ok(effects.filter(e=>e.type==='major').length>=23);
 assert.ok(effects.filter(e=>e.type==='milestone').length>=3);
 assert.ok(effects.filter(e=>e.type==='chest_open').length>=11);
 const reopened=new Retention({now:()=>t,storage:store});assert.ok(reopened.visit('Khách miễn phí').points>0);
});
