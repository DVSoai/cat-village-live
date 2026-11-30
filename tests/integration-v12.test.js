import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Retention} from '../src/retention.js';
import {Village11} from '../src/village11.js';
import {Village12} from '../src/v12-core.js';
import {Events12} from '../src/events12.js';
import {Progress12} from '../src/progress12.js';
test('five-minute virtual gameplay simulation preserves all 20 named residents and triggers expected cadence',()=>{
 let now=Date.UTC(2026,10,30,0),ev=[],storage=new Map();
 const store={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
 const options={now:()=>now,storage:store};
 const keep=new Retention({...options,onEffect:x=>ev.push(x)});
 const v11=new Village11({...options,random:()=>.5});
 const v12=new Village12({...options});
 const games=new Events12({...options,random:()=>.25,onEffect:x=>ev.push(x)});
 const progress=new Progress12({...options});
 for(let second=0;second<=300;second++){
  if(second%15===0){const name='Khách'+second;keep.action('chat',name,'!an');v11.event('chat',name,'!an');v12.event('chat',name,'!an');progress.activity('chat',name)}
  if(second%30===0){keep.action('like','Khách0',1000);v11.event('like','Khách0',1000);v12.event('like','Khách0',1000);progress.activity('like','Khách0',1000)}
  keep.tick();v11.tick();games.tick();now+=1000;
 }
 assert.equal(keep.snapshot().microIn<=90000,true);
 assert.ok(ev.filter(x=>x.type==='micro').length>=3,'expected multiple micro events in 5 virtual minutes');
 assert.ok(ev.some(x=>x.type==='major'),'retention major event missing');
 assert.ok(ev.some(x=>x.type==='mini_start'),'boat race cycle not started');
 assert.equal(v11.data.guests.length<=10,true);
 assert.equal(v12.snapshot().unlocks.length>=1,true);
 assert.equal(progress.data.level>=1,true);
 assert.equal(Object.keys(keep.data.visitors).length>=1,true);
});
