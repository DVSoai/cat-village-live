import {test} from 'node:test';import assert from 'node:assert/strict';
import {LIVE_WAR_VIEW_KEY,LIVE_WAR_VIEWS,normalizeLiveWarView,readLiveWarView,writeLiveWarView,compactLiveWarStats} from '../src/live22-view.js';
function storage(){const values=new Map();return {getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)}}
test('LIVE WAR defaults to compact, never full-screen or hidden on a fresh page',()=>{
 const store=storage();assert.equal(readLiveWarView(store),'compact');
 assert.equal(normalizeLiveWarView(null),'compact');assert.equal(normalizeLiveWarView('unknown'),'compact');
 assert.deepEqual(LIVE_WAR_VIEWS,['compact','expanded','hidden']);
});
test('viewer chooses expand, X to hide, reopen and minimize: all states persist on reload',()=>{
 const store=storage();
 for(const view of ['expanded','hidden','expanded','compact']){writeLiveWarView(store,view);assert.equal(readLiveWarView(store),view);assert.equal(store.getItem(LIVE_WAR_VIEW_KEY),view)}
});
test('invalid saved state safely falls back and storage errors never break rendering',()=>{
 const store=storage();store.setItem(LIVE_WAR_VIEW_KEY,'old-fullscreen');
 assert.equal(readLiveWarView(store),'compact');
 const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 assert.equal(readLiveWarView(blocked),'compact');assert.equal(writeLiveWarView(blocked,'hidden'),'hidden');
});
test('compact HUD reports boss HP, race countdown, Cam/Xanh claims and Top 1 without leaking privacy names',()=>{
 const snapshot={time:100000,boss:{hp:195,max:400},race:{end:155000},
 territory:{cam:67,xanh:43},top:[{name:'Nhã',score:280}]};
 assert.deepEqual(compactLiveWarStats(snapshot),{hp:195,max:400,raceTime:'00:55',cam:67,xanh:43,leader:'Nhã · 280đ'});
 assert.equal(compactLiveWarStats(snapshot,{hideNames:true}).leader,'Đang ẩn tên');
 assert.deepEqual(compactLiveWarStats(snapshot),compactLiveWarStats(snapshot));
});
test('game state remains independent from overlay selection and mode changes',()=>{
 const store=storage();store.setItem('catVillageLive22',JSON.stringify({score:170,wins:5}));
 writeLiveWarView(store,'hidden');
 assert.deepEqual(JSON.parse(store.getItem('catVillageLive22')),{score:170,wins:5});
 writeLiveWarView(store,'expanded');
 assert.equal(JSON.parse(store.getItem('catVillageLive22')).score,170);
});
