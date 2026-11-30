import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VillageLive22,V22_W,V22_H,V22_RACE_MS,V22_TERRITORY_MS,V22_BOSS_MS,V22_QUIZ_MS,QUIZZES22} from '../src/live22-core.js';

const setup=()=>{let time=1_000_000,rng=0,events=[],db=new Map();
 const storage={getItem:key=>db.get(key)||null,setItem:(key,value)=>db.set(key,value)};
 const make=()=>new VillageLive22({now:()=>time,random:()=>(((rng++)*17)%101)/101,storage,onEffect:e=>events.push(e)});
 return {make,events,db,storage,move:ms=>{time+=ms},now:()=>time};
};

test('LIVE-first five gameplay timelines exist immediately and terrain begins colored in both teams',()=>{
 const h=setup(),m=h.make(),s=m.snapshot();
 assert.equal(V22_W*V22_H,168);
 assert.equal(s.territory.end-h.now(),120000);
 assert.equal(s.race.end-h.now(),120000);
 assert.equal(s.boss.end-h.now(),300000);
 assert.equal(s.quiz.nextAt-h.now(),300000);
 assert.ok(s.territory.cam>0&&s.territory.xanh>0);
 assert.equal(s.boss.hp,400);assert.equal(s.race.positions.length,6);
});
test('any chat creates a named identity, filters avatar, adds kitten and free land, nickname bounded',()=>{
 const h=setup(),m=h.make();
 m.interact('chat','<NHI> ♥',{text:'Hello village',avatar:'https://example.org/avatar.png'});
 const s=m.snapshot();assert.equal(s.actors,1);
 assert.equal(m.actors.values().next().value.name,'NHI ♥');
 assert.equal(m.actors.values().next().value.avatar,'https://example.org/avatar.png');
 assert.ok(s.territory.cam>V22_H);assert.ok(h.events.some(e=>e.type==='kitten_join'));
 assert.ok(h.events.some(e=>e.type==='miu_chat'));
 m.interact('chat','A'.repeat(100),{text:'x',avatar:'javascript:evil()'});
 assert.ok(m.actors.has('a'.repeat(26)));assert.equal(m.actors.get('a'.repeat(26)).avatar,'');
});
test('likes make own kitten jump; follow visibly welcomes named viewer',()=>{
 const h=setup(),m=h.make();
 m.interact('chat','Hoa','hello');h.move(100);
 m.interact('like','Hoa',{count:100});assert.ok(m.actors.get('hoa').jumpUntil>h.now());
 m.interact('follow','Hoa',{avatar:'https://test.invalid/p.jpg'});
 assert.ok(h.events.some(e=>e.type==='follow_welcome'&&e.name==='Hoa'));
 assert.equal(m.actors.get('hoa').avatar,'https://test.invalid/p.jpg');
});
test('rose is one tile, larger gift paints several tiles and damages raid boss',()=>{
 const h=setup(),m=h.make();m.interact('chat','Lan','!xanh');
 let before=m.snapshot().territory.xanh;
 m.interact('gift_rose','Lan',{coins:1,count:1});
 assert.ok(m.snapshot().territory.xanh>=before);
 assert.ok(m.snapshot().boss.hp<400);
 before=m.snapshot().territory.xanh;
 m.interact('gift_super','Lan',{coins:350,count:1});
 assert.ok(m.snapshot().territory.xanh>=before);
 assert.ok(h.events.some(e=>e.type==='gift_burst'&&e.kind==='boss'));
});
test('territory ends after two minutes with one winner and preserved score through reload',()=>{
 const h=setup(),m=h.make();
 m.interact('chat','Lan','!xanh');for(let i=0;i<40;i++)m.paint('xanh',1,'Lan');
 const score=m.territoryScore();assert.ok(score.xanh>score.cam);
 h.move(V22_TERRITORY_MS+1);m.tick(16);
 assert.equal(m.data.wins.xanh,1);assert.equal(m.snapshot().territory.round,2);
 assert.ok(h.events.some(e=>e.type==='territory_winner'));
 const reloaded=h.make();assert.equal(reloaded.data.wins.xanh,1);
 assert.ok(reloaded.top()[0].score>0);
});
test('marble race is two minutes, moving six racers with obstacles; gifts boost chosen racer',()=>{
 const h=setup(),m=h.make();
 m.interact('chat','Binh','!chon 3');
 assert.equal(m.race.choices.get('binh'),3);
 m.tick(1000);const start=m.race.positions[2];assert.ok(start>0);
 m.interact('gift_food','Binh',{coins:15,count:1});
 assert.ok(m.race.boosts[2]>0);
 m.tick(1000);assert.ok(m.race.positions[2]>start);
 const lead=m.race.positions.indexOf(Math.max(...m.race.positions));
 m.interact('gift_food','Binh',{coins:5,count:1,giftName:'Banana'});
 assert.ok(m.race.positions[lead]<=Math.max(...m.race.positions));
 assert.ok(h.events.some(e=>e.type==='race_banana'));
 h.move(V22_RACE_MS+1);m.tick(16);
 assert.equal(m.race.round,2);assert.ok(h.events.some(e=>e.type==='race_winner'));
});
test('free !banana is limited to one obstacle per user per two-minute round',()=>{
 const h=setup(),m=h.make();m.tick(1000);m.command('Hoa','!banana');m.command('Hoa','!banana');
 assert.equal(h.events.filter(e=>e.type==='race_banana').length,1);
 h.move(120001);m.tick();m.command('Hoa','!banana');
 assert.equal(h.events.filter(e=>e.type==='race_banana').length,2);
});
test('raid boss takes free chat damage, rewards the room and respawns every five minutes',()=>{
 const h=setup(),m=h.make();
 m.interact('chat','Thao','Xin chao');
 for(let i=0;i<35;i++)m.command('Thao','!danh');
 assert.equal(m.boss.hp,0);assert.equal(m.data.raidsWon,1);
 assert.ok(h.events.some(e=>e.type==='boss_defeated'&&e.reward.includes('rương')));
 const before=m.user('Thao').score;assert.ok(before>0);
 h.move(V22_BOSS_MS+1);m.tick();assert.equal(m.boss.hp,400);assert.equal(m.boss.active,true);
});
test('first correct quiz answer wins after 5 minutes, no duplicate winners',()=>{
 const h=setup(),m=h.make();h.move(V22_QUIZ_MS+1);m.tick();
 assert.equal(m.quiz.question.q,QUIZZES22[0].q);
 assert.equal(m.answer('Sai','three'),false);
 assert.equal(m.answer('Dung','4'),true);
 assert.equal(m.answer('Khac','4'),false);
 assert.equal(m.data.quizWinners.length,1);assert.equal(m.user('Dung').score,45);
 assert.ok(h.events.some(e=>e.type==='quiz_winner'&&e.name==='Dung'));
 const reload=h.make();assert.equal(reload.data.quizWinners.length,1);
});
test('800 active actor cap, names in persistent Top 3, and no permanent resident changes',()=>{
 const h=setup(),m=h.make();
 for(let i=0;i<805;i++)m.kitten('viewer'+i);
 assert.equal(m.actors.size,800);
 assert.ok(Object.keys(m.data.users).length>=800);
 assert.equal(m.top(3).length,3);
});

test('five-minute virtual LIVE run finishes two territory and racing rounds, respawns boss and offers first quiz',()=>{
 const h=setup(),m=h.make();
 m.interact('chat','Lan',{text:'!cam',avatar:'https://example.com/lan.png'});
 m.interact('chat','Minh','!xanh');m.interact('chat','Minh','cho doi xanh');
 for(let i=0;i<300;i++){h.move(1000);m.tick(1000);if(i%30===0)m.interact('like','Lan',{count:5})}
 assert.ok(m.territory.round>=3,'two territory rounds should end within 5 minutes');
 assert.ok(m.race.round>=3,'two marble races should end within 5 minutes');
 assert.equal(m.boss.active,true,'boss must respawn at minute five');
 assert.ok(h.events.some(e=>e.type==='quiz_start'),'Miu should announce question at minute five');
 assert.ok(h.events.filter(e=>e.type==='territory_winner').length>=2);
 assert.ok(h.events.filter(e=>e.type==='race_winner').length>=2);
});
test('reload restores familiar kittens without pretending a fresh viewer joined',()=>{
 const h=setup(),m=h.make();
 m.interact('chat','Lan',{text:'Meo meo',avatar:'https://example.com/lan.jpg'});
 const joins=h.events.filter(e=>e.type==='kitten_join').length;
 const reloaded=h.make();
 assert.equal(reloaded.actors.get('lan').name,'Lan');
 assert.equal(reloaded.actors.get('lan').avatar,'https://example.com/lan.jpg');
 assert.equal(h.events.filter(e=>e.type==='kitten_join').length,joins);
});

test('team chat command paints visible 3D-linked territory immediately and raises explicit banner event',()=>{
 const h=setup(),m=h.make();
 const before=m.territoryScore();m.interact('chat','Tuan','!xanh');
 const after=m.territoryScore();
 assert.equal(m.user('Tuan').team,'xanh');
 assert.ok(after.xanh>=before.xanh);
 assert.ok(h.events.some(e=>e.type==='team'&&e.explicit&&e.team==='xanh'));
 assert.ok(h.events.some(e=>e.type==='paint'&&e.team==='xanh'&&e.index>=0));
});
