import * as THREE from 'three';
import {VillageGames21,GAME_RULES21} from './games21.js';
const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.85});
const gold=mat('#f6d16b'),rose=mat('#f4a5a5'),wood=mat('#9d704e'),foxCoat=mat('#d9874c'),cream=mat('#fff4d9'),dark=mat('#4c3940');
const cube=new THREE.BoxGeometry(1,1,1),ball=new THREE.SphereGeometry(1,8,6),ring=new THREE.TorusGeometry(1,.12,7,18);
function shape(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
const sec=ms=>String(Math.ceil(Math.max(0,ms)/1000));
const clean=s=>String(s??'Khách').replace(/[<>]/g,'').slice(0,28);
export function mountGames21({world,screen,cats,announce,burst,username,onResult=()=>{},onFocus=()=>{},onRequestStart=()=>false}){
 const g=new THREE.Group();world.add(g);
 // A public game-stage hub stays in the village even when no round is active.
 const stage=shape(g,cube,wood,3,.26,2,3,.38,3);
 const wheel=new THREE.Group();g.add(wheel);wheel.position.set(4.3,1.35,1.7);
 const wheelMesh=new THREE.Mesh(ring,gold);wheelMesh.rotation.y=.2;wheel.add(wheelMesh);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;shape(wheel,ball,i%2?rose:cream,Math.sin(a),Math.cos(a),.1,.22,.22,.14)}
 const flag=shape(g,cube,rose,3,1.85,2,.1,2.6,.1);
 const fox=new THREE.Group();g.add(fox);fox.position.set(-15,.16,4);fox.visible=false;
 shape(fox,ball,foxCoat,0,.47,0,.55,.42,.8);shape(fox,ball,foxCoat,0,.9,.54,.42,.38,.41);
 for(const sx of [-.25,.25]){const ear=shape(fox,ball,foxCoat,sx,1.25,.56,.18,.32,.15);ear.rotation.z=sx}
 for(const sx of [-.16,.16])shape(fox,ball,dark,sx,.98,.88,.056,.06,.035);
 shape(fox,ball,cream,0,.76,.89,.2,.12,.19);
 const board=document.createElement('div');board.className='v21-game-hud';screen.appendChild(board);
 const popup=document.createElement('div');popup.className='v21-game-popup';screen.appendChild(popup);let popupUntil=0;
 const panel=document.querySelector('.panel'),section=document.createElement('section');section.className='v21-games-panel';
 section.innerHTML='<h3>🎮 V2.1 — Chơi thật bằng chat</h3><p>Mọi điểm trong mục này là điểm làng miễn phí, không mua bằng tiền/coins và không quy đổi ra tiền/quà.</p><div id="v21-rules"></div><div id="v21-current"></div><div id="v21-wagers"></div><div class="v21-game-buttons"><button data-kind="cat_race">🏁 Test đua mèo</button><button data-kind="boat">⛵ Test đua thuyền</button><button data-kind="fishing">🎣 Test câu cá</button><button data-kind="flowers">🌼 Test hái hoa</button><button data-kind="cooking">🥐 Test nấu ăn</button><button data-kind="boss">🦊 Test boss cáo</button></div><p>💬 <b>!chon 1–6, !cuoc 1 10, !thuyen 1–4, !cheo, !cau, !giat, !hoa, !nau, !danh, !ruong, !quay, !bang</b></p><div id="v21-leaders"></div><p id="v21-wallet"></p><p id="v21-summary"></p>';
 panel.appendChild(section);
 const pending=[],preselections=new Map();
 const model=new VillageGames21({storage:localStorage,onEvent:e=>{
  if(e.type==='round_start'){flash('🎮 '+({cat_race:'ĐUA MÈO',boat:'ĐUA THUYỀN',fishing:'CÂU CÁ',flowers:'HÁI HOA',cooking:'THI NẤU ĂN',boss:'BOSS CÁO'}[e.kind]||e.kind).toUpperCase());burst(3,2,'🎮',9)}
  if(e.type==='round_end'){flash('🏆 '+(e.winners.join(', ')||'Cả làng')+' · '+e.reason);burst(3,2,'🏆',15);onResult(e);if(pending.length){const next=pending.shift();model.start(next.kind,next.ms)}}
  if(e.type==='reward'){burst(3,2,'⭐',4)}
  if(e.type==='chest_winner'){flash('🎁 '+e.name+' trúng rương bí ẩn: '+e.prize);burst(0,0,'🎁',12)}
  if(e.type==='spin'){flash('🎡 '+e.name+' nhận '+e.prize+' điểm làng');burst(4,2,'✨',12)}
  if(e.type==='fish_result'&&e.rarity!=='THƯỜNG'){flash('🐟 '+e.name+' câu được cá '+e.rarity+' '+e.size+' cm!');burst(8,8,'🐟',8)}
  if(e.type==='action'&&e.action==='attack'){fox.rotation.y+=.2;burst(-15,4,'💥',4)}
  if(e.type==='action'&&e.action==='paddle')burst(15,15,'🌊',3);
  if(e.type==='action'&&e.action==='cook')burst(-4,-10,'🥐',4);
  if(e.type==='action'&&e.action==='flower')burst(-17,19,'🌸',4);
  if(e.type==='action'&&e.action==='catch')burst(8,8,'🐟',4);
 }});
 // Notice function defined after model because emitted callbacks are only called later.
 function flash(s){popup.textContent=s;popup.classList.add('show');popupUntil=performance.now()+4500;announce(s)}
 let lastUpdate=0;
 const actor=()=>username()||'Khách';
 const actionExamples={cat_race:['!chon 1','!cuoc 1 10'],boat:['!thuyen 1','!cheo'],fishing:['!cau','!giat'],flowers:['!hoa'],cooking:['!nau'],boss:['!danh']};
 for(const btn of section.querySelectorAll('[data-kind]')){btn.onclick=()=>{const type=btn.dataset.kind;if(!onRequestStart(type))model.start(type,type==='boss'?90000:70000);const demo=actionExamples[type]||[];const tips=section.querySelector('#v21-rules');tips.textContent='Ví dụ: '+demo.join(' rồi ');onFocus(type==='boss'?'farm':type==='boat'?'harbor':type==='fishing'?'pond':type==='flowers'?'hill':type==='cooking'?'kitchen':'plaza')}}
 const toolBar=document.createElement('div');toolBar.className='v21-game-buttons';
 for(const [label,cmd] of [['🎡 Quay miễn phí','!quay'],['🎁 Vào rương','!ruong'],['🏆 Bảng điểm','!bang']]){const button=document.createElement('button');button.textContent=label;button.onclick=()=>window.handleTikTokEvent('chat',actor(),cmd);toolBar.appendChild(button)}
 section.appendChild(toolBar);
 const playLine=document.createElement('div');playLine.className='v21-game-buttons';const chatBox=document.createElement('input');chatBox.placeholder='Nhập lệnh: !cau, !nau, !danh…';chatBox.setAttribute('aria-label','Lệnh chat thử nghiệm');const send=document.createElement('button');send.textContent='Gửi lệnh';send.onclick=()=>{if(chatBox.value.trim())window.handleTikTokEvent('chat',actor(),chatBox.value.trim())};playLine.append(chatBox,send);section.appendChild(playLine);
 function enqueue(kind,ms){if(model.round){if(pending.length<4&&!pending.some(x=>x.kind===kind))pending.push({kind,ms})}else model.start(kind,ms)}
 function legacyEvent(e){if(!e||!e.type)return;
  if(e.type==='race_choose'){preselections.set(String(e.name||'Khách').slice(0,28),Number(e.choice));if(preselections.size>300)preselections.delete(preselections.keys().next().value)}
  if(e.type==='race_start'){enqueue('cat_race',60000);if(model.round?.type==='cat_race')for(const [name,choice] of preselections)model.command(name,'!chon '+choice)}

  if(e.type==='race_end'){if(model.round?.type==='cat_race')model.finish(e.winner);preselections.clear()}
  if(e.type==='mini_start'&&['boat','fishing','flowers','cooking'].includes(e.kind))enqueue(e.kind,75000);
  if(e.type==='mini_end'&&model.round?.type===e.kind)model.finish();
  if(e.type==='major'&&e.kind==='fox')enqueue('boss',90000);
  if(e.type==='chest_open')model.chest(e.prize);
 }
 function handle(type,user,data){if(type!=='chat')return;const text=typeof data==='string'?data:data?.text||'';model.command(user,text)}
 function render(now,dt){model.tick();const snap=model.snapshot();
  fox.visible=snap.round?.type==='boss';if(fox.visible){fox.position.z=4+Math.sin(now*.0013)*1.15;fox.position.y=.15+Math.abs(Math.sin(now*.004))*.1}
  wheel.rotation.z+=dt*.35;flag.rotation.y=Math.sin(now*.001)*.17;
  if(now>=popupUntil)popup.classList.remove('show');
  if(now-lastUpdate>650){lastUpdate=now;const round=snap.round;
   const title=round?({cat_race:'🐱 ĐUA MÈO',boat:'⛵ ĐUA THUYỀN',fishing:'🎣 CÂU CÁ',flowers:'🌸 HÁI HOA',cooking:'🥐 NẤU ĂN',boss:'🦊 BOSS CÁO'}[round.type]):'🎮 TRÒ CHƠI LÀNG MÈO';
   board.replaceChildren();const heading=document.createElement('strong');heading.textContent=title+(round?' · '+sec(round.timeLeft)+'s':'');board.appendChild(heading);
   const rule=document.createElement('small');rule.textContent=round?round.rules:'!ruong vào rương · !quay nhận điểm · !bang xem Top 10';board.appendChild(rule);
   if(round){const short=document.createElement('div');short.textContent=round.type==='boss'?'🦊 '+round.damage+'/'+round.target+' HP':'👥 '+round.players+' người tham gia';board.appendChild(short);
    if(round.leader.length){const podium=document.createElement('div');podium.className='v21-leaders-line';podium.textContent='🏅 '+round.leader.slice(0,3).map((p,i)=>(i+1)+'. '+clean(p.name).slice(0,12)+' '+p.score).join(' · ');board.appendChild(podium)}}
   section.querySelector('#v21-rules').textContent=round?'📖 LUẬT: '+round.rules:'📖 Chờ trận mới hoặc bấm thử một trò bên dưới.';
   section.querySelector('#v21-current').textContent=round?'⏳ '+sec(round.timeLeft)+' giây · '+round.players+' người chơi':'🌿 Không có vòng thi — làng vẫn hoạt động tự động';
   const wagerBoard=section.querySelector('#v21-wagers');
   if(round?.type==='cat_race'){const bettors=[...model.round.participants.values()].filter(p=>p.stake>0);const sums=[1,2,3,4,5,6].map(id=>'🐱'+id+': '+bettors.filter(p=>p.choice===id).reduce((n,p)=>n+p.stake,0)+'đ');
    wagerBoard.textContent='🎯 BẢNG DỰ ĐOÁN (điểm làng miễn phí) · '+sums.join(' | ')+(bettors.length?' · '+bettors.slice(0,5).map(p=>p.name+' → #'+p.choice+' ('+p.stake+'đ)').join(' · '):' · Chưa ai dự đoán');
   }else wagerBoard.textContent='';
   const top=section.querySelector('#v21-leaders');top.replaceChildren();const h=document.createElement('strong');h.textContent='🏆 TOP 10 ĐIỂM LÀNG';top.appendChild(h);
   const list=document.createElement('ol');for(const u of snap.top){const li=document.createElement('li');li.textContent=clean(u.name)+' — '+u.points+'đ · '+u.wins+' thắng';list.appendChild(li)}top.appendChild(list);
   const u=model.user(actor());section.querySelector('#v21-wallet').textContent='🪙 '+u.name+': '+u.wallet+' điểm dự đoán miễn phí · '+u.points+' điểm thành tích';
   section.querySelector('#v21-summary').textContent='Đã chơi '+snap.totalRounds+' trận · Đuổi cáo '+snap.totalBosses+' lần · Chờ rương '+snap.chestEntries+' người';
  }
 }
 return {model,legacyEvent,handle,render};
}
