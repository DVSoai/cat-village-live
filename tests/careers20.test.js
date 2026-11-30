import {test} from 'node:test';import assert from 'node:assert/strict';
import {CAREERS,deriveCatAgenda,CareerScheduler,CAT_PERIOD_MS} from '../src/careers20.js';
import {Events12,parseMinigameCommand} from '../src/events12.js';
test('twenty distinct resident profession slots and bounded work shifts',()=>{
 assert.equal(CAREERS.length,20);assert.equal(new Set(CAREERS.map(x=>x[0])).size,20);
 const cats=CAREERS.map(()=>({target:{set(x,y,z){this.x=x;this.y=y;this.z=z}},visualRig:{play(){}},zone:[0,0,2,2]}));
 let now=10;const tasks=[];const careers=new CareerScheduler({now:()=>now,onActivity:e=>tasks.push(e)});
 assert.equal(careers.tick(cats,{hour:12,weather:'sun',zones:['market','harbor','grove']}),5);
 assert.equal(careers.tick(cats),0);now+=CAT_PERIOD_MS;
 assert.equal(careers.tick(cats,{hour:12,weather:'sun',zones:['market','harbor','grove']}),5);
 for(let i=0;i<3;i++){now+=CAT_PERIOD_MS;careers.tick(cats,{hour:12,weather:'sun',zones:['market','harbor','grove']})}
 assert.equal(new Set(tasks.map(x=>x.index)).size,20);
});
test('unopened zone is not visited, rain shelters and nightly sleep have priority',()=>{
 assert.equal(deriveCatAgenda(15,{hour:12,zones:[]}).action,'prepare');
 assert.equal(deriveCatAgenda(15,{hour:12,zones:['market']}).action,'work');
 assert.equal(deriveCatAgenda(15,{hour:12,weather:'rain',zones:['market']}).action,'shelter');
 assert.equal(deriveCatAgenda(15,{hour:23,weather:'sun',zones:['market']}).action,'sleep');
 assert.equal(deriveCatAgenda(4,{hour:23,weather:'sun',zones:[]}).action,'work');
});
test('four seasonal events are nonpaywalled and last 75 seconds',()=>{
 let now=1000;const effect=[];const m=new Events12({now:()=>now,onEffect:e=>effect.push(e)});
 for(const [cmd,season] of [['!trungthu','mid_autumn'],['!tet','tet'],['!noel','noel'],['!halloween','halloween']]){
  assert.equal(parseMinigameCommand(cmd).season,season);
  m.command('Lan',cmd);assert.equal(m.snapshot().season,season);assert.equal(m.snapshot().festivalActive,true);
 }
 assert.equal(effect.length>=4,true);now+=75001;assert.equal(m.snapshot().festivalActive,false);
});
