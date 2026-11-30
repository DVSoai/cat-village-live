// V2.1 community games: free, non-transferable village points only.
// No purchases, no cash-out, no TikTok coins or paid-gift wagering.
export const GAME_TYPES21=['cat_race','boat','fishing','flowers','cooking','boss'];
export const GAME_RULES21={
 cat_race:'!chon 1-6 chọn mèo · !cuoc 1-6 5-50 dự đoán bằng điểm làng miễn phí; đoán đúng nhận 2× điểm đã dùng',
 boat:'!thuyen 1-4 chọn thuyền · !cheo để tăng tốc; đội chèo nhiều nhất thắng',
 fishing:'!cau thả cần, !giat kéo cá · cá hiếm được nhiều điểm; cá lớn nhất thắng',
 flowers:'!hoa hái hoa · mỗi lần +1 đến +5 điểm; nhiều điểm nhất thắng',
 cooking:'!nau nướng món · chất lượng 1-5 sao; tổng sao cao nhất thắng',
 boss:'!danh giúp cả làng đuổi cáo · đủ 100 sát thương cùng thắng, nhận quà chung'
};
const safe=s=>String(s??'Khách').normalize('NFKC').replace(/[<>\x00-\x1f\x7f]/g,'').trim().slice(0,28)||'Khách';
const clip=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(+v)?+v:a));
const initial=()=>({version:21,users:{},matches:[],totalRounds:0,totalBosses:0});
const limit=300;
export class VillageGames21 {
 constructor({now=()=>Date.now(),random=Math.random,storage=null,onEvent=()=>{}}={}){this.now=now;this.random=random;this.storage=storage;this.onEvent=onEvent;
  let saved;try{saved=JSON.parse(storage?.getItem('catVillageGames21')||'null')}catch{}
  this.data={...initial(),...(saved&&typeof saved==='object'?saved:{})};this.data.users=Object.assign(Object.create(null),this.data.users&&typeof this.data.users==='object'?this.data.users:{});this.data.matches=Array.isArray(this.data.matches)?this.data.matches.slice(-20):[];
  this.round=null;this.cooldowns=new Map();this.chestEntries=new Set();this.nextSpin=new Map();this.lastDisplay='';this.save();}
 emit(type,data={}){this.onEvent({...data,type})}
 save(){try{this.storage?.setItem('catVillageGames21',JSON.stringify(this.data))}catch{}}
 user(name){const label=safe(name),key=label.toLowerCase();let u=Object.hasOwn(this.data.users,key)?this.data.users[key]:null;if(!u){const entries=Object.entries(this.data.users);if(entries.length>=1000){const weakest=entries.sort((a,b)=>a[1].points-b[1].points||a[1].lastActivity-b[1].lastActivity)[0];if(weakest)delete this.data.users[weakest[0]]}
  u={name:label,wallet:100,points:0,wins:0,fishRare:0,flowers:0,cooked:0,boatWins:0,catWins:0,bossWins:0,spinAt:0,lastActivity:this.now()};this.data.users[key]=u}return u}
 award(name,amount,reason){const user=this.user(name),n=Math.floor(clip(amount,0,500));user.wallet=Math.min(3000,user.wallet+n);user.points+=n;user.lastActivity=this.now();this.emit('reward',{name:user.name,amount:n,reason});this.save();return n}
 start(type,durationMs=70000){if(!GAME_TYPES21.includes(type))return false;if(this.round)this.finish();
  this.round={type,until:this.now()+durationMs,started:this.now(),participants:new Map(),damage:0,target:100};
  this.emit('round_start',{kind:type,rules:GAME_RULES21[type],until:this.round.until});return true}
 participant(name){const u=this.user(name);const r=this.round;if(!r)return null;const key=u.name.toLowerCase();let p=r.participants.get(key);if(!p){if(r.participants.size>=limit)return null;p={name:u.name,score:0,choice:0,stake:0,cast:false,fishSize:0,rarity:null,actions:0};r.participants.set(key,p)}return p}
 command(name,text){const user=safe(name),cmd=String(text||'').trim().toLowerCase();if(!cmd.startsWith('!'))return null;
  if(cmd==='!bang'){this.emit('leaderboard',{top:this.top()});return 'leaderboard'}
  if(cmd==='!ruong'){this.chestEntries.add(user);if(this.chestEntries.size>limit)this.chestEntries.delete(this.chestEntries.values().next().value);this.emit('chest_join',{name:user,count:this.chestEntries.size});return 'chest'}
  if(cmd==='!quay'){const u=this.user(user);if(u.spinAt&&this.now()-u.spinAt<600000){this.emit('spin_wait',{name:user,ms:600000-(this.now()-u.spinAt)});return 'spin_wait'}u.spinAt=this.now();const prize=[5,10,15,20,40,75][Math.floor(clip(this.random(),0,.9999)*6)];this.award(user,prize,'vòng quay miễn phí');this.emit('spin',{name:user,prize});return 'spin'}
  if(!this.round)return null;
  const r=this.round,kind=r.type;
  const valid={cat_race:/^!(?:chon [1-6]|cuoc [1-6] [0-9]{1,3})$/,boat:/^!(?:thuyen [1-4]|cheo)$/,fishing:/^!(?:cau|giat)$/,flowers:/^!(?:hoa|hai)$/,cooking:/^!nau$/,boss:/^!danh$/};
  if(!valid[kind]?.test(cmd))return null;
  const key=user.toLowerCase(),now=this.now(),last=this.cooldowns.get(key)||0;
  if(now-last<650)return 'cooldown';
  const choice=cmd.match(/^!(?:chon|thuyen)\s+([1-6])$/);
  const bet=cmd.match(/^!cuoc\s+([1-6])\s+(\d{1,3})$/);
  const allowed=(c,n)=>c>=1&&c<=n;
  let action=null;const p=this.participant(user);if(!p)return null;
  if(kind==='cat_race'&&choice?.[0].startsWith('!chon')&&allowed(+choice[1],6)){p.choice=+choice[1];action='choice'}
  if(kind==='cat_race'&&bet&&allowed(+bet[1],6)){const stake=clip(Number(bet[2]),5,50);const u=this.user(user);if(!p.stake&&u.wallet>=stake){u.wallet-=stake;p.stake=stake;p.choice=+bet[1];action='prediction'}else this.emit('wager_invalid',{name:user})}
  if(kind==='boat'&&choice?.[0].startsWith('!thuyen')&&allowed(+choice[1],4)){p.choice=+choice[1];action='choice'}
  if(kind==='boat'&&cmd==='!cheo'){if(!p.choice)p.choice=1;p.score+=1+Math.floor(clip(this.random(),0,.999)*3);action='paddle'}
  if(kind==='fishing'&&cmd==='!cau'&&!p.cast){p.cast=true;action='cast'}
  if(kind==='fishing'&&cmd==='!giat'&&p.cast){p.cast=false;const luck=clip(this.random(),0,.9999);const rarity=luck>.95?'HUYỀN THOẠI':luck>.75?'HIẾM':'THƯỜNG';const size=10+Math.floor(luck*90);const score=rarity==='HUYỀN THOẠI'?35:rarity==='HIẾM'?15:5;p.score+=score;p.fishSize=Math.max(p.fishSize,size);p.rarity=rarity;if(rarity!=='THƯỜNG')this.user(user).fishRare++;action='catch';this.emit('fish_result',{name:user,rarity,size,score})}
  if(kind==='flowers'&&['!hoa','!hai'].includes(cmd)){const count=1+Math.floor(clip(this.random(),0,.9999)*5);p.score+=count;this.user(user).flowers+=count;action='flower'}
  if(kind==='cooking'&&cmd==='!nau'){const stars=1+Math.floor(clip(this.random(),0,.9999)*5);p.score+=stars;this.user(user).cooked++;action='cook'}
  if(kind==='boss'&&cmd==='!danh'){const hit=5+Math.floor(clip(this.random(),0,.9999)*11);p.score+=hit;r.damage+=hit;action='attack';if(r.damage>=r.target)this.finish()}
  if(action){p.actions++;this.cooldowns.set(key,now);if(this.cooldowns.size>1200)this.cooldowns.delete(this.cooldowns.keys().next().value);this.emit('action',{name:user,type:kind,action,score:p.score,choice:p.choice,damage:r.damage,stake:p.stake});this.save()}
  return action;
 }
 finish(externalWinner=0){const r=this.round;if(!r)return null;this.round=null;const players=[...r.participants.values()];let winners=[],reason='';
  if(r.type==='cat_race'){const selected=externalWinner>=1&&externalWinner<=6?externalWinner:1;winners=players.filter(x=>x.choice===selected);for(const p of winners){const amount=p.stake?2*p.stake:25;this.award(p.name,amount,'đoán đúng mèo '+selected);this.user(p.name).catWins++;this.user(p.name).wins++}reason='Mèo số '+selected+' về đích'}
  else if(r.type==='boat'){const byBoat=[1,2,3,4].map(id=>({id,score:players.filter(p=>p.choice===id).reduce((sum,p)=>sum+p.score,0)}));byBoat.sort((a,b)=>b.score-a.score||a.id-b.id);const winningBoat=byBoat[0].score?byBoat[0].id:1;winners=players.filter(p=>p.choice===winningBoat&&p.score>0);reason='Thuyền '+winningBoat+' thắng với '+byBoat[0].score+' lượt chèo';for(const p of winners){this.award(p.name,30+p.score*2,'đua thuyền');this.user(p.name).boatWins++;this.user(p.name).wins++}}
  else if(r.type==='boss'){const success=r.damage>=r.target;winners=success?players:[];reason=success?'Đuổi cáo thành công!':'Cáo rút lui, chưa đủ lực!';if(success){this.data.totalBosses++;for(const p of winners){this.award(p.name,20+Math.round(p.score/2),'đánh boss');this.user(p.name).bossWins++;this.user(p.name).wins++}}}
  else{const highest=Math.max(0,...players.map(x=>x.score));winners=highest?players.filter(x=>x.score===highest):[];reason=({fishing:'Cá quý nhất',flowers:'Hái hoa nhiều nhất',cooking:'Đầu bếp nhiều sao nhất'})[r.type]||'Kết quả';for(const p of winners){this.award(p.name,45+Math.min(100,p.score),'quán quân '+r.type);this.user(p.name).wins++}}
  const result={type:r.type,winners:winners.map(x=>x.name),reason,participants:players.length,leader:players.sort((a,b)=>b.score-a.score).slice(0,5).map(x=>({name:x.name,score:x.score})),at:this.now()};
  this.data.totalRounds++;this.data.matches.push(result);this.data.matches=this.data.matches.slice(-20);this.emit('round_end',{...result,kind:result.type});this.save();return result
 }
 chest(prize=''){const entries=[...this.chestEntries];this.chestEntries.clear();if(!entries.length){this.emit('chest_empty',{prize});return null}const winner=entries[Math.floor(clip(this.random(),0,.9999)*entries.length)];this.award(winner,60,'rương bí ẩn: '+prize);this.emit('chest_winner',{name:winner,prize,entries:entries.length});return winner}
 tick(){if(this.round&&this.now()>=this.round.until)return this.finish();return null}
 top(n=10){return Object.values(this.data.users).sort((a,b)=>b.points-a.points).slice(0,n)}
 snapshot(){return {round:this.round?{type:this.round.type,timeLeft:Math.max(0,this.round.until-this.now()),rules:GAME_RULES21[this.round.type],players:this.round.participants.size,damage:this.round.damage,target:this.round.target,leader:[...this.round.participants.values()].sort((a,b)=>b.score-a.score).slice(0,5).map(p=>({name:p.name,score:p.score}))}:null,top:this.top(),chestEntries:this.chestEntries.size,totalRounds:this.data.totalRounds,totalBosses:this.data.totalBosses,matches:this.data.matches.slice(-5)}}
}
