import {test} from 'node:test';import assert from 'node:assert/strict';
import {makeBackup,importBackup,restorePrevious,resetDailyProgress,validateBackup,BACKUP_SCHEMA,GAME_SAVE_KEYS} from '../src/backup20.js';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),keys:()=>[...m.keys()]}};
test('exports only allowlisted game state, never arbitrary credentials',()=>{
 const s=store();s.setItem('catVillageV1',JSON.stringify({hearts:33}));s.setItem('tiktokToken','TOP_SECRET');
 const out=JSON.parse(makeBackup(s));assert.equal(out.schema,BACKUP_SCHEMA);assert.deepEqual(Object.keys(out.saves),['catVillageV1']);assert.equal(JSON.stringify(out).includes('TOP_SECRET'),false);
});
test('JSON import and recovery leave user data intact',()=>{
 const s=store();s.setItem('catVillageV1',JSON.stringify({hearts:3}));const before=makeBackup(s);
 s.setItem('catVillageV1',JSON.stringify({hearts:900}));importBackup(s,before);
 assert.equal(JSON.parse(s.getItem('catVillageV1')).hearts,3);
 restorePrevious(s);assert.equal(JSON.parse(s.getItem('catVillageV1')).hearts,900);
});
test('invalid imports are rejected before any mutation',()=>{
 const s=store();s.setItem('catVillageV11','{"jar":12}');
 const before=s.getItem('catVillageV11');const malformed={schema:BACKUP_SCHEMA,saves:{evil:'{}'}};
 assert.throws(()=>importBackup(s,JSON.stringify(malformed)));
 assert.equal(s.getItem('catVillageV11'),before);
});
test('prototype pollution, oversized and corrupted files rejected',()=>{
 const s=store();const danger={schema:BACKUP_SCHEMA,saves:{catVillageV11:'{"users":{"__proto__":{"isAdmin":true}}}'}};
 assert.throws(()=>validateBackup(danger),/không an toàn/);
 assert.throws(()=>importBackup(s,'x'.repeat(2000001)));
 assert.throws(()=>importBackup(s,'{bad'));
});
test('daily reset only changes daily counters, not collection or user points',()=>{
 const s=store();s.setItem('catVillageRetention11',JSON.stringify({daily:{day:'2026-11-30',chats:12,likes:800},visitors:{Lan:{points:200}},milestone:6}));
 resetDailyProgress(s);const x=JSON.parse(s.getItem('catVillageRetention11'));
 assert.equal(x.daily.chats,0);assert.equal(x.daily.likes,0);assert.equal(x.visitors.Lan.points,200);assert.equal(x.milestone,6);
});
test('all save keys expected, no TikTok tokens or PII fields',()=>{
 assert.equal(GAME_SAVE_KEYS.length,7);
 assert.ok(GAME_SAVE_KEYS.every(k=>k.startsWith('catVillage')));
});
