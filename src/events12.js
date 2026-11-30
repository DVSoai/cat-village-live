// V1.2-2: time-driven cozy minigames; no payment is required to participate.
export const MINI_GAMES=['boat','fishing','flowers','cooking'];
export const MINI_DURATION_MS=75_000;
export const MINI_CYCLE_MS=5*60_000;
export const CHEST_CYCLE_MS=10*60_000;
export const WEATHER_CYCLE_MS=4*60_000;
export const MID_AUTUMN_DURATION_MS=75_000;
const clean=s=>String(s||'Khách').trim().slice(0,28)||'Khách';
const constrain=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(Number(v))?Number(v):a));
export const parseMinigameCommand=s=>{const text=String(s||'').trim().toLowerCase();const boat=text.match(/^!thuyen\s+([1-4])$/);if(boat)return {type:'boat',choice:Number(boat[1])};if(/^!?cau$/.test(text))return {type:'cast'};if(/^!?giat$/.test(text))return {type:'pull'};if(/^!?hoa$/.test(text))return {type:'flower'};if(/^!?nau$/.test(text))return {type:'cook'};if(/^!trungthu$/.test(text))return {type:'festival',season:'mid_autumn'};if(/^!tet$/.test(text))return {type:'festival',season:'tet'};if(/^!noel$/.test(text))return {type:'festival',season:'noel'};if(/^!halloween$/.test(text))return {type:'festival',season:'halloween'};return null};
export class Events12 {
 constructor({now=()=>Date.now(),random=Math.random,storage=null,onEffect=()=>{},canStart=()=>true}={}){
  this.now=now;this.random=random;this.storage=storage;this.onEffect=onEffect;this.canStart=canStart;
  let prev;try{prev=JSON.parse(storage?.getItem('catVillageEvents12')||'null')}catch{}
  this.data={totalFish:0,totalFlowers:0,boatWins:{},chests:0,seasonalVisits:0,...(prev&&typeof prev==='object'?prev:{})};
  this.active=null;this.nextMini=now()+MINI_CYCLE_MS;this.nextChest=now()+CHEST_CYCLE_MS;
  this.nextWeather=now()+WEATHER_CYCLE_MS;this.weather='sun';this.rainEndedAt=0;
  this.festivalUntil=0;this.season='mid_autumn';this.chestUntil=0;this.chestPrize=null;this.weatherUntil=0;this.players=new Map();this.nextType=0;
  this.save();
 }
 save(){try{this.storage?.setItem('catVillageEvents12',JSON.stringify(this.data))}catch{}}
 emit(type,payload={}){this.onEffect({type,...payload})}
 startMini(kind=MINI_GAMES[this.nextType%MINI_GAMES.length]){
  if(!MINI_GAMES.includes(kind))return false;
  this.nextType=(MINI_GAMES.indexOf(kind)+1)%MINI_GAMES.length;
  this.active={kind,started:this.now(),until:this.now()+MINI_DURATION_MS,entrants:new Map(),fishers:new Map(),flowerCount:0};
  this.nextMini=this.now()+MINI_CYCLE_MS;
  this.emit('mini_start',{kind,until:this.active.until});return true
 }
 command(name,text){
  const parsed=parseMinigameCommand(text);if(!parsed)return null;const who=clean(name);
  if(parsed.type==='festival'){this.startSeason(parsed.season||'mid_autumn',who);return parsed.type}
  if(!this.active)return parsed.type;
  const round=this.active;
  if(parsed.type==='boat'&&round.kind==='boat'){round.entrants.set(who,parsed.choice);this.emit('boat_select',{name:who,choice:parsed.choice})}
  if(parsed.type==='cast'&&round.kind==='fishing'){round.fishers.set(who,{castAt:this.now(),pulled:false});this.emit('fish_cast',{name:who})}
  if(parsed.type==='pull'&&round.kind==='fishing'){const f=round.fishers.get(who);if(f&&!f.pulled){f.pulled=true;const size=Math.floor(this.random()*90)+10;f.size=size;this.data.totalFish++;this.emit('fish_caught',{name:who,size})}}
  if(parsed.type==='flower'&&round.kind==='flowers'){round.flowerCount++;const n=(round.entrants.get(who)||0)+1;round.entrants.set(who,n);this.data.totalFlowers++;this.emit('flower_picked',{name:who,count:n})}
  if(parsed.type==='cook'&&round.kind==='cooking'){const stars=1+Math.floor(constrain(this.random(),0,.99999)*5);round.entrants.set(who,(round.entrants.get(who)||0)+stars);this.emit('dish_cooked',{name:who,stars})}
  this.save();return parsed.type
 }
 finishMini(){
  const r=this.active;if(!r)return null;let winner='',detail='';
  if(r.kind==='boat'){const boat=Math.floor(constrain(this.random(),0,.99999)*4)+1;const selected=[...r.entrants.entries()].filter(([,id])=>id===boat).map(([name])=>name);winner=selected.join(', ')||'đội thuyền '+boat;detail='Thuyền số '+boat}
  if(r.kind==='fishing'){const best=[...r.fishers.entries()].filter(([,data])=>data.pulled).sort((a,b)=>b[1].size-a[1].size)[0];winner=best?.[0]||'mèo thợ câu';detail=best?best[1].size+' cm':'Chưa có cá'}
  if(r.kind==='flowers'||r.kind==='cooking'){const best=[...r.entrants.entries()].sort((a,b)=>b[1]-a[1])[0];winner=best?.[0]||'cả làng';detail=(best?.[1]||0)+(r.kind==='flowers'?' bông':' sao')}
  const result={kind:r.kind,winner,detail};this.active=null;this.emit('mini_end',result);return result
 }
 chest(){const prizes=['Đèn lồng','Chậu hoa hiếm','Mũ mèo','Bánh Trung Thu','Vé hội làng','100 điểm làng'];const pick=prizes[Math.floor(constrain(this.random(),0,.99999)*prizes.length)];this.chestPrize=pick;this.chestUntil=this.now()+12_000;this.data.chests++;this.nextChest=this.now()+CHEST_CYCLE_MS;this.emit('chest_open',{prize:pick,index:this.data.chests});this.save();return pick}
 startFestival(who='cả làng'){return this.startSeason('mid_autumn',who)}
 startSeason(season='mid_autumn',who='cả làng'){if(!['mid_autumn','tet','noel','halloween'].includes(season))return false;this.season=season;this.festivalUntil=this.now()+MID_AUTUMN_DURATION_MS;this.data.seasonalVisits++;this.emit(season==='mid_autumn'?'mid_autumn':'seasonal',{season,name:clean(who),until:this.festivalUntil});this.save();return true}
 setWeather(kind){if(!['sun','rain','mist','rainbow'].includes(kind))return;this.weather=kind;this.weatherUntil=this.now()+WEATHER_CYCLE_MS;this.nextWeather=this.weatherUntil;this.emit('weather',{kind});}
 tick(){const n=this.now();if(this.active&&n>=this.active.until)this.finishMini();if(n>=this.nextMini){if(this.canStart())this.startMini();else this.nextMini=n+10000}if(n>=this.nextChest)this.chest();
  if(n>=this.nextWeather){const next=this.weather==='rain'?'rainbow':this.weather==='rainbow'?'sun':this.weather==='sun'?'mist':'rain';this.setWeather(next)}
 }
 snapshot(){const now=this.now();return {mini:this.active?{kind:this.active.kind,timeLeft:Math.max(0,this.active.until-now),count:this.active.kind==='fishing'?this.active.fishers.size:this.active.entrants.size}:null,nextMini:Math.max(0,this.nextMini-now),nextChest:Math.max(0,this.nextChest-now),nextWeather:Math.max(0,this.nextWeather-now),weather:this.weather,festivalActive:this.festivalUntil>now,season:this.season,chestActive:this.chestUntil>now,chestPrize:this.chestPrize,totalFish:this.data.totalFish,totalFlowers:this.data.totalFlowers,chests:this.data.chests}}
}
