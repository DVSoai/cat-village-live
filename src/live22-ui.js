// V2.2 LIVE-first display. The entire playing field lives INSIDE the 9:16 canvas.
// Uses one small Canvas2D draw surface instead of dozens of DOM/game meshes per viewer.
import {VillageLive22,V22_W,V22_H,V22_TERRITORY_MS,V22_RACE_MS,V22_BOSS_MS} from './live22-core.js';
import {readLiveWarView,writeLiveWarView,compactLiveWarStats} from './live22-view.js';
const safe=s=>String(s??'Khách').replace(/[<>\x00-\x1f\x7f]/g,'').slice(0,26);
const ss=time=>{const s=Math.max(0,Math.ceil(time/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const avatars=new Map();
function loadAvatar(url){
 if(!url||!/^https:\/\//i.test(url))return null;
 if(avatars.has(url))return avatars.get(url);
 const image=new Image();const state={image,ready:false};image.referrerPolicy='no-referrer';image.onload=()=>state.ready=true;image.onerror=()=>{state.ready=false};image.src=url;avatars.set(url,state);
 if(avatars.size>80){const oldest=avatars.keys().next().value;avatars.delete(oldest)}return state;
}
function face(ctx,x,y,r,color='#ffe0a7',avatarUrl=''){
 ctx.save();ctx.translate(x,y);
 const a=loadAvatar(avatarUrl);
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=color;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*r*.35,-r*.65);ctx.lineTo(side*r*.7,-r*1.27);ctx.lineTo(side*r*.03,-r*.91);ctx.fill()}
 if(a?.ready){ctx.save();ctx.beginPath();ctx.arc(0,0,r*.86,0,Math.PI*2);ctx.clip();ctx.drawImage(a.image,-r*.86,-r*.86,r*1.72,r*1.72);ctx.restore()}
 else{ctx.fillStyle='#1c3439';ctx.beginPath();ctx.arc(-r*.34,-r*.09,r*.12,0,Math.PI*2);ctx.arc(r*.34,-r*.09,r*.12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d88784';ctx.beginPath();ctx.arc(0,r*.22,r*.11,0,Math.PI*2);ctx.fill()}
 ctx.restore()
}
function text(ctx,str,x,y,{size=18,color='#fff8dd',align='left',weight=800,stroke=true}={}){
 ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';if(stroke){ctx.strokeStyle='#1b2635';ctx.lineWidth=Math.max(2,size*.28);ctx.strokeText(str,x,y)}ctx.fillStyle=color;ctx.fillText(str,x,y);
}
function draw(ctx,snapshot,models,t,hideNames=false,fx={}){
 const {territory,race,boss}=snapshot;ctx.clearRect(0,0,600,640);
 const fill=(color,x,y,w,h,r=0)=>{ctx.fillStyle=color;if(r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}else ctx.fillRect(x,y,w,h)};
 // Split-screen territory claim and a fully animated downhill six-cat race.
 fill('#0d2334eb',8,10,296,430,16);fill('#0d2334ed',312,10,280,430,16);
 text(ctx,'🟠 CAM',28,39,{size:24,color:'#ffb46e'});
 text(ctx,String(territory.cam)+' Ô',155,39,{size:23,color:'#ffe1b5',align:'right'});
 text(ctx,'🔵 XANH',173,39,{size:22,color:'#a2ebff'});
 text(ctx,String(territory.xanh)+' Ô',283,39,{size:22,color:'#b8f3ff',align:'right'});
 const cell=19.1,gap=2.0,x0=14,y0=60;
 for(let y=0;y<V22_H;y++)for(let x=0;x<V22_W;x++){
  const own=territory.grid[y*V22_W+x];
  fill(own===1?'#ef985c':own===2?'#68c7e6':'#497666',x0+x*(cell+gap),y0+y*(cell+gap),cell,cell,3);
  if(own){ctx.globalAlpha=.35;fill(own===1?'#fdd19a':'#cef5ff',x0+x*(cell+gap)+3,y0+y*(cell+gap)+3,cell*.38,cell*.38,2);ctx.globalAlpha=1}
 }
 // Every visible gift marks an actual newly claimed tile, with one kitten-ball for rose.
 if(fx.paint&&t<fx.paint.until&&fx.paint.index>=0){
  const i=fx.paint.index,px=x0+(i%V22_W)*(cell+gap)+cell/2,py=y0+Math.floor(i/V22_W)*(cell+gap)+cell/2;
  ctx.globalAlpha=.42+.5*Math.abs(Math.sin(t*.014));ctx.strokeStyle=fx.paint.team==='cam'?'#fff0ad':'#d2f6ff';
  ctx.lineWidth=4;ctx.beginPath();ctx.arc(px,py,18+Math.abs(Math.sin(t*.012))*13,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
  face(ctx,px,py,11,fx.paint.team==='cam'?'#ffd38a':'#a3e5f8',hideNames?'':fx.paint.avatar);
 }
 if(fx.boss&&t<fx.boss.until){
  const progress=Math.min(1,Math.max(0,1-(fx.boss.until-t)/3800));
  const bx=fx.boss.team==='cam'?45+progress*180:256-progress*180,by=225+Math.sin(t*.008)*26;
  ctx.globalAlpha=.32;ctx.fillStyle=fx.boss.team==='cam'?'#f7a560':'#71c8ed';
  ctx.beginPath();ctx.arc(bx,by,33+Math.sin(t*.018)*4,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  face(ctx,bx,by,30,fx.boss.team==='cam'?'#ffd38a':'#a9eaff',hideNames?'':fx.boss.avatar);
  text(ctx,'🌟 BOSS MÈO',bx,by+39,{size:13,align:'center',color:'#fff0c0'});
 }
 // Animate territory kittens/balls on the grid with source user's identity (not simulated donations).
 const roster=[...models.actors.values()].sort((a,b)=>b.lastSeen-a.lastSeen);const tiles=roster.slice(0,6);
 for(let i=0;i<tiles.length;i++){const a=tiles[i],x=x0+((t*.018+i*35)%12)*(cell+gap),y=y0+((i*2+Math.floor(t*.001))%14)*(cell+gap);
  face(ctx,x,y,8,i%2?'#8cdaed':'#ffc178',hideNames?'':a.avatar);
 }
 text(ctx,'🏁 ĐUA MÈO · 02:00',330,39,{size:23,color:'#fff6cb'});
 // Six vertical downhill lanes, not a static scoreboard. All racers visibly descend.
 const left=323,top=69,trackHeight=327,lane=42.5;
 for(let i=0;i<6;i++){
  const x=left+i*lane,center=x+lane/2;
  fill(i%2?'#24485b':'#335166',x,top,lane-2,350,6);
  text(ctx,'#'+(i+1),center,top+13,{size:14,align:'center'});
  // Cobblestones / bananas slow a cat when its progress reaches the obstacle.
  for(const v of race.obstacles){const k=top+23+v*trackHeight;
   fill('#c4bc98',x+3,k,8,7,2);fill('#ffc86a',center+5,k-2,13,10,4);
  }
  const p=race.positions[i],y=top+31+Math.min(.96,p)*trackHeight;
  const selected=race.choiceNames?.[i]||[];
  const runner=roster.find(a=>selected.includes(a.name));
  face(ctx,center+Math.sin(t*.007+i)*3,y,14,['#f1b46f','#c1c3ce','#fff1dd','#a19a99','#e8b28e','#d9c6f5'][i],hideNames?'':runner?.avatar||'');
  text(ctx,Math.round(p*100)+'%',center,top+337,{size:11,align:'center',color:'#fff1b6'});
 }
 fill('#f7e2b1',left,top+321,lane*6-2,4,2);
 text(ctx,'🏁 ĐÍCH',left+lane*3,top+313,{size:15,align:'center',color:'#fff4c2'});
 fill('#324e43e9',9,451,582,179,14);
 text(ctx,'🐾 MÈO CON NGƯỜI XEM TRONG LÀNG',23,471,{size:20,color:'#fff1cb'});
 text(ctx,'Đang hiện: '+Math.min(roster.length,14)+' / '+snapshot.actors+' bạn',576,471,{size:13,align:'right',color:'#bdf8e9'});
 // The visible set rotates: maximum 14 at once, all identities maintained in model.
 const offset=roster.length>14?Math.floor(t/7000)%roster.length:0;
 for(let i=0;i<Math.min(14,roster.length);i++){
  const a=roster[(i+offset)%roster.length],col=i%7,row=Math.floor(i/7);
  const x=51+col*80,y=507+row*66;
  const hop=snapshot.time<a.jumpUntil?Math.abs(Math.sin(t*.014+i))*15:0;
  face(ctx,x+Math.sin(t*.001+i)*4,y-hop,16,['#f0bd86','#d3d3e0','#f2e6ce','#e5abb3'][i%4],hideNames?'':a.avatar);
  if(!hideNames)text(ctx,safe(a.name).slice(0,11),x,y+23,{size:12,align:'center'});
 }
 if(!roster.length)text(ctx,'💬 Bình luận bất kỳ để có mèo mang tên bạn!',300,550,{size:20,align:'center',color:'#ffebb6'});
 // Static rules are in DOM, not Canvas, so they're accessible to screen readers.
}
export function mountLive22({screen,username,announce=()=>{},burst=()=>{},storage=localStorage,getOperator=()=>null}){
 screen.classList.add('v22-active');const root=document.createElement('div');root.className='v22-layer';root.setAttribute('aria-label','V2.2 — Sân chơi LIVE với đất đội Cam Xanh, đua mèo, boss cáo và mèo con người xem');screen.appendChild(root);
 root.innerHTML='<div class="v22-toolbar"><div class="v22-compact"><button type="button" class="v22-compact-open" id="v22-compact-open" title="Mở toàn bộ LIVE WAR" aria-label="Mở rộng bảng LIVE WAR" aria-expanded="false">🎮 LIVE WAR <span aria-hidden="true">▣</span></button><span id="v22-compact-hp">🦊 400/400 HP</span><span id="v22-compact-race">🏁 02:00</span><span id="v22-compact-teams">🟠 14 · 🔵 14</span><span id="v22-compact-top">🏆 Chưa có người chơi</span><button type="button" id="v22-compact-hide" title="Ẩn thanh LIVE WAR" aria-label="Ẩn hoàn toàn LIVE WAR">×</button></div><div class="v22-expanded-actions"><span>🎮 LIVE WAR</span><button type="button" id="v22-minimize" aria-label="Thu gọn bảng LIVE WAR" title="Thu gọn">▁ Thu gọn</button><button type="button" id="v22-hide" aria-label="Đóng bảng LIVE WAR" title="Đóng bảng LIVE WAR">×</button></div><button type="button" id="v22-reopen" class="v22-reopen" aria-label="Mở lại bảng LIVE WAR">🎮 LIVE WAR</button></div><div class="v22-top"><div class="v22-brand">🐱 LÀNG MÈO · LIVE WAR</div><div class="v22-boss"><span id="v22-boss-title">🦊 BOSS CÁO · !danh</span><span id="v22-boss-count">400/400 HP</span><div class="v22-hp"><i id="v22-hp-fill"></i></div></div><div class="v22-timers"><b id="v22-territory-time">🟠🔵 02:00</b><b id="v22-race-time">🏁 02:00</b><b id="v22-boss-time">🦊 05:00</b></div></div><div class="v22-center"><canvas id="v22-stage" width="600" height="640" aria-label="Bản đồ đất hai màu, sáu làn đua mèo và mèo con có tên cùng avatar người xem"></canvas><div class="v22-rule"><strong>🟠 !cam · 🔵 !xanh · !chon 1–6 · !danh</strong><span>💬 Chat chiếm đất · ❤️ Tim giúp mèo nhảy · 🎁 Quà tăng tốc</span></div></div><div class="v22-chatbar"><div id="v22-miu" class="v22-miu">🎙️ Miu: Chào mừng! Gõ gì cũng có mèo của bạn 🐾</div><div id="v22-quiz" class="v22-quiz">🧠 Miu đố vui 5 phút/lần · trả lời bằng chat để nhận điểm</div><div class="v22-top3" id="v22-top3">🏆 TOP 3 · Đang chờ người chơi</div></div><div id="v22-toast" class="v22-toast" aria-live="polite"></div>';
 const model=new VillageLive22({storage,onEffect:e=>notifyEvent(e)});
 let view=readLiveWarView(storage);
 const expandButton=root.querySelector('#v22-compact-open');
 function setView(next){view=writeLiveWarView(storage,next);root.dataset.view=view;expandButton.setAttribute('aria-expanded',String(view==='expanded'));root.setAttribute('aria-label','LIVE WAR — '+(view==='hidden'?'đã ẩn':view==='compact'?'thu gọn':'đang mở rộng'));}
 root.querySelector('#v22-compact-open').onclick=()=>setView('expanded');
 root.querySelector('#v22-compact-hide').onclick=()=>setView('hidden');
 root.querySelector('#v22-minimize').onclick=()=>setView('compact');
 root.querySelector('#v22-hide').onclick=()=>setView('hidden');
 root.querySelector('#v22-reopen').onclick=()=>setView('expanded');
 setView(view);
 const stage=root.querySelector('#v22-stage'),ctx=stage.getContext('2d',{alpha:true});
 const toast=root.querySelector('#v22-toast'),miu=root.querySelector('#v22-miu');
 let toastUntil=0,lastHud=0,lastCanvas=0,lastSpeechAt=0,quizIndex=0,mode='all',lastMark=0;const fx={paint:null,boss:null};
 function popup(s,duration=3200){toast.textContent=s;toast.classList.add('show');toastUntil=performance.now()+duration;announce(s)}
 function speak(message){const operator=getOperator();if(!operator?.voiceEnabled||!('speechSynthesis' in window)||window.speechSynthesis.speaking)return false;
  if(performance.now()-lastSpeechAt<3500)return false;lastSpeechAt=performance.now();
  try{const utter=new SpeechSynthesisUtterance(String(message).slice(0,180));utter.lang='vi-VN';utter.rate=1.05;window.speechSynthesis.speak(utter);return true}catch{return false}}
 function miuSay(message,read=false){miu.textContent='🎙️ Miu: '+String(message).slice(0,125);if(read)speak(message)}
 const cannedAnswers=[
  'Cảm ơn bạn đến với làng mèo, chúng mình đang thi chiếm đất!',
  'Mèo Mít đang trồng rau, Mơ đang câu cá. Bạn chọn đội nào?',
  'Thử gõ !cam hoặc !xanh để tham gia chiếm đất nhé!',
  'Muốn cứu làng, gõ !danh. Mèo nào cũng có thể giúp!',
  'Mình là Miu, hôm nay làng vui vì có bạn ghé thăm!'
 ];
 function notifyEvent(e){
  if(e.type==='paint'){const u=model.user(e.name);fx.paint={index:e.index,team:e.team,name:e.name,avatar:u.avatar,until:performance.now()+1700}}

  if(e.type==='kitten_join'){popup('🐱 '+e.name+' đã có mèo con trong làng!');burst(0,0,'🐱',6)}
  if(e.type==='team'&&e.explicit){popup((e.team==='cam'?'🟠 ĐỘI CAM':'🔵 ĐỘI XANH')+' · '+e.name+' CHIẾM ĐẤT!',3000)}
  if(e.type==='follow_welcome'){popup('🎉 CHÀO MỪNG '+e.name+' FOLLOW LÀNG MÈO!',3800);miuSay('Miu chào '+e.name+' đến với làng mèo!',true)}
  if(e.type==='gift_burst'){if(e.kind==='boss'){const u=model.user(e.name);fx.boss={team:u.team||'cam',avatar:u.avatar,until:performance.now()+3800}}popup('🎁 '+e.name+' · '+(e.kind==='rose'?'🌹 HOA HỒNG':e.kind==='boss'?'🌟 QUÀ LỚN':'🐟 QUÀ')+' · ĐẤT + TỐC + SÁT THƯƠNG',3000);burst(0,0,e.kind==='rose'?'🌹':'⚡',14)}
  if(e.type==='territory_winner'){const label=e.winner==='cam'?'🟠 ĐỘI CAM':e.winner==='xanh'?'🔵 ĐỘI XANH':'🤝 HÒA';popup('🏆 '+label+' CHIẾN THẮNG! '+e.cam+' : '+e.xanh,5800);burst(0,0,'🎊',20)}
  if(e.type==='race_winner'){popup('🏁 MÈO '+e.winner+' THẮNG! '+(e.names.join(', ')||'Chưa có người chọn đúng'),5500);burst(0,0,'🏆',20);miuSay('Chúc mừng '+(e.names[0]||'mèo số '+e.winner)+' chiến thắng!',true)}
  if(e.type==='boss_defeated'){popup('🐟🌧️ CÁO BỊ ĐUỔI! MƯA CÁ VÀ RƯƠNG CHO CẢ PHÒNG!',6500);burst(0,0,'🐟',45);window.__catVillageEvents12?.chest?.();miuSay('Cảm ơn cả phòng! Chúng ta đã cứu làng và nhận rương!',true)}
  if(e.type==='quiz_start'){miuSay('CÂU ĐỐ: '+e.q,true);popup('🧠 MIU ĐỐ: '+e.q,5500)}
  if(e.type==='quiz_winner'){popup('🏅 '+e.name+' TRẢ LỜI ĐÚNG! +45 ĐIỂM!',5000);miuSay('Giỏi quá '+e.name+'! Đáp án là '+e.answer,true)}
  if(e.type==='miu_chat')miuSay(e.name+' ơi! '+cannedAnswers[(quizIndex++)%cannedAnswers.length],true);
  if(e.type==='race_banana')popup('🍌 '+e.name+' ĐẶT CHUỐI! MÈO '+e.cat+' BỊ TRƯỢT!',2900);
  if(e.type==='race_boost')popup('⚡ '+e.name+' TĂNG TỐC MÈO '+e.cat+'!',2900);
 }
 // Host-only QA controls; the LIVE canvas remains identical for viewers.
 const panel=document.querySelector('.panel'),qa=document.createElement('details');qa.className='v22-qa';qa.innerHTML='<summary>📺 V2.2 — Thử HIỆU ỨNG ngay trong khung 9:16</summary><p>Những nút này phát sự kiện giả lập qua đúng đường xử lý LIVE; nội dung thực phải nhìn thấy trên sân chơi ở bên trái.</p><div class="v22-qa-grid"><button data-v22="chat">💬 Có mèo con</button><button data-v22="like">❤️ Mèo nhảy</button><button data-v22="follow">👋 Chào follow</button><button data-v22="team">🟠🔵 Chiếm đất</button><button data-v22="rose">🌹 Bóng chiếm đất</button><button data-v22="large">🌟 Boss mèo</button><button data-v22="race">🏁 Đua mèo</button><button data-v22="banana">🍌 Chuối</button><button data-v22="boss">🦊 Đánh cáo</button><button data-v22="quiz">🧠 Câu đố Miu</button></div>';panel.appendChild(qa);
 qa.querySelectorAll('[data-v22]').forEach(b=>b.onclick=()=>{const who=username()||'DevDemo';const type=b.dataset.v22,api=window.handleTikTokEvent;
  if(type==='chat')api('chat',who,'Xin chào Làng Mèo!');
  if(type==='like')api('like',who,100);
  if(type==='follow')api('follow',who);
  if(type==='team'){api('chat',who,'!xanh');api('chat',who,'Mình chọn đội Xanh!')}
  if(type==='rose')api('gift_rose',who,{coins:1,count:1});
  if(type==='large')api('gift_super',who,{coins:250,count:1});
  if(type==='race')api('chat',who,'!chon 1');
  if(type==='banana')api('chat',who,'!banana');
  if(type==='boss')api('chat',who,'!danh');
  if(type==='quiz')model.startQuiz();
 });
 function handle(type,name,data){model.interact(type,name,data)}
 function render(now,dt){
  const elapsed=now-lastMark;lastMark=now;
  if(!getOperator()?.paused)model.tick(Math.min(120,Math.max(0,elapsed)));
  if(now>toastUntil)toast.classList.remove('show');
  if(now-lastHud>220){lastHud=now;const s=model.snapshot(),hp=s.boss.hp/s.boss.max;
   const compact=compactLiveWarStats(s,{hideNames:getOperator()?.hideNames});
   root.querySelector('#v22-compact-hp').textContent='🦊 '+compact.hp+'/'+compact.max+' HP';
   root.querySelector('#v22-compact-race').textContent='🏁 '+compact.raceTime;
   root.querySelector('#v22-compact-teams').textContent='🟠 '+compact.cam+' · 🔵 '+compact.xanh;
   root.querySelector('#v22-compact-top').textContent='🏆 '+compact.leader;
   root.querySelector('#v22-boss-count').textContent=s.boss.hp+'/'+s.boss.max+' HP';
   root.querySelector('#v22-hp-fill').style.width=(hp*100).toFixed(1)+'%';
   root.querySelector('#v22-territory-time').textContent='🟠🔵 '+ss(s.territory.end-s.time);
   root.querySelector('#v22-race-time').textContent='🏁 '+ss(s.race.end-s.time);
   root.querySelector('#v22-boss-time').textContent='🦊 '+ss(s.boss.end-s.time);
   const quiz=s.quiz.question;
   root.querySelector('#v22-quiz').textContent=quiz?('🧠 '+quiz.q+' · '+ss(s.quiz.until-s.time)+(s.quiz.answerTaken?' · ĐÃ CÓ NGƯỜI ĐÚNG':' · TRẢ LỜI NGAY')):'🧠 MIU ĐỐ SAU '+ss(s.quiz.nextAt-s.time)+' · Gõ đáp án miễn phí';
   root.querySelector('#v22-top3').textContent='🏆 TOP 3 · '+(s.top.map((u,i)=>(i+1)+'. '+u.name+' '+u.score+'đ').join('  •  ')||'Bình luận để lên bảng!');
  }
  if(view==='expanded'&&ctx&&now-lastCanvas>41){lastCanvas=now;draw(ctx,model.snapshot(),model,now,getOperator()?.hideNames,fx)}
 }
 return {model,handle,render,root,qa,miuSay,setView,get view(){return view}};
}
