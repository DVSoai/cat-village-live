import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {CAT_ROSTER,KITTEN_PROFILE,CAT_ACTIONS,CAT_MOODS,createCatRig,upgradeResidentCats,animateResidentCats} from '../src/cat-rig.js';
const context={fillRect(){},beginPath(){},ellipse(){},fill(){},moveTo(){},lineTo(){},bezierCurveTo(){},stroke(){},createLinearGradient(){return {addColorStop(){}}}};
globalThis.document={createElement:()=>({width:128,height:128,getContext:()=>context})};
test('exactly twenty unique main cat breeds, names and non-identical palettes',()=>{
 assert.equal(CAT_ROSTER.length,20);
 assert.equal(new Set(CAT_ROSTER.map(x=>x.name)).size,20);
 assert.equal(new Set(CAT_ROSTER.map(x=>x.breed)).size,20);
 assert.equal(new Set(CAT_ROSTER.map(x=>x.coat+'|'+x.accent+'|'+x.eyes+'|'+x.size)).size,20);
 for(const cat of CAT_ROSTER){assert.match(cat.coat,/^#[0-9a-f]{6}$/i);assert.match(cat.eyes,/^#[0-9a-f]{6}$/i);assert.ok(cat.personality);assert.ok(cat.ears>0);assert.ok(cat.tail>0)}
 assert.notEqual(KITTEN_PROFILE.name,CAT_ROSTER[0].name);
});
test('all nine actions and six feline emotional states are specified',()=>{
 assert.deepEqual(CAT_ACTIONS,['walk','run','sit','lie','sleep','groom','stretch','jump','idle']);
 assert.deepEqual(CAT_MOODS,['happy','sad','hungry','tired','sleepy','surprised']);
});
test('gameplay roots survive conversion; no resident added or removed',()=>{
 const cats=Array.from({length:20},(_,i)=>({group:new THREE.Group(),job:CAT_ROSTER[i].job,target:new THREE.Vector3(),waiting:0}));
 for(const c of cats)c.group.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,1)));
 const oldRoots=cats.map(c=>c.group);
 upgradeResidentCats(cats,new THREE.Group());
 assert.equal(cats.length,20);
 for(let i=0;i<20;i++){assert.equal(cats[i].group,oldRoots[i]);assert.equal(cats[i].group.children.length,1);assert.equal(cats[i].breed,CAT_ROSTER[i].breed);assert.equal(cats[i].visualRig.root.parent,cats[i].group)}
});
test('realistic rigs animate all poses, moods, moving tail, eyelids and ears without throwing',()=>{
 const rig=createCatRig(CAT_ROSTER[1]);
 const prev=rig.tail[1].rotation.z;
 rig.play('groom',2000,100);rig.react('hungry',2000,100);
 rig.animate(120,.016,{x:0,z:0},{night:false,stats:{hunger:75,joy:75,safety:75}});
 assert.equal(rig.action,'groom');assert.equal(rig.mood,'hungry');
 assert.ok(rig.legs.some(l=>Math.abs(l.pivot.rotation.x)>1));
 rig.animate(750,.016,{x:.2,z:.2},{stats:{hunger:70,joy:70,safety:70}});
 assert.notEqual(rig.tail[1].rotation.z,prev);
 for(const pose of CAT_ACTIONS){rig.play(pose,2000,1100);rig.animate(1200,.016,{x:0,z:0},{night:false});assert.equal(rig.action,pose)}
 for(const mood of CAT_MOODS){rig.react(mood,3000,2000);rig.animate(2010,.016,{x:0,z:0},{night:false});assert.equal(rig.mood,mood)}
});
test('kitten rig is smaller, still has joints and can sleep or hop',()=>{
 const adult=createCatRig(CAT_ROSTER[0]);const kitten=createCatRig(KITTEN_PROFILE,{kitten:true});
 assert.ok(kitten.root.scale.x<adult.root.scale.x);assert.equal(kitten.legs.length,4);assert.equal(kitten.ears.length,2);assert.equal(kitten.tail.length,3);
 kitten.play('jump',800,100);kitten.animate(120,.016,{x:0,z:0},{stats:{hunger:80,joy:80,safety:80}});
 assert.ok(kitten.root.children[0].position.y>=0);
 kitten.play('sleep',800,100);kitten.animate(120,.016,{x:0,z:0},{night:true});
 assert.equal(kitten.action,'sleep');
});
test('frame update respects 20 original cats and low-stat expressions',()=>{
 const cats=CAT_ROSTER.map((profile)=>({group:new THREE.Group(),visualRig:createCatRig(profile)}));
 animateResidentCats(cats,2400,.016,{night:false,stats:{hunger:11,joy:70,safety:90},race:false});
 assert.ok(cats.every(c=>c.visualRig.mood==='hungry'));assert.equal(cats.length,20);
});
