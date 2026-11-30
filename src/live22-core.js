// Cat Village V2.2 — deterministic LIVE interaction engine. No DOM/Three imports.
// Visual layer can show many viewer kitten identities via a bounded rotating viewport.
export const V22_TERRITORY_MS=120000,V22_RACE_MS=120000,V22_BOSS_MS=300000,V22_QUIZ_MS=300000;
export const V22_W=12,V22_H=14;
export const QUIZZES22=[
 {q:'Mèo có mấy chân?',a:['4','bon','bốn'],display:'4'},
 {q:'Cá sống ở đâu? A. Nước  B. Cây',a:['a','nuoc','nước'],display:'A — Nước'},
 {q:'Mèo kêu tiếng gì?',a:['meo','meow','miu'],display:'Meo'},
 {q:'Một tuần có mấy ngày?',a:['7','bay','bảy'],display:'7'},
 {q:'Mặt trời mọc hướng nào?',a:['dong','đông','huong dong','hướng đông'],display:'Đông'}
];
const bounded=(n,a,b)=>Math.min(b,Math.max(a,Number.isFinite(Number(n))?Number(n):a));
const tidy=s=>String(s??'Khách').normalize('NFKC').replace(/[<>\x00-\x1f\x7f]/g,'').trim().slice(0,26)||'Khách';
const keyOf=s=>tidy(s).toLowerCase();
const avatar=v=>{try{const u=new URL(String(v));return u.protocol==='https:'&&u.href.length<=512?u.href:''}catch{return ''}};
const seed=()=>({version:22,users:Object.create(null),wins:{cam:0,xanh:0},raidsWon:0,quizWinners:[],lastWinner:null});
function randomCell(rand){return Math.floor(bounded(rand(),0,.999999)*V22_W*V22_H)}
export class VillageLive22 {
 constructor({now=()=>Date.now(),random=Math.random,storage=null,onEffect=()=>{}}={}){
  this.now=now;this.random=random;this.storage=storage;this.onEffect=onEffect;
  let cached=null;try{cached=JSON.parse(storage?.getItem('catVillageLive22')||'null')}catch{}
  this.data={...seed(),...(cached&&typeof cached==='object'?cached:{})};
  this.data.users=Object.assign(Object.create(null),this.data.users||{});
  this.data.wins={cam:Math.max(0,Number(this.data.wins?.cam)||0),xanh:Math.max(0,Number(this.data.wins?.xanh)||0)};
  this.actors=new Map();this.events=[];this.terrain=new Uint8Array(V22_W*V22_H);this.seedTerrain();
  // Each round has its own clock and state. Gameplay modes remain visible independently.
  this.territory={started:this.now(),end:this.now()+V22_TERRITORY_MS,round:1};
  this.race={started:this.now(),end:this.now()+V22_RACE_MS,round:1,positions:Array(6).fill(0),boosts:Array(6).fill(0),obstacles:[.18,.39,.63,.81],choices:new Map(),winner:0};
  this.boss={started:this.now(),end:this.now()+V22_BOSS_MS,max:400,hp:400,active:true};
  this.quiz={nextAt:this.now()+V22_QUIZ_MS,question:null,until:0,answerTaken:false,index:0};
  this.turn=0;this.bananaUsed=new Set();
  // Bring familiar viewer kittens back on stream without spamming "new arrival" alerts.
  for(const u of Object.values(this.data.users).sort((x,y)=>(y.lastSeen||0)-(x.lastSeen||0)).slice(0,14)){
   const k=keyOf(u.name),r=this.random();
   this.actors.set(k,{name:u.name,avatar:avatar(u.avatar),x:.08+r*.84,y:.18+r*.6,seed:r*1000,action:'walk',jumpUntil:0,sleepUntil:0,lastSeen:this.now()});
  }
  this.save();
 }
 seedTerrain(){this.terrain.fill(0);for(let y=0;y<V22_H;y++){this.terrain[y*V22_W]=1;this.terrain[y*V22_W+V22_W-1]=2}}
 save(){try{this.storage?.setItem('catVillageLive22',JSON.stringify(this.data))}catch{}}
 emit(type,p={}){const e={type,...p,at:this.now()};this.events.push(e);if(this.events.length>80)this.events.shift();this.onEffect(e);return e}
 user(name,avatarURL=''){const nameSafe=tidy(name),k=keyOf(nameSafe);let u=this.data.users[k];if(!u){
   if(Object.keys(this.data.users).length>=1200){const oldest=Object.entries(this.data.users).sort((a,b)=>(a[1].score||0)-(b[1].score||0)||a[1].lastSeen-b[1].lastSeen)[0];if(oldest)delete this.data.users[oldest[0]]}
   u={name:nameSafe,score:0,wins:0,team:null,avatar:'',lastSeen:0,likes:0,answers:0};this.data.users[k]=u}
  u.name=nameSafe;if(avatarURL&&avatar(avatarURL))u.avatar=avatar(avatarURL);u.lastSeen=this.now();return u}
 kitten(name,avatarURL=''){const u=this.user(name,avatarURL),key=keyOf(name);let actor=this.actors.get(key);if(!actor){
   actor={name:u.name,avatar:u.avatar,x:.08+this.random()*.84,y:.15+this.random()*.68,seed:this.random()*1000,action:'walk',jumpUntil:0,sleepUntil:0,lastSeen:this.now()};this.actors.set(key,actor);
   this.emit('kitten_join',{name:u.name,avatar:u.avatar});
   if(this.actors.size>800){const old=[...this.actors.entries()].sort((a,b)=>a[1].lastSeen-b[1].lastSeen)[0];if(old)this.actors.delete(old[0])}
  }
  actor.lastSeen=this.now();actor.avatar=u.avatar;return actor}
 team(name,want,explicit=false){const u=this.user(name);const team=want==='xanh'?'xanh':'cam';u.team=team;this.emit('team',{name:u.name,team,explicit});if(explicit)this.paint(team,1,u.name);this.save();return team}
 paint(team,count=1,name='Cả làng'){const id=team==='xanh'?2:1;let changed=0,lastCell=-1;const total=Math.min(168,Math.max(1,Math.floor(count)));
  for(let i=0;i<total;i++){// Starting from a random tile, fall back to first enemy/empty tile so gifts change the visible map.
   let at=randomCell(this.random);if(this.terrain[at]===id){let offset=1;while(offset<this.terrain.length&&this.terrain[(at+offset)%this.terrain.length]===id)offset++;at=(at+offset)%this.terrain.length}
   if(this.terrain[at]!==id){this.terrain[at]=id;changed++;lastCell=at}
  }
  if(changed){const u=this.user(name);u.score+=changed;this.emit('paint',{name:u.name,team,cells:changed,index:lastCell});this.save()}return changed
 }
 territoryScore(){let cam=0,xanh=0;for(const c of this.terrain){if(c===1)cam++;if(c===2)xanh++}return {cam,xanh}}
 endTerritory(){const {cam,xanh}=this.territoryScore();const winner=cam>xanh?'cam':xanh>cam?'xanh':'draw';
   if(winner!=='draw')this.data.wins[winner]++;
   this.data.lastWinner={type:'territory',name:winner==='cam'?'ĐỘI CAM':winner==='xanh'?'ĐỘI XANH':'HÒA',at:this.now()};
   for(const u of Object.values(this.data.users))if(u.team===winner){u.score+=15;u.wins++}
   this.emit('territory_winner',{winner,cam,xanh});
   this.territory={started:this.now(),end:this.now()+V22_TERRITORY_MS,round:this.territory.round+1};this.seedTerrain();this.save();return winner
 }
 selectRace(name,choice){const c=Number(choice);if(!Number.isInteger(c)||c<1||c>6)return false;const u=this.user(name);this.race.choices.set(keyOf(u.name),c);this.emit('race_select',{name:u.name,cat:c});return true}
 boost(name,amount=1){const u=this.user(name),choice=this.race.choices.get(keyOf(u.name));if(!choice)return false;
  this.race.boosts[choice-1]=bounded(this.race.boosts[choice-1]+Math.max(1,amount),0,100);
  this.emit('race_boost',{name:u.name,cat:choice,amount});return true}
 banana(name){const leader=this.race.positions.indexOf(Math.max(...this.race.positions));
  this.race.positions[leader]=Math.max(0,this.race.positions[leader]-.11);
  this.emit('race_banana',{name:tidy(name),cat:leader+1});return leader+1}
 tickRace(dt){const seconds=Math.min(0.1,Math.max(0,dt/1000));for(let i=0;i<6;i++){const p=this.race.positions[i],boost=this.race.boosts[i];
   let slow=this.race.obstacles.some(v=>Math.abs(p-v)<.024)?.48:1;
   this.race.positions[i]=Math.min(1,p+seconds*(.0065+(i%3)*.00035+boost*.00025)*slow);
   this.race.boosts[i]=Math.max(0,boost-seconds*.35);
  }
 }
 endRace(){const top=Math.max(...this.race.positions),winner=this.race.positions.indexOf(top)+1;const names=[];
  for(const [key,choice] of this.race.choices){if(choice===winner){const u=this.data.users[key];if(u){u.score+=35;u.wins++;names.push(u.name)}}}
  this.data.lastWinner={type:'race',name:names[0]||'Mèo số '+winner,at:this.now()};
  this.emit('race_winner',{winner,names,top:this.top(3)});
  this.race={started:this.now(),end:this.now()+V22_RACE_MS,round:this.race.round+1,positions:Array(6).fill(0),boosts:Array(6).fill(0),obstacles:[.18,.39,.63,.81],choices:new Map(),winner:0};this.bananaUsed.clear();this.save();return winner
 }
 damage(name,amount=10){if(!this.boss.active)return 0;const n=Math.floor(bounded(amount,1,100));this.boss.hp=Math.max(0,this.boss.hp-n);const u=this.user(name);u.score+=Math.max(1,Math.floor(n/3));this.emit('boss_hit',{name:u.name,damage:n,hp:this.boss.hp});
  if(!this.boss.hp){this.boss.active=false;this.data.raidsWon++;this.data.lastWinner={type:'boss',name:u.name,at:this.now()};
   for(const actor of this.actors.values()){const member=this.data.users[keyOf(actor.name)];if(member)member.score+=25}
   this.emit('boss_defeated',{name:u.name,reward:'Mưa cá vàng + rương cho cả phòng'});this.save()}return n
 }
 startQuiz(){const quiz=QUIZZES22[this.quiz.index%QUIZZES22.length];this.quiz={nextAt:this.now()+V22_QUIZ_MS,question:quiz,until:this.now()+50000,answerTaken:false,index:this.quiz.index+1};this.emit('quiz_start',{q:quiz.q});return quiz}
 answer(name,message){const q=this.quiz;if(!q.question||q.answerTaken||this.now()>q.until)return false;
   const value=String(message||'').trim().toLowerCase().normalize('NFC');
   if(!q.question.a.includes(value)&&!q.question.a.includes(value.replace(/^!dap\s+/,'')))return false;
   q.answerTaken=true;const u=this.user(name);u.answers++;u.score+=45;u.wins++;this.data.quizWinners.push({name:u.name,question:q.question.q,at:this.now()});this.data.quizWinners=this.data.quizWinners.slice(-20);
   this.data.lastWinner={type:'quiz',name:u.name,at:this.now()};this.emit('quiz_winner',{name:u.name,answer:q.question.display});this.save();return true
 }
 command(name,text){const message=String(text||'').trim(),lower=message.toLowerCase();
  if(lower==='!cam'||lower==='!xanh')this.team(name,lower.slice(1),true);
  const choice=lower.match(/^!chon\s+([1-6])$/);if(choice)this.selectRace(name,Number(choice[1]));
  if(lower==='!danh')this.damage(name,12);
  if(lower==='!banana'&&!this.bananaUsed.has(keyOf(name))){this.bananaUsed.add(keyOf(name));this.banana(name)} // one free obstacle per user/round
  this.answer(name,message);
 }
 interact(type,name,data={}){
  const payload=data&&typeof data==='object'?data:{count:typeof data==='number'?data:1};
  const message=type==='chat'?(typeof data==='string'?data:payload.text||''):'';
  const u=this.user(name,payload.avatar);const actor=this.kitten(name,payload.avatar);
  if(type==='chat'){this.command(name,message);if(!u.team){this.team(name,'cam')}if(!message.startsWith('!')){this.paint(u.team,1,name)}this.emit('miu_chat',{name:u.name,message:message.slice(0,75)})}
  if(type==='like'){const n=bounded(payload.count??1,1,1000);u.likes+=n;actor.jumpUntil=this.now()+2400;this.emit('kitten_jump',{name:u.name,likes:n});this.paint(u.team||'cam',Math.max(1,Math.floor(n/100)),name)}
  if(type==='follow'){this.emit('follow_welcome',{name:u.name});actor.jumpUntil=this.now()+3500;this.paint(u.team||'cam',3,name)}
  if(type.startsWith('gift_')){const coins=bounded(payload.coins??(type==='gift_rose'?1:type==='gift_super'?100:10),1,20000),count=bounded(payload.count??1,1,100);
   const rose=type==='gift_rose';const big=type==='gift_super'||coins>=100;
   this.paint(u.team||'cam',big?Math.min(32,Math.ceil(coins/20)):rose?Math.min(30,count):Math.min(12,Math.ceil(coins/10)),name);
   this.boost(name,big?15:rose?3:5);if(/banana|chuối|chuoi/i.test(String(payload.giftName||'')))this.banana(name);
   this.damage(name,Math.min(100,Math.max(1,Math.ceil(coins/4))*count));
   this.emit('gift_burst',{name:u.name,coins,count,kind:big?'boss':rose?'rose':'small'});
  }
  this.save();
 }
 tick(dt=16){const n=this.now();if(n>=this.territory.end)this.endTerritory();
  if(n>=this.race.end){this.endRace()}else this.tickRace(dt);
  if(n>=this.boss.end){if(this.boss.active)this.emit('boss_escaped',{hp:this.boss.hp});this.boss={started:n,end:n+V22_BOSS_MS,max:400,hp:400,active:true};this.emit('boss_spawn',{hp:400})}
  if(!this.quiz.question&&n>=this.quiz.nextAt)this.startQuiz();
  if(this.quiz.question&&n>=this.quiz.until){this.quiz.question=null;this.quiz.answerTaken=false}
  // A short list of currently active kittens is rendered in rotation; names are durable in users.
  for(const [id,actor] of this.actors)if(n-actor.lastSeen>15*60*1000)this.actors.delete(id);
 }
 top(n=3){return Object.values(this.data.users).sort((a,b)=>b.score-a.score).slice(0,n).map(x=>({name:x.name,score:x.score,wins:x.wins,avatar:x.avatar}))}
 snapshot(){return {time:this.now(),territory:{...this.territory,...this.territoryScore(),grid:this.terrain},race:{end:this.race.end,positions:[...this.race.positions],boosts:[...this.race.boosts],obstacles:this.race.obstacles,choices:this.race.choices.size,choiceNames:Array.from({length:6},(_,i)=>[...this.race.choices].filter(([,number])=>number===i+1).map(([key])=>this.data.users[key]?.name).filter(Boolean).slice(0,2))},boss:{...this.boss},quiz:{...this.quiz},top:this.top(3),actors:this.actors.size,wins:{...this.data.wins},raidsWon:this.data.raidsWon,latest:this.data.lastWinner}}
}
