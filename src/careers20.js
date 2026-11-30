// V2.0-3 predictable non-blocking resident agendas (no paid actions required).
// These are anchor points, not new persistent cats. Each of 20 named residents keeps
// its existing 3D movement root and task identifiers.
export const CAREERS=[
 ['farmer',[-6.8,6.3]],['fisher',[6.6,6.8]],['baker',[-3.2,-6.1]],
 ['tailor',[3.4,-3.55]],['night-watch',[0,0]],['flower-grower',[-8.8,10.3]],
 ['musician',[2.5,2.4]],['storyteller',[-6.4,-7]],['woodworker',[4.5,-6]],
 ['herbalist',[-8.8,10.3]],['milk-helper',[-3.2,-6.1]],['tea-host',[8.5,-9.5]],
 ['cook',[-3.2,-6.1]],['lantern-keeper',[0,0]],['courier',[0,0]],
 ['shopkeeper',[8.5,-9.5]],['flower-vendor',[8.5,-9.5]],['librarian',[-6.4,-7]],
 ['festival-greeter',[3.1,1.1]],['boat-racer',[8.1,9.7]]
];
const REST=[-6.4,-7],PLAZA=[0,0],FOOD=[-3.2,-6.1],GROVE=[-8.8,10.3];
export const CAT_PERIOD_MS=45000;
export function deriveCatAgenda(index,{hour=12,weather='sun',zones=[]}={}){
 if(!Number.isInteger(index)||index<0||index>=20)return null;
 const role=CAREERS[index][0],site=CAREERS[index][1];
 const isNight=hour>=22||hour<6;
 const isRain=weather==='rain';
 const unlocked=new Set(zones);
 const dependsOn={5:'grove',9:'grove',11:'market',15:'market',16:'market',19:'harbor'};
 const siteOpen=!dependsOn[index]||unlocked.has(dependsOn[index]);
 if(isRain)return {role,action:'shelter',position:[-6.8,-7],rest:true};
 if(isNight&&role!=='night-watch'&&role!=='lantern-keeper')return {role,action:'sleep',position:REST,rest:true};
 if(!siteOpen)return {role,action:'prepare',position:PLAZA,rest:false};
 return {role,action:'work',position:site,rest:false};
}
export class CareerScheduler {
 constructor({now=()=>Date.now(),onActivity=()=>{}}={}){this.now=now;this.onActivity=onActivity;this.nextAt=now();this.turn=0}
 tick(cats,{hour=12,weather='sun',zones=[],racing=false,paused=false}={}){
  if(paused||racing||this.now()<this.nextAt)return 0;
  const count=Math.min(20,cats.length);if(!count)return 0;
  // One quarter of the village changes agenda per 45s, avoiding synchronized stampedes.
  const from=(this.turn*5)%count;let assigned=0;
  for(let j=0;j<5&&j<count;j++){
   const i=(from+j)%count,cat=cats[i],agenda=deriveCatAgenda(i,{hour,weather,zones});
   if(!cat||!cat.target||!agenda)continue;
   const [x,z]=agenda.position;
   cat.zone=[x,z,.5,.5];cat.target.set(x,0,z);cat.waiting=agenda.rest?1.6:0;
   cat.careerRole=agenda.role;cat.careerAction=agenda.action;
   if(agenda.action==='sleep')cat.visualRig?.play('sleep',9000,this.now());
   else if(agenda.action==='work')cat.visualRig?.play(i%4===0?'stretch':'walk',1800,this.now());
   this.onActivity({index:i,role:agenda.role,action:agenda.action});assigned++;
  }
  this.turn++;this.nextAt=this.now()+CAT_PERIOD_MS;return assigned;
 }
}
