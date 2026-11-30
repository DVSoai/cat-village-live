import * as THREE from 'three';
/** V2.1 built environment: 42 x 42 world units vs V1.2's 24 x 26 = 2.83x ground area.
 * Most repeated vegetation is instanced, and all district structures share geometry/materials.
 */
export const VILLAGE21_SIZE=42;
export const DISTRICTS21=[
 {id:'homes',name:'KHU NHÀ MÈO',x:-14,z:-13,icon:'🏠'},
 {id:'market',name:'CHỢ LÀNG',x:9,z:-13,icon:'🧺'},
 {id:'farm',name:'RUỘNG RAU',x:-15,z:5,icon:'🌾'},
 {id:'pond',name:'AO CÁ',x:8,z:8,icon:'🐟'},
 {id:'kitchen',name:'BẾP & LÒ BÁNH',x:-4,z:-10,icon:'🥐'},
 {id:'workshop',name:'XƯỞNG MÈO',x:15,z:-3,icon:'🪚'},
 {id:'school',name:'TRƯỜNG MÈO',x:-13,z:15,icon:'🎓'},
 {id:'clinic',name:'NHÀ THUỐC',x:-3,z:15,icon:'🌿'},
 {id:'festival',name:'SÂN LỄ HỘI',x:3,z:2,icon:'🎪'},
 {id:'harbor',name:'BẾN THUYỀN',x:15,z:15,icon:'⛵'},
 {id:'hill',name:'ĐỒI HOA',x:-17,z:19,icon:'🌸'},
 {id:'bamboo',name:'RỪNG TRE',x:-19,z:-1,icon:'🎋'},
 {id:'plaza',name:'QUẢNG TRƯỜNG',x:0,z:0,icon:'🏡'}
];
const raw=(v)=>Math.sin(v*93.17+12.8)*43758.5453%1;
const rnd=(v)=>Math.abs(raw(v));
const mat=(color,roughness=.92)=>new THREE.MeshStandardMaterial({color,roughness});
const cube=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(1,7,6),cone=new THREE.ConeGeometry(1,1,5),cylinder=new THREE.CylinderGeometry(1,1,1,6);
const mats={grass:mat('#8dbb78'),earth:mat('#6d975e'),stone:mat('#dbcda5'),wood:mat('#9f704e'),roof:mat('#cf8d77'),roof2:mat('#83a8a4'),cream:mat('#f5ddba'),green:mat('#659d68'),dark:mat('#416653'),blue:mat('#7bbec7'),gold:mat('#f6d06d'),coral:mat('#e1a1a0'),flower:mat('#efa5b4'),water:mat('#76c8d6',.3)};
function part(root,geo,material,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.receiveShadow=false;o.castShadow=false;root.add(o);return o}
function label(group,text){const cv=document.createElement('canvas');cv.width=420;cv.height=68;const ctx=cv.getContext('2d');ctx.fillStyle='#203f35';ctx.fillRect(0,0,420,68);ctx.strokeStyle='#f7dba1';ctx.lineWidth=5;ctx.strokeRect(5,5,410,58);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 29px sans-serif';ctx.fillStyle='#fff7df';ctx.fillText(text,210,35,400);
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false}));s.position.set(0,3.5,0);s.scale.set(3.7,.6,1);group.add(s);return s}
function cottage(root,x,z,i=0){const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const wall=i%3===0?mats.cream:i%3===1?mats.coral:mats.stone;
 part(g,cube,wall,0,.77,0,1.6,1.5,1.35);const roof=part(g,cone,i%2?mats.roof2:mats.roof,0,1.85,0,1.37,1.04,1.35);roof.rotation.y=Math.PI/4;
 part(g,cube,mats.wood,0,.45,.71,.48,.85,.075);for(const dx of [-.53,.53])part(g,cube,mats.blue,dx,1.13,.72,.29,.31,.07);return g}
function treeInstance(root,count=95){const trunk=new THREE.InstancedMesh(cylinder,mats.wood,count),crown=new THREE.InstancedMesh(sphere,mats.green,count),temp=new THREE.Object3D();let n=0;
 for(let i=0;i<count*4&&n<count;i++){const x=rnd(i+11)*40-20,z=rnd(i*2+43)*40-20;const close=DISTRICTS21.some(d=>Math.hypot(d.x-x,d.z-z)<3.1);if(close||Math.abs(x)<1.7||Math.abs(z)<1.7)continue;
  const h=1+rnd(i+61)*.6;temp.position.set(x,h*.5,z);temp.scale.set(.16,h,.16);temp.updateMatrix();trunk.setMatrixAt(n,temp.matrix);
  temp.position.set(x,h+0.65,z);temp.scale.set(.75+rnd(i+99)*.4,.8,.7);temp.updateMatrix();crown.setMatrixAt(n,temp.matrix);n++}
 trunk.count=n;crown.count=n;trunk.instanceMatrix.needsUpdate=true;crown.instanceMatrix.needsUpdate=true;root.add(trunk,crown);return n}
function flowers(root,count=130){const petals=new THREE.InstancedMesh(sphere,mats.flower,count),temp=new THREE.Object3D();let n=0;for(let i=0;i<count*4&&n<count;i++){const x=rnd(i*5+11)*40-20,z=rnd(i*13+18)*40-20;const near=DISTRICTS21.some(d=>Math.hypot(d.x-x,d.z-z)<3.9);if(!near||Math.abs(x)<.8||Math.abs(z)<.8)continue;temp.position.set(x,.15+rnd(i)*.15,z);temp.scale.set(.13,.15,.13);temp.updateMatrix();petals.setMatrixAt(n++,temp.matrix)}petals.count=n;petals.instanceMatrix.needsUpdate=true;root.add(petals)}
function district(root,d,i){const g=new THREE.Group();g.position.set(d.x,0,d.z);root.add(g);part(g,cube,i%3?mats.grass:mats.earth,0,-.08,0,6.1,.16,5.3);
 const houses=['homes','market','kitchen','workshop','school','clinic'];if(houses.includes(d.id)){cottage(g,-1.25,-1.1,i);cottage(g,1.2,-.5,i+1)}
 if(!houses.includes(d.id))cottage(g,-1.85,-1.45,i+3);
 for(const dx of [-2.55,2.55]){part(g,cylinder,mats.wood,dx,.9,-2,.065,1.8,.065);part(g,sphere,mats.gold,dx,1.85,-2,.23,.26,.23)}
 part(g,cube,mats.wood,1.35,.31,2,1.05,.17,.4);for(const dx of [.95,1.75])part(g,cube,mats.wood,dx,.14,2,.1,.3,.25);
 if(d.id==='homes'){cottage(g,-1.2,1.15,2);cottage(g,1.3,1.35,1)}
 if(d.id==='farm'||d.id==='hill'){for(let k=0;k<24;k++){const x=(k%6-2.5)*.83,z=(Math.floor(k/6)-1.5)*1.0;part(g,cube,mats.earth,x,.045,z,.62,.09,.63);part(g,sphere,k%3?mats.green:mats.gold,x,.29,z,.22,.27,.22)}}
 if(d.id==='bamboo'){for(let k=0;k<18;k++){const x=(k%6-2.5)*.78,z=(Math.floor(k/6)-1)*1.3;part(g,cylinder,mats.green,x,1.05,z,.08,2.1,.08);part(g,cone,mats.dark,x,2.17,z,.2,.55,.2)}}
 if(d.id==='pond'||d.id==='harbor'){part(g,cylinder,mats.water,0,.06,1,2.3,.085,2.25);for(let k=0;k<6;k++)part(g,cube,mats.wood,-2+k*.78,.14,-.7,.65,.15,1.7)}
 if(d.id==='festival'||d.id==='plaza'){part(g,cylinder,mats.stone,0,.09,0,2.2,.16,2.2);for(let k=0;k<8;k++){const a=k*Math.PI/4;part(g,sphere,k%2?mats.gold:mats.coral,Math.cos(a)*2.2,2,Math.sin(a)*2.2,.23,.28,.23);part(g,cylinder,mats.wood,Math.cos(a)*2.2,1,Math.sin(a)*2.2,.06,2,.06)}}
 if(d.id==='kitchen'){part(g,cube,mats.wood,0,.46,1.25,1.3,.75,.75);part(g,cylinder,mats.gold,0,.94,1.25,.55,.16,.55)}
 if(d.id==='workshop'){for(let k=0;k<6;k++)part(g,cube,mats.wood,(k%3-1)*.9,.3,1.25+Math.floor(k/3)*.43,.75,.4,.36)}
 if(d.id==='market'){for(let k=-1;k<=1;k++){part(g,cube,mats.wood,k*.93,.47,1.2,.78,.8,.66);part(g,cube,k%2?mats.gold:mats.coral,k*.93,.97,1.2,.86,.13,.78)}}
 if(d.id==='school'){for(let k=-1;k<=1;k++)part(g,cube,mats.stone,k*.85,.38,1.3,.7,.17,.5)}
 if(d.id==='clinic'){for(let k=-1;k<=1;k++)part(g,sphere,mats.green,k*.83,.48,1.2,.38,.45,.4)}
 label(g,d.name);return g}
export const INTERACTABLES21=[
 {id:'well',x:3.2,z:-1.2,label:'💧 Giếng làng',emoji:'💦'},
 {id:'bridge',x:4.7,z:5.0,label:'🌉 Cầu gỗ',emoji:'🌉'},
 {id:'boat',x:15,z:15,label:'⛵ Thuyền',emoji:'⛵'},
 {id:'oven',x:-4,z:-10,label:'🥐 Lò bánh',emoji:'🥐'},
 {id:'fish-crate',x:8,z:8,label:'🐟 Thùng cá',emoji:'🐟'},
 {id:'garden',x:-17,z:19,label:'🌼 Vườn hoa',emoji:'🌸'},
 {id:'bench',x:-14,z:-13,label:'🪑 Ghế đá',emoji:'💗'},
 {id:'lantern',x:3,z:2,label:'🏮 Đèn lồng',emoji:'🏮'}
];
export function createVillage21({world,camera,renderer,screen,announce=()=>{},burst=()=>{}}){
 const root=new THREE.Group();root.name='V2.1 expanded living village';world.add(root);
 part(root,cube,mats.grass,0,-.415,0,VILLAGE21_SIZE,.8,VILLAGE21_SIZE);part(root,cube,mats.earth,0,-1.13,0,VILLAGE21_SIZE+.5,.18,VILLAGE21_SIZE+.5);
 for(let i=-20;i<=20;i+=4){part(root,cube,mats.stone,i,.01,0,1,.055,40);part(root,cube,mats.stone,0,.01,i,40,.055,1)}
 const districtMeshes=DISTRICTS21.map((d,i)=>district(root,d,i));const treeCount=treeInstance(root,112);flowers(root,175);
 const interactive=[];for(const spot of INTERACTABLES21){const prop=new THREE.Group();prop.position.set(spot.x,0,spot.z);root.add(prop);
  if(spot.id==='well')part(prop,cylinder,mats.stone,0,.65,0,.67,1.3,.67);
  else if(spot.id==='bridge')part(prop,cube,mats.wood,0,.32,0,1.7,.22,1.1);
  else if(spot.id==='boat')part(prop,cube,mats.wood,0,.38,0,1.65,.35,.7);
  else if(spot.id==='oven')part(prop,cube,mats.coral,0,.5,0,1.1,1.0,.95);
  else if(spot.id==='fish-crate')part(prop,cube,mats.wood,0,.37,0,.85,.7,.7);
  else if(spot.id==='garden')part(prop,sphere,mats.flower,0,.44,0,.7,.3,.7);
  else if(spot.id==='bench')part(prop,cube,mats.stone,0,.46,0,1.3,.17,.6);
  else part(prop,sphere,mats.gold,0,1.15,0,.3,.42,.3);
  interactive.push({...spot,group:prop});}
 const anchors={...Object.fromEntries(DISTRICTS21.map(d=>[d.id,[d.x,d.z]]))};
 let target=new THREE.Vector3(0,0,0),manual=false,desiredZoom=.84,grab=null,activeUntil=0;
 const zoomTo=(x,z,zoom=1.2)=>{target.set(x,0,z);desiredZoom=Math.max(.58,Math.min(2.5,zoom));manual=true;activeUntil=performance.now()+16000};
 const canvas=renderer.domElement;
 // Pointer-based isometric pan and zoom with no touch overlay or event capture on HUD.
 canvas.addEventListener('pointerdown',e=>{grab={x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture?.(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!grab)return;const dx=e.clientX-grab.x,dy=e.clientY-grab.y;if(Math.abs(dx)+Math.abs(dy)>2)grab.moved=true;
  const k=24/(Math.max(1,canvas.clientWidth)*Math.max(.6,desiredZoom));target.x=Math.max(-19,Math.min(19,target.x-(dx+dy)*k*.8));target.z=Math.max(-19,Math.min(19,target.z+(dx-dy)*k*.8));grab.x=e.clientX;grab.y=e.clientY;manual=true;activeUntil=performance.now()+90000});
 canvas.addEventListener('pointerup',e=>{if(grab&&!grab.moved){const rect=canvas.getBoundingClientRect();const nx=(e.clientX-rect.left)/rect.width-.5,ny=(e.clientY-rect.top)/rect.height-.5;const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(nx*2,-ny*2),camera);const hit=new THREE.Vector3();const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);const valid=ray.ray.intersectPlane(plane,hit);const x=valid?hit.x:999,z=valid?hit.z:999;let nearest=null,dist=2.2;for(const spot of interactive){const d=Math.hypot(spot.x-x,spot.z-z);if(d<dist){nearest=spot;dist=d}}if(nearest){announce(nearest.label+' đang hoạt động!');burst(nearest.x,nearest.z,nearest.emoji,9);zoomTo(nearest.x,nearest.z,1.25)}}grab=null});
 canvas.addEventListener('wheel',e=>{e.preventDefault();desiredZoom=Math.max(.55,Math.min(2.6,desiredZoom*(e.deltaY>0?.88:1.12)));manual=true;activeUntil=performance.now()+90000},{passive:false});
 canvas.addEventListener('dblclick',()=>{target.set(0,0,0);desiredZoom=.7;manual=true;activeUntil=performance.now()+90000});
 const panel=document.querySelector('.panel');const info=document.createElement('section');info.className='v21-map-panel';
 info.innerHTML='<h3>🗺️ V2.1 — Bản đồ 42×42</h3><p>13 khu sống động · Di chuột kéo / chạm kéo để di chuyển · Lăn chuột để zoom · Nhấp vật trong làng để tương tác.</p><div class="v21-map-tools"><button id="v21-overview">🌏 Toàn cảnh</button><button id="v21-reset">🏠 Về quảng trường</button></div><div id="v21-districts" class="v21-district-list"></div><p>Người xem gõ <b>!tham cho</b>, <b>!tham ruong</b>, <b>!tham truong</b>, <b>!tham ben</b>… để camera ghé khu.</p>';
 panel.appendChild(info);const buttons=info.querySelector('#v21-districts');for(const d of DISTRICTS21){const b=document.createElement('button');b.textContent=d.icon+' '+d.name;b.onclick=()=>zoomTo(d.x,d.z,1.3);buttons.appendChild(b)}
 info.querySelector('#v21-overview').onclick=()=>zoomTo(0,0,.64);
 info.querySelector('#v21-reset').onclick=()=>zoomTo(0,0,1.1);
 const commands={cho:'market',ruong:'farm',truong:'school',ben:'harbor',ho:'pond',hoa:'hill',tre:'bamboo',nha:'homes',thuoc:'clinic',xuong:'workshop',bep:'kitchen',hoi:'festival',quangtruong:'plaza'};
 function handle(type,user,payload){if(type!=='chat')return false;const txt=(typeof payload==='string'?payload:payload?.text||'').trim().toLowerCase();const m=txt.match(/^!tham\s+([a-z]+)$/);if(m&&commands[m[1]]){const d=DISTRICTS21.find(v=>v.id===commands[m[1]]);zoomTo(d.x,d.z,1.24);announce('🗺️ '+String(user).slice(0,28)+' ghé '+d.name);return true}
  const x=txt.match(/^!dung\s+(gieng|cau|thuyen|lo|ca|hoa|ghe|den)$/);const lookup={gieng:'well',cau:'bridge',thuyen:'boat',lo:'oven',ca:'fish-crate',hoa:'garden',ghe:'bench',den:'lantern'};if(x){const v=interactive.find(v=>v.id===lookup[x[1]]);if(v){zoomTo(v.x,v.z,1.35);burst(v.x,v.z,v.emoji,10);announce('✨ '+String(user).slice(0,28)+' dùng '+v.label);return true}}return false}
 function render(now,dt){if(manual){camera.position.set(target.x+23,target.y+30,target.z+30);camera.lookAt(target.x,0,target.z);camera.zoom=desiredZoom;camera.updateProjectionMatrix();if(now>activeUntil){manual=false;camera.zoom=1;camera.updateProjectionMatrix()}}
  for(let i=0;i<interactive.length;i++){const o=interactive[i];if(i%2===0)o.group.rotation.y=Math.sin(now*.0008+i)*.06}}
 return {size:VILLAGE21_SIZE,area:VILLAGE21_SIZE**2,treeCount,districts:DISTRICTS21,anchors,handle,render,zoomTo,root};
}
