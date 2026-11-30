import {test} from 'node:test';import assert from 'node:assert/strict';
import {Events12,parseMinigameCommand,MINI_CYCLE_MS,CHEST_CYCLE_MS} from '../src/events12.js';
function setup(){let now=100000,seq=0,events=[],saved=new Map();const make=()=>new Events12({now:()=>now,random:()=>[.25,.75,.1][seq++%3],storage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},onEffect:e=>events.push(e)});return {make,events,saved,shift:n=>now+=n}}
test('boat/flower/fish commands parsed without gift',()=>{assert.deepEqual(parseMinigameCommand('!thuyen 3'),{type:'boat',choice:3});for(const s of ['cau','giat','!hoa','!trungthu'])assert.ok(parseMinigameCommand(s));assert.equal(parseMinigameCommand('!thuyen 8'),null)});
test('first mini begins after five minutes',()=>{const s=setup(),e=s.make();s.shift(MINI_CYCLE_MS);e.tick();assert.equal(e.snapshot().mini.kind,'boat')});
test('boat race resolves without needing donations',()=>{const s=setup(),e=s.make();e.startMini('boat');e.command('Mít','!thuyen 2');s.shift(75000);e.tick();assert.equal(e.active,null);assert.ok(s.events.some(x=>x.type==='mini_end'&&x.detail.startsWith('Thuyền số')))});
test('fishing rewards on pull after cast',()=>{const s=setup(),e=s.make();e.startMini('fishing');e.command('Lan','cau');e.command('Lan','giat');assert.equal(e.data.totalFish,1);assert.ok(s.events.some(x=>x.type==='fish_caught'&&x.size>=10))});
test('flower competition records picks',()=>{const s=setup(),e=s.make();e.startMini('flowers');e.command('Lan','!hoa');e.command('Lan','!hoa');assert.equal(e.data.totalFlowers,2)});
test('chest cadence ten minutes and save count',()=>{const s=setup(),e=s.make();s.shift(CHEST_CYCLE_MS);e.tick();assert.equal(e.data.chests,1);assert.ok(e.chestPrize);assert.equal(s.make().data.chests,1)});
test('mid-autumn event visible for 75s',()=>{const s=setup(),e=s.make();e.command('Lan','!trungthu');assert.equal(e.snapshot().festivalActive,true);s.shift(75001);assert.equal(e.snapshot().festivalActive,false)});
test('weather cycle rain -> rainbow -> sun and mist',()=>{const s=setup(),e=s.make();e.setWeather('rain');s.shift(240000);e.tick();assert.equal(e.weather,'rainbow');s.shift(240000);e.tick();assert.equal(e.weather,'sun')});

test('V2.1 avoids launching visual mini-game during an active community boss',()=>{
 let time=200000,busy=true,started=[];
 const model=new Events12({now:()=>time,canStart:()=>!busy,onEffect:e=>started.push(e)});
 time+=MINI_CYCLE_MS;model.tick();assert.equal(model.snapshot().mini,null);
 busy=false;time+=10000;model.tick();assert.equal(model.snapshot().mini.kind,'boat');
 assert.equal(started.filter(e=>e.type==='mini_start').length,1);
});
test('V2.1 cooking round starts every fourth cycle and recognizes !nau',()=>{
 const h=setup(),model=h.make();
 for(const game of ['boat','fishing','flowers']){model.startMini(game);model.finishMini()}
 model.startMini();assert.equal(model.active.kind,'cooking');
 model.command('Lan','!nau');assert.ok(model.active.entrants.get('Lan')>=1);
 assert.equal(model.finishMini().winner,'Lan');
});
