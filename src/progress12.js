// V1.2-3 permanent, local-only progression; collection unlocks are independent of gifting.
export const FLOWERS=['Hồng','Cúc','Hướng Dương','Lavender','Sen','Mai','Đào','Lan','Cẩm Tú Cầu','Tulip','Mẫu Đơn','Hoa Mười Giờ'];
export const FISH=['Cá Chép','Cá Rô','Cá Trê','Cá Vàng','Cá Koi','Cá Hồi','Cá Ngừ','Cá Mặt Trăng'];
export const DISHES=['Bánh Cá','Bánh Mì','Bánh Trung Thu','Súp Cá','Cơm Nắm','Mì Rau','Bánh Quy','Trà Sữa','Kem Dâu','Bánh Bao'];
export const VILLAGE_LEVELS=[0,50,130,260,450,700,1010,1400,1860,2400];
export const DECOR=[
 {id:'lantern',name:'Đèn lồng',price:50,icon:'🏮'},
 {id:'flag',name:'Cờ làng',price:70,icon:'🚩'},
 {id:'bench',name:'Ghế đá',price:100,icon:'🪑'}
];
const safe=s=>String(s||'Khách').trim().replace(/[<>]/g,'').slice(0,28)||'Khách';
const pick=(n,list)=>list[(Math.max(0,Math.floor(n)))%list.length];
const initial=()=>({xp:0,coins:0,level:1,harvest:0,fish:0,flowers:0,collections:{flower:[],fish:[],dish:[]},decor:[],contributors:{},achievements:[],events:0});
export const levelForXp=xp=>Math.min(10,1+VILLAGE_LEVELS.slice(1).filter(n=>xp>=n).length);
export class Progress12 {
 constructor({storage=null,now=()=>Date.now(),onEffect=()=>{}}={}){this.storage=storage;this.now=now;this.onEffect=onEffect;let prev;try{prev=JSON.parse(storage?.getItem('catVillageProgress12')||'null')}catch{}this.data={...initial(),...(prev&&typeof prev==='object'?prev:{})};this.data.collections={...initial().collections,...this.data.collections};this.data.decor=Array.isArray(this.data.decor)?this.data.decor:[];this.data.achievements=Array.isArray(this.data.achievements)?this.data.achievements:[];this.save()}
 save(){try{this.storage?.setItem('catVillageProgress12',JSON.stringify(this.data))}catch{}}
 emit(type,payload={}){this.onEffect({type,...payload})}
 addXp(amount,user='cả làng'){const n=Math.max(0,Math.min(2000,Math.floor(Number(amount)||0)));if(n===0)return;const old=this.data.level;this.data.xp+=n;this.data.coins+=n;this.data.level=levelForXp(this.data.xp);const key=safe(user).toLowerCase();const row=Object.hasOwn(this.data.contributors,key)?this.data.contributors[key]:{name:safe(user),xp:0};row.xp+=n;Object.defineProperty(this.data.contributors,key,{value:row,enumerable:true,writable:true,configurable:true});if(this.data.level>old){for(let i=old+1;i<=this.data.level;i++)this.emit('level_up',{level:i,by:safe(user)})}this.save()}
 collect(category,index,user){const choices={flower:FLOWERS,fish:FISH,dish:DISHES};const list=choices[category];if(!list||!Number.isInteger(index)||index<0||index>=list.length)return false;const entries=this.data.collections[category];if(entries.includes(index))return false;entries.push(index);this.emit('collection',{category,index,name:list[index],by:safe(user),count:entries.length,total:list.length});this.addXp(10,user);this.save();return true}
 activity(type,user='cả làng',count=1){const n=Math.max(1,Math.min(1000,Math.floor(Number(count)||1)));this.data.events++;
  if(type==='harvest'){this.data.harvest+=n;this.addXp(Math.ceil(n/3),user)}
  if(type==='fish'){this.data.fish+=n;this.collect('fish',(this.data.fish-1)%FISH.length,user);this.addXp(n*3,user)}
  if(type==='flower'){this.data.flowers+=n;this.collect('flower',(this.data.flowers-1)%FLOWERS.length,user);this.addXp(n*2,user)}
  if(type==='cook'){this.collect('dish',Math.floor(this.data.events/3)%DISHES.length,user);this.addXp(4,user)}
  if(type==='chat'){this.addXp(1,user)}
  if(type==='like'){this.addXp(Math.max(1,Math.floor(n/20)),user)}
  if(type==='follow'){this.addXp(5,user)}
  this.checkAchievements(user);this.save()}
 checkAchievements(user){for(const [id,pass,label] of [['harvest100',this.data.harvest>=100,'Thu hoạch 100 rau'],['fish50',this.data.fish>=50,'Câu 50 cá'],['flowers200',this.data.flowers>=200,'Trồng 200 hoa']])if(pass&&!this.data.achievements.includes(id)){this.data.achievements.push(id);this.data.coins+=100;this.emit('achievement',{id,label,by:safe(user)})}}
 buy(id,user){const item=DECOR.find(x=>x.id===id);if(!item||this.data.coins<item.price||this.data.decor.length>=20)return false;this.data.coins-=item.price;const asset={id:item.id,name:item.name,by:safe(user),at:this.now()};this.data.decor.push(asset);this.emit('decor_bought',asset);this.save();return true}
 top(limit=3){return Object.values(this.data.contributors).sort((a,b)=>b.xp-a.xp).slice(0,limit)}
 snapshot(){return {...this.data,top:this.top(),nextLevel:this.data.level<10?VILLAGE_LEVELS[this.data.level]:null}}
}
