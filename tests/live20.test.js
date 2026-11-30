import {test} from 'node:test';import assert from 'node:assert/strict';
import {normalizeEvent,createEventGate,connectLive,cleanViewerName} from '../src/live.js';
test('names, avatars and comments are bounded and stripped of dangerous markup',()=>{
 assert.equal(cleanViewerName('  <x> A\u0000B  '),'x AB');
 const e=normalizeEvent({event:'chat',data:{uniqueId:'<name>',comment:'<script>ok</script>',profilePictureUrl:'javascript:alert(1)'}});
 assert.equal(e.user,'name');assert.equal(e.data,'scriptok/script');assert.equal('avatar' in e,false);
});
test('gifts map rose, small, large by per gift coin metadata and skip unfinished streaks',()=>{
 const rose=normalizeEvent({event:'gift',data:{giftName:'Rose',giftId:100,repeatCount:3,giftType:1,repeatEnd:true,diamondCount:1}});
 assert.equal(rose.type,'gift_rose');assert.equal(rose.data,3);assert.equal(rose.coins,1);
 const small=normalizeEvent({event:'gift',data:{giftName:'Doughnut',diamondCount:30}});
 const large=normalizeEvent({event:'gift',data:{giftName:'Lion',diamondCount:29999}});
 assert.equal(small.type,'gift_food');assert.equal(large.type,'gift_super');
 assert.equal(normalizeEvent({event:'gift',data:{giftType:1,repeatEnd:false}}),null);
});
test('rate limiting ignores chat floods but not separate gifts with same product ID',()=>{
 let now=10000;const gate=createEventGate({now:()=>now});
 const chat={type:'chat',user:'An',data:'hi'};
 assert.equal(gate.accept(chat),true);assert.equal(gate.accept(chat),false);now+=400;assert.equal(gate.accept(chat),true);
 const gift=normalizeEvent({event:'gift',data:{giftId:999,giftName:'Rose'}});
 assert.equal(gate.accept(gift),true);assert.equal(gate.accept(gift),true);
 const tx={...gift,id:'transaction-1'};assert.equal(gate.accept(tx),true);assert.equal(gate.accept(tx),false);
 assert.equal(gate.stats().seenGiftIds,1);
});
test('bounded memory under many usernames and event ids',()=>{
 let time=10000;const gate=createEventGate({now:()=>time,maxUsers:15,maxIds:12});
 for(let i=0;i<100;i++)gate.accept({type:'gift_super',user:'u'+i,id:'msg'+i,data:1});
 assert.ok(gate.stats().trackedUsers<=15);assert.ok(gate.stats().seenGiftIds<=12);
});
test('reconnect schedules exponential backoff after close, stop cancels future sockets',()=>{
 const pending=[],sockets=[],states=[];const Socket=class{constructor(){sockets.push(this)}close(){this.closed=true}};
 const setDelay=(fn,ms)=>{pending.push({fn,ms});return pending.length};const clearDelay=()=>{};
 const stop=connectLive({url:'ws://localhost:21213/',onStatus:x=>states.push(x),onEvent:()=>{},Socket,setDelay,clearDelay});
 sockets[0].onclose();assert.equal(pending[0].ms,1000);
 pending[0].fn();assert.equal(sockets.length,2);
 sockets[1].onclose();assert.equal(pending[1].ms,2000);
 stop();assert.equal(states.at(-1),'stopped');assert.equal(sockets[1].closed,true);
});
