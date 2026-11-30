import * as THREE from 'three';
import {CAREERS} from './careers20.js';
/** V2.1 lightweight village jobs: each permanent resident has a visible workstation and
 * role-specific animated equipment. Only existing 20 cats are controlled; the wandering
 * stray is a separate temporary visitor, never inserted into cats[].
 */
const cube=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(1,8,6),cylinder=new THREE.CylinderGeometry(1,1,1,6);
const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.9});
const colors=[mat('#b88954'),mat('#77c5d6'),mat('#e3a269'),mat('#f1d1a9'),mat('#f4c872'),mat('#6fad75'),mat('#b7a5d8'),mat('#e9d6ac'),mat('#9f7460'),mat('#8cc2a7'),mat('#e9e5da'),mat('#cfb9a1'),mat('#dd9a75'),mat('#f3cc73'),mat('#e5d4bc'),mat('#9cb4b2'),mat('#f0a9be'),mat('#ae9b79'),mat('#e8b478'),mat('#b4cfdb')];
const wood=mat('#99704f'),leaf=mat('#6ea86c'),gold=mat('#f8d579'),red=mat('#d5796b'),cream=mat('#f7e6c9');
function mesh(root,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);root.add(o);return o}
const jobNames=['Tưới / thu hoạch','Câu cá','Nướng bánh','May đồ','Tuần tra','Trồng hoa','Chơi nhạc','Kể chuyện','Làm mộc','Trộn thảo dược','Pha sữa','Pha trà','Nấu súp','Thắp đèn','Đưa thư','Bán hàng','Bán hoa','Đọc sách','Chào khách','Đua thuyền'];
export function mountLife21({world,cats,announce=()=>{},burst=()=>{}}){
 const root=new THREE.Group();root.name='Living professions and wandering stray';world.add(root);
 const actors=CAREERS.map(([role,[x,z]],i)=>{const g=new THREE.Group();g.position.set(x+.22,.04,z+.23);root.add(g);const col=colors[i];
  const table=mesh(g,cube,wood,0,.24,0,1.05,.28,.78);
  const moving=new THREE.Group();g.add(moving);
  if(i===0||i===5||i===9){mesh(moving,cylinder,leaf,0,.53,0,.10,.68,.10);mesh(moving,sphere,col,0,.93,0,.32,.19,.32)}
  else if(i===1||i===19){mesh(moving,cylinder,wood,.2,.85,0,.06,1.2,.06).rotation.z=.45;mesh(moving,sphere,col,.42,.32,.1,.14,.14,.14)}
  else if(i===2||i===12){mesh(moving,cylinder,col,0,.49,0,.37,.2,.37);for(const dx of [-.21,0,.21])mesh(moving,sphere,gold,dx,.64,.05,.12,.1,.12)}
  else if(i===3||i===16){mesh(moving,cube,col,0,.47,0,.6,.11,.52);mesh(moving,cylinder,cream,.3,.78,.0,.09,.45,.09)}
  else if(i===4||i===13){mesh(moving,cylinder,wood,0,.85,0,.07,1.2,.07);mesh(moving,sphere,gold,0,1.42,0,.24,.3,.24)}
  else if(i===6){mesh(moving,sphere,wood,0,.54,0,.32,.34,.14);mesh(moving,cylinder,gold,.1,.9,0,.04,.7,.04)}
  else if(i===7||i===17){mesh(moving,cube,col,0,.5,0,.66,.1,.45);mesh(moving,cube,cream,.1,.55,.08,.35,.065,.3)}
  else if(i===8){mesh(moving,cube,wood,0,.5,0,.73,.27,.46);mesh(moving,cube,col,.24,.93,0,.22,.25,.12)}
  else if(i===10||i===11){for(let j=0;j<3;j++)mesh(moving,cylinder,cream,(j-1)*.26,.5,0,.13,.23,.13)}
  else if(i===14){mesh(moving,cube,cream,0,.55,0,.56,.36,.08);mesh(moving,cube,red,0,.58,.05,.24,.07,.09)}
  else if(i===15){for(let j=0;j<3;j++)mesh(moving,sphere,j%2?leaf:gold,(j-1)*.27,.55,0,.15,.2,.16)}
  else if(i===18){for(let j=0;j<3;j++)mesh(moving,sphere,j%2?red:gold,(j-1)*.25,.55,0,.16,.14,.16)}
  return {group:g,moving,i,role,label:jobNames[i],baseY:moving.position.y,lastAction:0};
 });
 const stray=new THREE.Group();root.add(stray);stray.visible=false;const fur=mat('#9c8069');
 mesh(stray,sphere,fur,0,.34,0,.35,.3,.55);mesh(stray,sphere,fur,0,.72,.37,.27,.28,.29);
 for(const x of [-.18,.18]){mesh(stray,sphere,fur,x,.97,.32,.12,.22,.12);mesh(stray,sphere,cream,x,.74,.63,.055,.055,.035)}
 let lastStray=false;
 function render(now,dt,{hour=12,weather='sun'}={}){
  const t=now*.001,night=hour>=22||hour<6;
  for(const job of actors){const i=job.i,cat=cats[i],g=job.moving;if(!cat)continue;
   const phase=t*(i%5+2)*.6+i*1.6;
   g.rotation.z=Math.sin(phase)*(i===1||i===19?.18:i===4||i===13?.13:.07);
   g.position.y=job.baseY+Math.abs(Math.sin(phase))*.055;
   if(i===0||i===5||i===9)g.scale.y=.92+.15*Math.abs(Math.sin(phase));
   if(i===2||i===12)g.rotation.y=Math.sin(phase)*.21;
   const atWork=cat.careerAction==='work'&&Math.hypot(cat.group.position.x-job.group.position.x,cat.group.position.z-job.group.position.z)<2.4;
   if(atWork&&now-job.lastAction>9000+i*71){job.lastAction=now;cat.visualRig?.play(i%4===0?'stretch':i%4===1?'sit':i%4===2?'groom':'idle',1800,now)}
   if(i===4||i===13){g.children.at(-1).material=night?gold:cream}
  }
  // 1 short non-permanent stray visit every 8 minutes; 20 main resident IDs are unchanged.
  const cycle=(now%(8*60_000)),visible=cycle>100_000&&cycle<145_000;
  stray.visible=visible;if(visible){stray.position.set(-18+cycle/65000,.07+Math.sin(t*8)*.015,8+Math.sin(t*.8));stray.rotation.y=Math.sin(t*.4)}
  if(visible&&!lastStray){lastStray=true;announce('🐾 Một mèo hoang đi lạc ghé rừng tre! Gõ !tim để giúp mèo về nhà.');burst(-18,8,'🐾',8)}
  if(!visible)lastStray=false;
 }
 return {render,actors,stray};
}
