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
 let prev='',last=0;
 function render(now){if(now-last<180)return;last=now;
  const a=model.terrain,signature=Array.from(a).join('');if(signature===prev)return;prev=signature;
  for(let i=0;i<a.length;i++)tiles.setColorAt(i,a[i]===1?c1:a[i]===2?c2:c0);
  tiles.instanceColor.needsUpdate=true;
 }
 return {tiles,render};
}
