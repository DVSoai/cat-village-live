import {test} from 'node:test';import assert from 'node:assert/strict';import {QAMonitor} from '../src/qa20.js';
test('actual clock-driven report includes measured fps, events, frame freezes and no names',()=>{
 let now=Date.UTC(2026,10,30),m=new QAMonitor({now:()=>now});
 m.fps(60);m.fps(27);m.fps(42);m.event('micro');m.event('major');m.event('milestone');m.event('race_start');
 m.frame(1,[{group:{position:{x:1,z:2}}}]);m.frame(3200,[{group:{position:{x:NaN,z:4}}}]);
 m.error('WebGL context lost');
 now+=7200*1000;
 const result=m.report({resolution:'1080x1920',dpr:.85,renderer:'test-GPU'});
 assert.equal(result.seconds,7200);assert.equal(result.fps.average,43);assert.equal(result.fps.min,27);
 assert.equal(result.fps.under30,1);assert.equal(result.stalls,1);assert.equal(result.invalidCats,1);
 assert.equal(result.events.micro,1);assert.equal(result.events.major,1);assert.equal(result.events.milestone,1);
 assert.equal(result.renderer,'test-GPU');assert.ok(!JSON.stringify(result).includes('userToken'));
});
