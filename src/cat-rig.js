import * as THREE from 'three';

/**
 * Cat Village LIVE — soft-realism procedural cat rigs.
 * Fixed 20 residents plus separate kitten. The gameplay root is unchanged:
 * movement, job props, interaction targets and camera still use cat.group.
 * Shared low-poly meshes; animated body, paws, head, ears and segmented tail.
 */
export const CAT_ROSTER = Object.freeze([
 {name:'Mít',breed:'Golden Farmer',coat:'#dba052',under:'#f3dfc0',accent:'#b96f36',eyes:'#7ba858',pattern:'tabby',job:'farm',size:1.02,tail:1.02,ears:1.0,personality:'Ấm áp, siêng làm ruộng'},
 {name:'Mơ',breed:'Gray Tabby Fisher',coat:'#9f9a94',under:'#e5dacb',accent:'#676a6b',eyes:'#bd9454',pattern:'tabby',job:'fish',size:.99,tail:1.1,ears:1.06,personality:'Hiếu kỳ, thích câu cá'},
 {name:'Muối',breed:'Orange-White Baker',coat:'#d99968',under:'#fff2df',accent:'#b87a47',eyes:'#b99a53',pattern:'bicolor',job:'kitchen',size:.97,tail:.94,ears:1.02,personality:'Thân thiện, làm bánh'},
 {name:'Ông Râu',breed:'White Tailor',coat:'#f3eee3',under:'#ffffff',accent:'#d8d8d7',eyes:'#8dbad1',pattern:'solid',job:'build',size:1.02,tail:1.12,ears:.96,personality:'Thanh lịch, biết may vá'},
 {name:'Bông',breed:'Black Night Watch',coat:'#272b34',under:'#52555c',accent:'#171c23',eyes:'#b8c45b',pattern:'solid',job:'wander',size:1.04,tail:1.1,ears:1.12,personality:'Thông minh, gác đêm'},
 {name:'Nếp',breed:'Calico Flower Grower',coat:'#e7d7be',under:'#fff2e1',accent:'#b45d37',eyes:'#cb9a56',pattern:'calico',job:'farm',size:.91,tail:1.05,ears:.95,personality:'Năng động, trồng hoa'},
 {name:'Đốm',breed:'Siamese Musician',coat:'#dfc7a2',under:'#ede2d0',accent:'#62473f',eyes:'#76abd3',pattern:'point',job:'play',size:1.01,tail:.95,ears:1.22,personality:'Tỉnh táo, thích âm nhạc'},
 {name:'Gạo',breed:'Persian Longhair Storyteller',coat:'#e9decd',under:'#fff9ee',accent:'#c6bba9',eyes:'#b4b98f',pattern:'silver',job:'rest',size:1.16,tail:1.32,ears:.82,fluffy:true,personality:'Điềm tĩnh, kể chuyện'},
 {name:'Vừng',breed:'Brown Mackerel Woodworker',coat:'#9e7d54',under:'#d9c39d',accent:'#503c2c',eyes:'#a3b15c',pattern:'tabby',job:'build',size:1.1,tail:1.14,ears:1.0,personality:'Chăm chỉ, thợ gỗ'},
 {name:'Bơ',breed:'Tortoiseshell Herbalist',coat:'#493d36',under:'#b18b66',accent:'#d19352',eyes:'#c99756',pattern:'tortie',job:'farm',size:.92,tail:1.07,ears:1.03,personality:'Mạnh mẽ, thảo dược'},
 {name:'Na',breed:'Milk Cat Tuxedo',coat:'#383d44',under:'#f3f0e8',accent:'#262933',eyes:'#9abb70',pattern:'tuxedo',job:'kitchen',size:.94,tail:1.02,ears:1.02,personality:'Tinh nghịch, giúp quán sữa'},
 {name:'Kem',breed:'Silver Shaded Tea Host',coat:'#c6c7c4',under:'#f8f4e9',accent:'#9eabae',eyes:'#a1bc90',pattern:'silver',job:'kitchen',size:1.0,tail:1.22,ears:.94,fluffy:true,personality:'Duyên dáng, pha trà'},
 {name:'Sữa',breed:'Cream Tabby Cook',coat:'#e8c693',under:'#fff0d5',accent:'#cba36e',eyes:'#c89a54',pattern:'tabby',job:'kitchen',size:1.1,tail:.96,ears:.91,personality:'Hiền lành, đầu bếp'},
 {name:'Tiêu',breed:'Black Smoke Lantern Keeper',coat:'#44454a',under:'#aaa6a2',accent:'#27292e',eyes:'#d7b16b',pattern:'smoke',job:'wander',size:1.09,tail:1.24,ears:1.01,fluffy:true,personality:'Bí ẩn, trông đèn'},
 {name:'Mận',breed:'White-Ginger Courier',coat:'#e5d9c9',under:'#fff9ec',accent:'#cf884f',eyes:'#b19d5b',pattern:'bicolor',job:'wander',size:.98,tail:1.1,ears:1.07,personality:'Nhanh nhẹn, đưa thư'},
 {name:'Sấu',breed:'Blue-Gray British Shorthair',coat:'#8d989e',under:'#c5c9c7',accent:'#687781',eyes:'#d9a25d',pattern:'solid',job:'build',size:1.22,tail:.82,ears:.8,personality:'Điềm đạm, giữ chợ'},
 {name:'Cốm',breed:'Tortie-White Flower Vendor',coat:'#68605a',under:'#faf0e3',accent:'#c48353',eyes:'#d6a46d',pattern:'calico',job:'farm',size:.92,tail:1.08,ears:1.08,personality:'Nhiệt tình, bán hoa'},
 {name:'Tôm',breed:'Lynx-Point Librarian',coat:'#ddd0be',under:'#f4ebdb',accent:'#8c7770',eyes:'#80b2df',pattern:'point',job:'rest',size:.95,tail:1.14,ears:1.12,personality:'Quan sát giỏi, thủ thư'},
 {name:'Gừng',breed:'Fluffy Ragdoll Festival Greeter',coat:'#e8dbcd',under:'#fef3e8',accent:'#9c8b83',eyes:'#82b5d6',pattern:'point',job:'play',size:1.19,tail:1.34,ears:.96,fluffy:true,personality:'Thân thiện, đón hội'},
 {name:'Lạc',breed:'Dark Classic Tabby Boat Racer',coat:'#75664b',under:'#c0a982',accent:'#37392f',eyes:'#91a469',pattern:'classic',job:'fish',size:1.08,tail:1.0,ears:1.0,personality:'Ưa phiêu lưu, đua thuyền'}
]);
export const KITTEN_PROFILE={name:'Mèo Con',breed:'Orange-White Kitten',coat:'#e6b783',under:'#fff5e5',accent:'#cf8852',eyes:'#9baa78',pattern:'bicolor',size:.57,tail:.85,ears:1.28,personality:'Tò mò, học việc'};
export const CAT_ACTIONS=['walk','run','sit','lie','sleep','groom','stretch','jump','idle'];
export const CAT_MOODS=['happy','sad','hungry','tired','sleepy','surprised'];
// Share geometry across all models; no texture IO, shaders, external asset CDN or per-frame mesh creation.
const sphere=new THREE.SphereGeometry(1,12,9);
const cone=new THREE.ConeGeometry(1,1,5);
const tube=new THREE.CylinderGeometry(1,1,1,7);
const shadowWhite=new THREE.MeshStandardMaterial({color:'#fff6ed',roughness:.93});
const noseMat=new THREE.MeshStandardMaterial({color:'#d48d91',roughness:.75});
const pupilMat=new THREE.MeshStandardMaterial({color:'#22282d',roughness:.47});
const glintMat=new THREE.MeshBasicMaterial({color:'#ffffff'});
const innerMat=new THREE.MeshStandardMaterial({color:'#c88483',roughness:.93,side:THREE.DoubleSide});
function mesh(parent,geo,material,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m}
function skinTexture(spec){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const ctx=canvas.getContext('2d');
 ctx.fillStyle=spec.coat;ctx.fillRect(0,0,128,128);
 const rng=(i)=>((Math.sin(i*127.1+spec.size*34.2)*43758.5453)%1+1)%1;
 // Coat texture follows spherical UVs: stripes, patches and gentle directional fur lines.
 if(['tabby','classic','point'].includes(spec.pattern)){
   ctx.strokeStyle=spec.accent;ctx.globalAlpha=spec.pattern==='point'?.68:.54;ctx.lineWidth=spec.pattern==='classic'?8:4;
   for(let i=0;i<13;i++){const y=i*10-12;ctx.beginPath();ctx.moveTo(-4,y+3);ctx.bezierCurveTo(42,y-13,78,y+17,132,y-4);ctx.stroke()}
   ctx.globalAlpha=1;
 }
 if(spec.pattern==='calico'||spec.pattern==='tortie'||spec.pattern==='bicolor'){
   for(let i=0;i<(spec.pattern==='bicolor'?7:22);i++){
    ctx.fillStyle=i%3===0?spec.under:spec.accent;ctx.globalAlpha=spec.pattern==='bicolor'?.92:.77;
    ctx.beginPath();ctx.ellipse(rng(i)*128,rng(i+76)*128,8+rng(i+17)*19,6+rng(i+39)*14,rng(i+89)*3,0,Math.PI*2);ctx.fill();
   }ctx.globalAlpha=1;
 }
 if(spec.pattern==='smoke'||spec.pattern==='silver'){
  const gradient=ctx.createLinearGradient(0,0,0,128);gradient.addColorStop(0,'#ffffff00');gradient.addColorStop(1,spec.under);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
 }
 // Thin directional strokes suggest fur without expensive individual strand geometry.
 ctx.lineWidth=.4;for(let i=0;i<190;i++){const x=rng(i+9)*128,y=rng(i+307)*128;ctx.strokeStyle=i%4===0?spec.accent:spec.under;ctx.globalAlpha=.12;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1.2,y+4+rng(i+57)*3);ctx.stroke()}ctx.globalAlpha=1;
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=2;return texture;
}
function whiskers(head){
 const coords=[];for(const side of [-1,1])for(let j=0;j<3;j++){
  const y=-.17+j*.075;coords.push(side*.2,y,.32,side*(.47+j*.025),y+.02+(j-1)*.075,.34);
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
 const lines=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:'#ebe6da',transparent:true,opacity:.8,depthWrite:false}));head.add(lines);return lines;
}
export function createCatRig(profile,{kitten=false}={}){
 const spec={...profile};const root=new THREE.Group();const coat=new THREE.MeshStandardMaterial({map:skinTexture(spec),roughness:.95});
 const under=new THREE.MeshStandardMaterial({color:spec.under,roughness:.97});
 const accent=new THREE.MeshStandardMaterial({color:spec.accent,roughness:.93});
 const iris=new THREE.MeshStandardMaterial({color:spec.eyes,roughness:.37,metalness:.02});
 const detailMeshes=[];const silhouette=new THREE.Group();root.add(silhouette);const bodyPivot=new THREE.Group();silhouette.add(bodyPivot);
 const body=mesh(bodyPivot,sphere,coat,0,.54,-.07,.39,.37,.65);
 mesh(bodyPivot,sphere,under,0,.39,.3,.28,.24,.32); // soft chest
 mesh(bodyPivot,sphere,coat,0,.72,-.28,.37,.34,.42); // haunch
 if(spec.fluffy){ // three longhair breeds: small layered fur volumes, not per-strand simulation
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const tuft=mesh(bodyPivot,sphere,coat,side*(.18+i*.055),.59-i*.095,.24-i*.085,.12,.18,.12);
   tuft.rotation.z=side*(.2+i*.13);
  }
 }
 const headJoint=new THREE.Group();headJoint.position.set(0,.84,.43);bodyPivot.add(headJoint);
 mesh(headJoint,sphere,coat,0,0,0,.34,kitten?.35:.305,.325);
 const cheeks=[];for(const side of [-1,1]){
  const cheek=mesh(headJoint,sphere,under,side*.133,-.15,.263,.16,.115,.105);cheeks.push(cheek);detailMeshes.push(cheek);
 }
 mesh(headJoint,cone,noseMat,0,-.15,.375,.066,.085,.065).rotation.x=Math.PI/2;
 const mouth=mesh(headJoint,sphere,accent,0,-.227,.328,.05,.018,.019);
 const eyes=[];const ears=[];
 for(const side of [-1,1]){
  const eye=new THREE.Group();eye.position.set(side*.155,.052,.29);headJoint.add(eye);
  mesh(eye,sphere,under,0,0,0,.108,.112,.066);
  mesh(eye,sphere,iris,0,0,.052,.074,.081,.035);
  mesh(eye,sphere,pupilMat,0,-.001,.078,.034,.065,.016);
  detailMeshes.push(mesh(eye,sphere,glintMat,-.025,.036,.089,.022,.024,.009));
  eyes.push(eye);
  const ear=new THREE.Group();ear.position.set(side*.235,.245,-.005);headJoint.add(ear);
  mesh(ear,cone,coat,0,.12,0,.155*spec.ears,.31*spec.ears,.12*spec.ears);
  detailMeshes.push(mesh(ear,cone,innerMat,0,.115,.053,.097*spec.ears,.22*spec.ears,.021));
  ear.rotation.z=-side*.12;ears.push(ear);
 }
 detailMeshes.push(whiskers(headJoint));
 const legs=[];for(const front of [true,false])for(const side of [-1,1]){
  const x=side*.255,z=front?.37:-.49;
  const pivot=new THREE.Group();pivot.position.set(x,.4,z);silhouette.add(pivot);
  mesh(pivot,sphere,coat,0,-.15,0,.127,.26,.135);
  mesh(pivot,sphere,under,0,-.35,.095,.133,.085,.164);legs.push({pivot,front,side});
 }
 // Three tail joints, each pivots relative to the prior one, swaying independently.
 const tail=[],tailRoot=new THREE.Group();tailRoot.position.set(0,.65,-.63);silhouette.add(tailRoot);
 let joint=tailRoot;for(let i=0;i<3;i++){const seg=new THREE.Group();joint.add(seg);
  const part=mesh(seg,sphere,i===2?accent:coat,0,.23,-.09,.11+(spec.fluffy?.05:0),.3,.13+(spec.fluffy?.04:0));
  part.rotation.x=-.5;seg.position.y=i===0?0:.42;tail.push(seg);joint=seg}
 tailRoot.rotation.x=.4;
 const scale=spec.size||1;root.scale.setScalar(scale);
 let last={x:0,z:0,initialized:false},action='idle',actionUntil=0,mood='happy',specialUntil=0;
 let moodOverride=null,overrideUntil=0;
 const rig={
  root,bodyPivot,headJoint,ears,eyes,tail,legs,mouth,profile:spec,
  get action(){return action},get mood(){return mood},
  setDetail(high=true){for(const part of detailMeshes)part.visible=!!high},
  play(next,duration=2500,now=performance.now()){if(CAT_ACTIONS.includes(next)){action=next;actionUntil=now+duration;specialUntil=actionUntil}},
  react(next,duration=1700,now=performance.now()){if(CAT_MOODS.includes(next)){moodOverride=next;overrideUntil=now+duration}},
  animate(now,dt,position,{night=false,stats=null,racing=false}={}){
   const x=position.x,z=position.z;
   const delta=last.initialized?Math.hypot(x-last.x,z-last.z):0;last={x,z,initialized:true};
   const hunger=stats?.hunger??80,joy=stats?.joy??80,safety=stats?.safety??80;
   mood=now<overrideUntil?moodOverride:night?'sleepy':hunger<25?'hungry':joy<25?'sad':safety<25?'surprised':hunger<43?'tired':'happy';
   const moving=racing||delta>.0032,fast=racing||delta>.018;
   if(now>=specialUntil){const slot=Math.floor((now/1000+spec.size*23)/9);action=moving?(fast?'run':'walk'):night?'sleep':slot%7===0?'groom':slot%7===2?'stretch':slot%7===4?'sit':slot%7===6?'lie':'idle'}
   const walk=action==='walk'||action==='run',speed=action==='run'?14:9,t=now*.001;
   const legSwing=walk?Math.sin(t*speed):0;
   for(const leg of legs){leg.pivot.rotation.x=walk?legSwing*(leg.front?1:-1)*leg.side*(action==='run'?.68:.4):action==='groom'&&leg.front&&leg.side===1?Math.PI*.78+Math.sin(t*7)*.13:action==='stretch'&&leg.front?-.7:0;
    leg.pivot.rotation.z=action==='groom'&&leg.front&&leg.side===1?Math.sin(t*7)*.12:0;
    leg.pivot.scale.y=action==='sleep'||action==='lie'?.55:action==='sit'&&!leg.front?.66:1;}
   bodyPivot.rotation.x=action==='stretch'?.11:action==='lie'||action==='sleep'?-.08:0;
   bodyPivot.scale.y=action==='sit'?.82:action==='lie'?.57:action==='sleep'?.48:action==='stretch'?.73:1;
   silhouette.position.y=action==='jump'?Math.abs(Math.sin(t*4))*.34:walk?Math.abs(Math.sin(t*speed*2))*.018:0;
   headJoint.rotation.x=action==='groom'?.2+Math.sin(t*5)*.14:action==='sleep'?.29:action==='stretch'?.22:Math.sin(t*1.2)*.055;
   headJoint.rotation.z=action==='sleep'?.36:action==='groom'?.17:Math.sin(t*.8+spec.size)*.055;
   for(const [i,ear] of ears.entries()){
    ear.rotation.z=(i===0?1:-1)*(mood==='surprised'?.03:mood==='sad'?.5:.12)+Math.sin(t*2.1+i)*.045;
    ear.rotation.x=mood==='hungry'?.2:Math.sin(t*1.8+i)*.04;
   }
   for(const [i,eye] of eyes.entries()){const blink=Math.sin(t*2.4+i*.08+spec.size*6)>.985;
    eye.scale.y=action==='sleep'||mood==='sleepy'?.08:mood==='tired'?.55:mood==='sad'?.74:blink?.07:mood==='surprised'?1.18:1;
   }
   mouth.scale.x=mood==='happy'?1.15:mood==='sad'?.65:1;
   tailRoot.rotation.x=action==='sleep'?-1.2:mood==='sad'?-.5:.44;
   for(const [i,seg] of tail.entries()){seg.rotation.z=Math.sin(t*2.6-i*.8+spec.size)*(.16+i*.04)*(mood==='surprised'?1.8:1);seg.rotation.x=-.27+Math.sin(t*1.5-i)*.10}
  }
 };
 return rig;
}
export function upgradeResidentCats(cats,world){
 for(let i=0;i<cats.length&&i<CAT_ROSTER.length;i++){
  const c=cats[i],profile=CAT_ROSTER[i];
  // Existing early prototype meshes are children of the movement root only. At this
  // stage job decorations are NOT attached yet; keep root and gameplay references.
  for(const child of [...c.group.children])c.group.remove(child);
  const rig=createCatRig(profile);c.group.add(rig.root);c.visualRig=rig;c.name=profile.name;c.breed=profile.breed;
  c.personality=profile.personality;c.visualIndex=i;
 }
 return cats;
}
export function animateResidentCats(cats,now,dt,{night=false,stats=null,race=false,detail=true}={}){
 for(let i=0;i<cats.length;i++){const c=cats[i];c.visualRig?.setDetail(detail);c.visualRig?.animate(now,dt,c.group.position,{night,stats,racing:race&&i<6})}
}
