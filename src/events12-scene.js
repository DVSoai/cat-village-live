import * as THREE from 'three';
import {Events12,MINI_GAMES} from './events12.js';
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85,transparent:false});
const c={gold:mat('#ffd878'),leaf:mat('#7cb578'),red:mat('#ed827d'),blue:mat('#7dc4d9'),cream:mat('#fff0cb'),brown:mat('#a77b50'),purple:mat('#ba9dcf'),rain:mat('#8cc8e3')};
const boxGeo=new THREE.BoxGeometry(1,1,1),orbGeo=new THREE.SphereGeometry(1,8,6),coneGeo=new THREE.ConeGeometry(1,1,6);
function add(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
const timer=t=>{const s=Math.max(0,Math.ceil(t/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const safe=s=>String(s||'').replace(/[<>]/g,'').slice(0,80);
export function mountEvents12({world,screen,cats,announce,burst,username,onEvent=()=>{}}){
 const panel=document.querySelector('.panel'),section=document.createElement('section');section.className='events12-panel';
 section.innerHTML='<h3>🎪 V1.2-2 — Sự kiện & mini-game</h3><p id="events12-status">Đang khởi động…</p><p id="events12-weather"></p><div class="events12-buttons"><button data-mini="boat">⛵ Thử đua thuyền</button><button data-mini="fishing">🎣 Thử câu cá</button><button data-mini="flowers">🌼 Thử hái hoa</button><button data-mini="cooking">🥐 Thử nấu ăn</button><button id="events12-chest">🎁 Thử mở rương</button><button id="events12-festival">🏮 Thử Trung Thu</button><button id="events12-rain">🌧️ Chuyển thời tiết</button></div><p class="events12-hint">Chat: !thuyen 1-4 · !cheo · !cau · !giat · !hoa · !nau · !trungthu. Không yêu cầu quà tặng để tham gia.</p>';
 panel.appendChild(section);
 const hud=document.createElement('div');hud.className='events12-hud';screen.querySelector('.hud').appendChild(hud);
 const notice=document.createElement('div');notice.className='events12-popup';screen.appendChild(notice);let noticeUntil=0;
 const weatherLayer=new THREE.Group(),miniLayer=new THREE.Group(),festivalLayer=new THREE.Group();world.add(weatherLayer,miniLayer,festivalLayer);
 const boatRoots=[];for(let i=0;i<4;i++){const g=new THREE.Group();miniLayer.add(g);g.visible=false;add(g,boxGeo,c.brown,0,.18,0,1.1,.3,.52);add(g,boxGeo,i%2?c.blue:c.red,0,.45,0,.82,.14,.43);add(g,coneGeo,c.cream,.05,1,0,.43,.92,.32);boatRoots.push(g)}
 const rod=add(miniLayer,boxGeo,c.brown,6.2,.7,5,.07,1.3,.06),float=add(miniLayer,orbGeo,c.red,6.75,.35,5.6,.14,.14,.14);rod.visible=float.visible=false;
 const fish=add(miniLayer,orbGeo,c.gold,6.8,.3,6.3,.39,.19,.23);fish.visible=false;
 const flowerHeads=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const x=-8+Math.cos(a)*1.5,z=9+Math.sin(a)*1.25;const head=add(miniLayer,orbGeo,i%3?c.red:c.purple,x,.4,z,.2,.2,.2);head.visible=false;flowerHeads.push(head)}
 const chest=new THREE.Group();world.add(chest);chest.position.set(0,.12,0);chest.visible=false;add(chest,boxGeo,c.brown,0,.32,0,1,.65,.74);const lid=add(chest,boxGeo,c.gold,0,.7,-.12,1.08,.14,.8);add(chest,orbGeo,c.gold,0,.38,.41,.15,.15,.1);
 const lanterns=[];for(let i=0;i<18;i++){const a=i/18*Math.PI*2,r=3.1+(i%2)*.45;const l=add(festivalLayer,orbGeo,i%3===0?c.gold:c.red,Math.cos(a)*r,2.25,Math.sin(a)*r,.23,.29,.23);l.visible=false;lanterns.push(l)}
 // Cat-lion puppet: purely ceremonial accessory, doesn't change resident cats.
 const lion=new THREE.Group();festivalLayer.add(lion);lion.visible=false;add(lion,orbGeo,c.red,0,.6,0,.54,.44,.5);add(lion,orbGeo,c.gold,0,1.08,.27,.45,.43,.4);for(const x of [-.18,.18])add(lion,orbGeo,c.cream,x,1.15,.62,.085,.09,.06);
 const seasonalProps=[];
 for(let i=0;i<12;i++){const x=Math.cos(i*Math.PI/6)*3.5,z=Math.sin(i*Math.PI/6)*3.2;
  const o=add(festivalLayer,orbGeo,i%2?c.gold:c.red,x,.34,z,.22,.23,.22);o.visible=false;seasonalProps.push(o)}
 const raindrops=[];for(let i=0;i<48;i++){const p=add(weatherLayer,orbGeo,c.rain,0,0,0,.055,.17,.055);p.visible=false;raindrops.push(p)}
 const mist=add(weatherLayer,boxGeo,new THREE.MeshBasicMaterial({color:'#d6e7ed',transparent:true,opacity:.2,depthWrite:false}),0,.25,0,21,.28,22);mist.visible=false;
 const ripples=[];for(let i=0;i<4;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.37+i*.24,.018,4,20),new THREE.MeshBasicMaterial({color:'#def9fd',transparent:true,opacity:.55}));ring.rotation.x=-Math.PI/2;ring.position.set(6.7,.2,6);ring.visible=false;weatherLayer.add(ring);ripples.push(ring)}
 const rainShelter=[[-6.8,-7],[-3.2,-8.5],[5,-8],[8,-3]];
 const originalZones=cats.map(cat=>cat.zone);
 let sheltered=false;
 
 const rainbow=new THREE.Group();world.add(rainbow);rainbow.visible=false;rainbow.position.set(0,3,-7);const rainbowColors=['#f38a88','#ffe7a3','#a5df9f','#91c8f2','#c4acf3'];for(let i=0;i<5;i++){const line=new THREE.Mesh(new THREE.TorusGeometry(4.2+i*.2,.085,5,40,Math.PI),new THREE.MeshBasicMaterial({color:rainbowColors[i]}));line.rotation.z=0;rainbow.add(line)}
 function pop(text){notice.textContent=text;noticeUntil=performance.now()+5000;notice.classList.add('show');announce(text)}
 const model=new Events12({storage:localStorage,canStart:()=>!window.__catVillageGames21?.round,onEffect:e=>{
  onEvent(e);
  if(e.type==='mini_start'){pop(({boat:'⛵ ĐUA THUYỀN! Gõ !thuyen 1-4',fishing:'🎣 THI CÂU CÁ! Gõ cau rồi giat',flowers:'🌸 THI HÁI HOA! Gõ !hoa',cooking:'🥐 THI NẤU ĂN! Gõ !nau'})[e.kind]);burst(0,0,'🏁',12)}
  if(e.type==='mini_end'){pop('🏆 '+e.winner+' thắng '+({boat:'đua thuyền',fishing:'thi câu cá',flowers:'thi hái hoa',cooking:'thi nấu ăn'})[e.kind]+'! '+e.detail);burst(0,0,'🏆',16)}
  if(e.type==='chest_open'){pop('🎁 RƯƠNG BÍ ẨN MỞ RA: '+e.prize+'!');burst(0,0,'✨',24)}
  if(e.type==='mid_autumn'){pop('🏮 TRUNG THU LÀNG MÈO! '+safe(e.name)+' mời cả làng rước đèn!');burst(0,0,'🏮',25)}
  if(e.type==='seasonal'){const names={tet:'🧧 TẾT LÀNG MÈO',noel:'🎄 NOEL ẤM ÁP',halloween:'🎃 HALLOWEEN DỄ THƯƠNG'};pop((names[e.season]||'🎊 HỘI LÀNG')+' — '+safe(e.name));burst(0,0,{tet:'🧧',noel:'❄️',halloween:'🎃'}[e.season]||'✨',22)}
  if(e.type==='weather'){pop(({rain:'🌧️ Mưa ghé thăm làng!',mist:'🌫️ Sương mù buổi sáng',rainbow:'🌈 Cầu vồng sau mưa!',sun:'☀️ Nắng lên, mèo ra phơi nắng!'})[e.kind])}
  if(e.type==='fish_caught'){pop('🐟 '+safe(e.name)+' câu được cá '+e.size+'cm!');burst(6,6,'🐟',7)}
  if(e.type==='flower_picked'){burst(-8,9,'🌸',5)}
  if(e.type==='dish_cooked'){burst(-4,-10,'🥐',6)}
 }});
 for(const btn of section.querySelectorAll('[data-mini]'))btn.onclick=()=>model.startMini(btn.dataset.mini);
 section.querySelector('#events12-chest').onclick=()=>model.chest();
 section.querySelector('#events12-festival').onclick=()=>model.startFestival(username());
 const seasonButtons=section.querySelector('.events12-buttons');
 for(const [season,label] of [['tet','🧧 Thử Tết'],['noel','🎄 Thử Noel'],['halloween','🎃 Thử Halloween']]){const button=document.createElement('button');button.textContent=label;button.onclick=()=>model.startSeason(season,username());seasonButtons.appendChild(button)}
 const cycle=['sun','rain','rainbow','mist'];section.querySelector('#events12-rain').onclick=()=>model.setWeather(cycle[(cycle.indexOf(model.weather)+1)%cycle.length]);
 let lastUi=0,lastWeather='';
 function handle(type,user,payload){if(type==='chat'){const cmd=typeof payload==='string'?payload:payload?.text||'';model.command(user,cmd)}}
 function render(now,dt,paused=false){
  if(!paused)model.tick();const s=model.snapshot(),t=now*.001;
  for(let i=0;i<boatRoots.length;i++){const o=boatRoots[i];o.visible=s.mini?.kind==='boat';if(o.visible){const progress=1-s.mini.timeLeft/75000;const match=window.__catVillageGames21?.round;const paddles=match?.type==='boat'?[...match.participants.values()].filter(p=>p.choice===i+1).reduce((sum,p)=>sum+p.score,0):0;o.position.set(6.1+(i-1.5)*.62+.15*Math.sin(t+i),.2+.035*Math.sin(t*4+i),6.5-2.2*progress*(.85+Math.min(1.1,paddles*.025)));o.rotation.y=.12*Math.sin(t*2+i)}}
  const fishing=s.mini?.kind==='fishing';rod.visible=float.visible=fish.visible=fishing;if(fishing){rod.rotation.z=.25+Math.sin(t*2)*.12;float.position.y=.33+Math.sin(t*4)*.11;fish.position.y=.3+.25*Math.max(0,Math.sin(t*2))}
  const picking=s.mini?.kind==='flowers';for(let i=0;i<flowerHeads.length;i++){const o=flowerHeads[i];o.visible=picking;if(picking)o.scale.setScalar(.16+.04*Math.sin(t*3+i))}
  chest.visible=s.chestActive;if(chest.visible){chest.rotation.y=Math.sin(t*3)*.1;lid.rotation.x=Math.sin(t*7)*.3-.35;chest.position.y=.25+Math.sin(t*4)*.06}
  for(let i=0;i<lanterns.length;i++){const o=lanterns[i];o.visible=s.festivalActive;if(o.visible)o.position.y=2.2+.22*Math.sin(t*1.6+i)}
  for(let i=0;i<seasonalProps.length;i++){const o=seasonalProps[i];o.visible=s.festivalActive&&s.season!=='mid_autumn';if(o.visible){o.position.y=.4+.14*Math.sin(t*2+i);o.material=s.season==='noel'?(i%2?c.cream:c.leaf):s.season==='halloween'?(i%2?c.gold:c.purple):(i%2?c.gold:c.red)}}
  lion.visible=s.festivalActive&&(s.season==='mid_autumn'||s.season==='tet');if(lion.visible){lion.position.set(Math.sin(t*1.1)*1.2,.1+.2*Math.abs(Math.sin(t*4)),Math.cos(t*1.1)*1.1);lion.rotation.y=t*1.3}
  const rain=s.weather==='rain';
  if(rain&&!sheltered){sheltered=true;for(let i=0;i<cats.length;i++){const cat=cats[i];const home=rainShelter[i%rainShelter.length];cat.zone=[home[0],home[1],.8,.7];cat.target.set(home[0],0,home[1]);cat.waiting=0}}
  if(!rain&&sheltered){sheltered=false;for(let i=0;i<cats.length;i++){cats[i].zone=originalZones[i];cats[i].waiting=0}}
  if(s.weather==='sun'&&Math.floor(t*2)%18===0){for(const cat of cats)if(cat.job==='rest')cat.waiting=Math.max(cat.waiting,.8)}
  for(let i=0;i<ripples.length;i++){const r=ripples[i];r.visible=rain;r.scale.setScalar(.7+(t*1.2+i*.25)%2.2);r.material.opacity=.33+.1*Math.sin(t+i)}
  for(let i=0;i<raindrops.length;i++){const o=raindrops[i];o.visible=rain;if(rain){const p=(i*13.7+now*.019)%48;o.position.set(-10+(i*13.3)%20,4-p*.12,-10+(i*8.93)%20)}}mist.visible=s.weather==='mist';rainbow.visible=s.weather==='rainbow';if(s.weather!==lastWeather){lastWeather=s.weather;for(const cat of cats){if(rain)cat.waiting=Math.max(cat.waiting,1.5)}}
  if(now>noticeUntil)notice.classList.remove('show');
  if(now-lastUi>500){lastUi=now;hud.textContent=s.mini?'🎮 '+({boat:'Đua thuyền',fishing:'Câu cá',flowers:'Hái hoa',cooking:'Nấu ăn'})[s.mini.kind]+' '+timer(s.mini.timeLeft):'🎮 Mini-game '+timer(s.nextMini);hud.textContent+=' · 🎁 '+timer(s.nextChest);
   section.querySelector('#events12-status').textContent=s.mini?'🎮 '+s.mini.kind+' · '+timer(s.mini.timeLeft)+' · '+s.mini.count+' người tham gia':'🎮 Sự kiện sau '+timer(s.nextMini)+' · Rương sau '+timer(s.nextChest);
   section.querySelector('#events12-weather').textContent='🌦️ Thời tiết: '+s.weather+' · '+timer(s.nextWeather)+' · 🐟 '+s.totalFish+' cá · 🌼 '+s.totalFlowers+' hoa';
  }
 }
 return {model,handle,render};
}
