import * as THREE from 'three';
import {Progress12,FLOWERS,FISH,DISHES,DECOR} from './progress12.js';
import {VillageAudio} from './audio12.js';
const mat=x=>new THREE.MeshStandardMaterial({color:x,roughness:.86});
const beam=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(1,8,6),cone=new THREE.ConeGeometry(1,1,5);
const make=(p,g,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o};
const m={brown:mat('#b28a60'),gold:mat('#ffe2a1'),red:mat('#ec8e8f'),green:mat('#7eb77b'),white:mat('#f0efe5'),stone:mat('#a1adb1')};
function decorWorld(world,asset,index){const group=new THREE.Group();world.add(group);const loc=[[-5.5,-1.9],[2.3,-2.4],[-1,4.6],[6.1,-3.2],[-4.2,2.8]];const [x,z]=loc[index%loc.length];group.position.set(x,0,z);
 if(asset.id==='lantern'){make(group,beam,m.brown,0,.9,0,.08,1.8,.08);make(group,sphere,m.red,.08,1.6,0,.27,.34,.26);make(group,cone,m.gold,.08,1.96,0,.3,.23,.3)}
 if(asset.id==='flag'){make(group,beam,m.brown,0,1.1,0,.07,2.2,.07);make(group,beam,m.red,.45,1.75,0,.87,.6,.08)}
 if(asset.id==='bench'){make(group,beam,m.stone,0,.36,0,1.35,.19,.55);for(const dx of [-.5,.5])make(group,beam,m.brown,dx,.17,0,.12,.35,.42);make(group,beam,m.stone,0,.8,-.25,1.35,.75,.13)}
 return group}
const sanitize=s=>String(s||'Khách').replace(/[<>]/g,'').slice(0,30);
export function mountProgress12({world,cats,screen,announce,burst,username,onLevelUp=()=>{}}){
 const panel=document.querySelector('.panel'),section=document.createElement('section');section.className='progress12-panel';section.innerHTML='<h3>🏡 V1.2-3 — Cấp làng & bộ sưu tập</h3><p id="p12-level">Lv1/10</p><div class="p12-meter"><div id="p12-levelbar"></div></div><p id="p12-stats"></p><details open><summary>📚 Bộ sưu tập (hoa/cá/món)</summary><div id="p12-collections"></div></details><p id="p12-achievements">🏅 Chưa mở thành tựu</p><h3>🪑 Mua trang trí bằng điểm làng</h3><div class="progress12-buttons" id="p12-decor"></div><div class="progress12-buttons"><button id="p12-sound">🔇 Bật nhạc + SFX</button><button id="p12-photo">📸 Lưu ảnh bằng bảng V1.2-1</button></div><p>🔊 Nhạc nền gốc phát bằng Web Audio; cần bật thủ công. Không thu thập dữ liệu TikTok.</p>';
 panel.appendChild(section);
 const banner=document.createElement('div');banner.className='p12-banner';screen.appendChild(banner);let bannerUntil=0;
 const caption=document.createElement('div');caption.className='p12-viral';screen.appendChild(caption);let clipUntil=0,clipText='';
 const faces=[];for(let i=0;i<cats.length;i++){const group=cats[i]?.group;if(!group||cats[i]?.visualRig)continue; /* new rig owns facial expressions */ const face=new THREE.Group();face.position.set(0,.8,.52);group.add(face);const eyes=[];for(const x of [-.14,.14])eyes.push(make(face,sphere,mat('#233b3d'),x,0,0,.052,.055,.025));const mouth=make(face,beam,mat('#765a56'),0,-.14,.01,.09,.02,.02);faces.push({face,eyes,mouth,i})}
 const audio=new VillageAudio();
 const model=new Progress12({storage:localStorage,onEffect:e=>{
  if(e.type==='level_up'){onLevelUp(e);popup('🏡 LÀNG LÊN CẤP '+e.level+'! Nhờ '+sanitize(e.by));burst(0,0,'🎊',22);audio.sfx('achievement')}
  if(e.type==='collection'){popup('📖 SƯU TẦM: '+e.name+' · '+sanitize(e.by));burst(0,0,'✨',10);audio.sfx('flower')}
  if(e.type==='achievement'){popup('🏅 '+e.label+'! Cảm ơn '+sanitize(e.by));burst(0,0,'⭐',18);audio.sfx('achievement')}
  if(e.type==='decor_bought'){decorWorld(world,e,model.data.decor.length-1);popup('🏡 '+e.name+' · Tặng bởi '+sanitize(e.by));audio.sfx('bell')}
 }});
 for(const [i,d] of model.data.decor.entries())decorWorld(world,d,i);
 function popup(message){banner.textContent=message;bannerUntil=performance.now()+4200;banner.classList.add('show');announce(message)}
 function viral(message){caption.textContent=message;clipText=message;clipUntil=performance.now()+15000;caption.classList.add('show');audio.sfx('bell')}
 const assets=document.createElement('p');assets.id='p12-assets';assets.className='p12-assets';section.appendChild(assets);
 const shops=section.querySelector('#p12-decor');for(const d of DECOR){const b=document.createElement('button');b.textContent=d.icon+' '+d.name+' ('+d.price+'đ)';b.onclick=()=>{if(!model.buy(d.id,username()))popup('⏳ Chưa đủ điểm làng để mua '+d.name)};shops.appendChild(b)}
 section.querySelector('#p12-sound').onclick=async()=>{const on=await audio.toggle();section.querySelector('#p12-sound').textContent=on?'🔊 Tắt âm thanh':'🔇 Bật nhạc + SFX';if(on)audio.sfx('bell')};
 section.querySelector('#p12-photo').onclick=()=>document.querySelector('#v12-photo-save')?.click();
 const collage=section.querySelector('#p12-collections');
 const lists=[['flower',FLOWERS,'🌸'],['fish',FISH,'🐟'],['dish',DISHES,'🍰']];
 const counters={flower:0,fish:0,dish:0};
 function renderCollections(){collage.replaceChildren();for(const [category,items,icon] of lists){const details=document.createElement('details');const summary=document.createElement('summary');const found=model.data.collections[category];summary.textContent=icon+' '+found.length+'/'+items.length;details.appendChild(summary);const grid=document.createElement('div');grid.className='p12-grid';for(let i=0;i<items.length;i++){const entry=document.createElement('span');entry.textContent=found.includes(i)?icon+' '+items[i]:'🔒 ?';entry.className=found.includes(i)?'unlocked':'';grid.appendChild(entry)}details.appendChild(grid);collage.appendChild(details)}}
 let lastUi=0,lastCollectionSignature='';
 function interaction(type,name,payload){
  const text=typeof payload==='string'?payload:payload?.text||'';
  if(type==='chat'){model.activity('chat',name,1);if(/^!an\b/i.test(text))model.activity('cook',name)}
  if(type==='like')model.activity('like',name,typeof payload==='number'?payload:payload?.count||1);
  if(type==='follow')model.activity('follow',name);
  if(type==='gift_rose'){model.activity('flower',name,Math.max(1,Math.min(100,typeof payload==='number'?payload:payload?.count||1)));audio.sfx('gift');audio.speak(name,'đã tặng hoa cho làng mèo')}
  if(type==='gift_food'){model.activity('fish',name,1);model.activity('cook',name);audio.sfx('gift');audio.speak(name,'đã mang cá đến làng')}
  if(type==='gift_super'||type==='gift_tractor'){model.activity('cook',name);audio.sfx('gift');audio.speak(name,'đã tặng quà cho làng')}
  if(type==='chat'&&/^!chup\b/i.test(text))viral('📸 Khoảnh khắc đáng yêu cùng '+sanitize(name));
 }
 function external(e){
  if(e.type==='fish_caught'){model.activity('fish',e.name);audio.sfx('water')}
  if(e.type==='flower_picked'){model.activity('flower',e.name);audio.sfx('flower')}
  if(e.type==='chest_open'){model.activity('harvest','Cả làng',12);viral('🎁 Rương bí ẩn: '+e.prize)}
  if(e.type==='mid_autumn'){model.activity('cook',e.name);viral('🏮 Đêm Trung Thu của Làng Mèo!')}
  if(e.type==='mini_end')viral('🏆 '+e.winner+' giành chiến thắng '+e.detail);
  if(e.type==='weather'&&e.kind==='rain')audio.sfx('water');
  if(e.type==='level_up')audio.sfx('achievement');
 }
 function highlight(type,e){if(type==='golden')viral('🌟 Mèo Vàng hiếm xuất hiện lần đầu trong ngày!');if(type==='race_end')viral('🏁 Mèo số '+e.winner+' về đích!');if(type==='jar_complete')viral('🎊 Làng hoàn thành mục tiêu cộng đồng!')}
 function render(t,dt,hour,wellbeing){
  if(audio.enabled)audio.update(hour,t);
  const s=wellbeing?.stats||{hunger:80,joy:80,safety:80};
  for(const f of faces){const low=s.hunger<30||s.joy<30||s.safety<30;const sleeping=hour>=22||hour<5;const sleepy=s.hunger<20||sleeping;const excited=t<bannerUntil;
   const scale=sleepy?.13:low?.66:excited?1.24:1;
   for(const eye of f.eyes)eye.scale.y=.055*scale+Math.sin(t*.002+f.i)*.002;
   f.mouth.scale.x=low?.6:excited?1.4:1;
   f.face.rotation.z=low?-.1:Math.sin(t*.001+f.i)*.025;
  }
  if(t>bannerUntil)banner.classList.remove('show');if(t>clipUntil)caption.classList.remove('show');
  if(t-lastUi>700){lastUi=t;const snapshot=model.snapshot();section.querySelector('#p12-level').textContent='🏡 Lv '+snapshot.level+'/10 · XP '+snapshot.xp+(snapshot.nextLevel?' / '+snapshot.nextLevel:' MAX')+' · 🪙 '+snapshot.coins+' điểm làng';section.querySelector('#p12-levelbar').style.width=snapshot.nextLevel?Math.min(100,snapshot.xp/snapshot.nextLevel*100)+'%':'100%';section.querySelector('#p12-stats').textContent='🌾 '+snapshot.harvest+'/100 · 🐟 '+snapshot.fish+'/50 · 🌸 '+snapshot.flowers+'/200';section.querySelector('#p12-achievements').textContent='🏅 Thành tựu '+snapshot.achievements.length+'/3 · Đồ trang trí '+snapshot.decor.length;const signature=Object.values(snapshot.collections).map(x=>x.length).join('/');if(signature!==lastCollectionSignature){lastCollectionSignature=signature;renderCollections()}assets.textContent='🏷️ Trang trí: '+(snapshot.decor.map(x=>x.name+' — '+sanitize(x.by)).join(' · ')||'chưa có')}
 }
 return {model,audio,interaction,external,highlight,render};
}
