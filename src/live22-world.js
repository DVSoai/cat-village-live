import * as THREE from 'three';
import {V22_W,V22_H} from './live22-core.js';
// Paints the ACTUAL 42x42 village terrain underneath houses, not just an external scoreboard.
// One InstancedMesh, 168 tiles, no textures, CPU color updates at most once per 200ms.
export function mountLive22World({world,model}){
 const geo=new THREE.BoxGeometry(2.65,.035,2.65);
 const material=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.65,depthWrite:false});
 const tiles=new THREE.InstancedMesh(geo,material,V22_W*V22_H);
 const obj=new THREE.Object3D(),c0=new THREE.Color('#528a71'),c1=new THREE.Color('#ffa46a'),c2=new THREE.Color('#67bfe4');
 tiles.name='V2.2 168 territory cells painted into village 3D';tiles.frustumCulled=false;tiles.renderOrder=2;
 for(let z=0;z<V22_H;z++)for(let x=0;x<V22_W;x++){
  const id=z*V22_W+x;obj.position.set(-19.2+(x+.5)*(38.4/V22_W),.075,-19.2+(z+.5)*(38.4/V22_H));obj.rotation.set(0,0,0);obj.scale.set(1,1,1);obj.updateMatrix();tiles.setMatrixAt(id,obj.matrix);
  tiles.setColorAt(id,c0);
 }
 tiles.instanceMatrix.needsUpdate=true;tiles.instanceColor.needsUpdate=true;world.add(tiles);
 // Living fox raid model visible within the expanded 3D village throughout the raid.
 const fox=new THREE.Group();fox.name='V2.2 co-op raid fox';world.add(fox);fox.position.set(-5,0,4);
 const fmat=new THREE.MeshStandardMaterial({color:'#d98950',roughness:.88});
 const cream=new THREE.MeshStandardMaterial({color:'#ffe9cc',roughness:.92});
 const eyeMat=new THREE.MeshStandardMaterial({color:'#29313c',roughness:.65});
 const egg=new THREE.SphereGeometry(1,9,7),earGeom=new THREE.ConeGeometry(1,1,5);
 function mk(g,m,x,y,z,sx,sy,sz){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);fox.add(o);return o}
 mk(egg,fmat,0,.52,0,.44,.42,.65);mk(egg,fmat,0,1.05,.38,.37,.36,.33);
 for(const side of [-1,1]){mk(earGeom,fmat,side*.25,1.39,.38,.14,.34,.14);mk(egg,eyeMat,side*.145,1.12,.68,.046,.06,.02)}
 mk(egg,cream,0,.91,.71,.24,.14,.23);const tail=mk(egg,fmat,-.38,.75,-.54,.3,.22,.48);
 let prev='',last=0;
 function render(now){
  const active=!!model.boss.active;fox.visible=active;
  if(active){const t=now*.001;fox.position.x=-5+Math.sin(t*.67)*1.4;fox.position.z=4+Math.cos(t*.5)*1.2;fox.position.y=Math.abs(Math.sin(t*2.1))*.07;fox.rotation.y=Math.sin(t*.75)*.35;tail.rotation.z=Math.sin(t*3)*.32;}
  if(now-last<180)return;last=now;
  const a=model.terrain,signature=Array.from(a).join('');if(signature===prev)return;prev=signature;
  for(let i=0;i<a.length;i++)tiles.setColorAt(i,a[i]===1?c1:a[i]===2?c2:c0);
  tiles.instanceColor.needsUpdate=true;
 }
 return {tiles,fox,render};
}
