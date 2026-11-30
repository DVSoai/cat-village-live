import {test} from 'node:test';import assert from 'node:assert/strict';
import {VillageGames21,GAME_TYPES21,GAME_RULES21} from '../src/games21.js';
import {DISTRICTS21,VILLAGE21_SIZE,INTERACTABLES21} from '../src/village21-map.js';
function harness(){let now=1_000_000,seq=0,events=[],saved=new Map();const create=()=>new VillageGames21({now:()=>now,random:()=>[.90,.99,.2,.5][seq++%4],storage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},onEvent:e=>events.push(e)});return {create,events,saved,advance:ms=>{now+=ms}}}
test('map is 2.83 times original area, contains all 13 required unique districts and 8 interactive objects',()=>{
 assert.equal(VILLAGE21_SIZE,42);assert.ok(VILLAGE21_SIZE**2/(24*26)>=2.5);
 assert.equal(DISTRICTS21.length,13);assert.equal(new Set(DISTRICTS21.map(x=>x.id)).size,13);
 for(const key of ['homes','market','farm','pond','kitchen','workshop','school','clinic','festival','harbor','hill','bamboo','plaza'])assert.ok(DISTRICTS21.some(d=>d.id===key));
 assert.equal(INTERACTABLES21.length,8);
});
test('free virtual prediction points get deducted once, payout on predicted winner and winner history is durable',()=>{
 const h=harness(),g=h.create();g.start('cat_race');assert.equal(g.command('Lan','!cuoc 3 20'),'prediction');
 assert.equal(g.user('Lan').wallet,80);h.advance(900);assert.equal(g.command('Lan','!cuoc 3 20'),null);assert.equal(g.user('Lan').wallet,80);
 const result=g.finish(3);assert.deepEqual(result.winners,['Lan']);assert.equal(g.user('Lan').wallet,120);assert.equal(g.user('Lan').wins,1);
 const restored=h.create();assert.equal(restored.top()[0].name,'Lan');assert.equal(restored.data.matches.length,1);
});
test('fishing awards rare species and player score; casting required before pulling',()=>{
 const h=harness(),g=h.create();g.start('fishing');assert.equal(g.command('Nhi','!giat'),null);
 h.advance(700);assert.equal(g.command('Nhi','!cau'),'cast');h.advance(700);
 assert.equal(g.command('Nhi','!giat'),'catch');
 const result=g.finish();assert.equal(result.winners[0],'Nhi');assert.ok(g.user('Nhi').fishRare>=1);assert.ok(g.top()[0].points>0);
});
test('boat paddles aggregate with winning crew, flower and cooking games score participants',()=>{
 const h=harness(),g=h.create();g.start('boat');g.command('Minh','!thuyen 2');h.advance(700);g.command('Minh','!cheo');h.advance(700);g.command('Minh','!cheo');assert.equal(g.finish().winners[0],'Minh');
 g.start('flowers');h.advance(700);g.command('Hoa','!hoa');assert.equal(g.finish().winners[0],'Hoa');
 g.start('cooking');h.advance(700);g.command('Banh','!nau');assert.equal(g.finish().winners[0],'Banh');
 assert.equal(g.user('Minh').boatWins,1);assert.ok(g.user('Hoa').flowers>0);assert.equal(g.user('Banh').cooked,1);
});
test('cooperative fox boss requires 100 damage, free hits award every participant',()=>{
 const h=harness(),g=h.create();g.start('boss',90_000);for(let i=0;i<20&&g.round;i++){h.advance(700);g.command('Doan','!danh')}assert.equal(g.round,null);assert.equal(g.data.totalBosses,1);assert.ok(g.user('Doan').bossWins>=1);
});
test('mystery chest joins, draw rewards and free wheel is rate-limited',()=>{
 const h=harness(),g=h.create();assert.equal(g.command('An','!ruong'),'chest');assert.equal(g.command('Binh','!ruong'),'chest');
 assert.ok(['An','Binh'].includes(g.chest('Bánh Trung Thu')));assert.equal(g.snapshot().chestEntries,0);
 assert.equal(g.command('An','!quay'),'spin');assert.equal(g.command('An','!quay'),'spin_wait');h.advance(600_000);assert.equal(g.command('An','!quay'),'spin');
});
test('flood protection bounds the round and user score, leaderboard uses earned score',()=>{
 const h=harness(),g=h.create();g.start('cooking');for(let i=0;i<340;i++){h.advance(700);g.command('Khach'+i,'!nau')}
 assert.ok(g.round.participants.size<=300);const result=g.finish();assert.ok(result.leader.length<=5);assert.ok(g.top(10).length<=10);
});
test('events carry distinct type and game kind to the LIVE HUD',()=>{
 const h=harness(),g=h.create();g.start('cooking');assert.equal(h.events[0].type,'round_start');assert.equal(h.events[0].kind,'cooking');
 g.finish();assert.equal(h.events.at(-1).type,'round_end');assert.equal(h.events.at(-1).kind,'cooking');
});
test('all six competition kinds have visible on-screen rules',()=>{assert.deepEqual(GAME_TYPES21,['cat_race','boat','fishing','flowers','cooking','boss']);assert.ok(GAME_TYPES21.every(k=>GAME_RULES21[k].startsWith('!')))});

test('ordinary care comments do not turn spectators into game entrants',()=>{
 const h=harness(),g=h.create();g.start('cooking');
 assert.equal(g.command('Lan','!an'),null);
 assert.equal(g.command('Binh','!vuot'),null);
 assert.equal(g.snapshot().round.players,0);
});
test('profile state stays bounded during high viewer churn',()=>{
 const h=harness(),g=h.create();
 for(let i=0;i<1010;i++)g.user('Nguoi'+i);
 assert.ok(Object.keys(g.data.users).length<=1000);
});
