import {CAT_ROSTER,CAT_ACTIONS,CAT_MOODS} from './cat-rig.js';

/** The operator QA panel stays OUTSIDE the 9:16 livestream viewport. */
export function mountCatReview({cats,getKitten,camera}){
 const panel=document.querySelector('.panel');
 const section=document.createElement('details');section.className='cat-qa-panel';section.open=false;
 const title=document.createElement('summary');title.textContent='🐈 Kiểm tra 20 mèo mới + mèo con';section.appendChild(title);
 const description=document.createElement('p');description.textContent='Chọn mèo để zoom 12 giây và thử hoạt ảnh. Không ảnh hưởng hồ sơ, quà hay điểm làng.';section.appendChild(description);
 const select=document.createElement('select');select.setAttribute('aria-label','Chọn giống mèo');
 CAT_ROSTER.forEach((cat,i)=>{const opt=document.createElement('option');opt.value=String(i);opt.textContent=(i+1)+'. '+cat.name+' — '+cat.breed;select.appendChild(opt)});
 const kittenOption=document.createElement('option');kittenOption.value='20';kittenOption.textContent='21. Mèo con — Orange-White Kitten';select.appendChild(kittenOption);
 section.appendChild(select);
 const soloLabel=document.createElement('label');soloLabel.className='cat-qa-solo';
 const solo=document.createElement('input');solo.type='checkbox';solo.checked=false;soloLabel.appendChild(solo);
 soloLabel.appendChild(document.createTextNode(' Chỉ hiện mèo đang xem (chế độ kiểm tra)'));section.appendChild(soloLabel);
 const data=document.createElement('p');data.className='cat-qa-description';section.appendChild(data);
 const poseTitle=document.createElement('p');poseTitle.textContent='Hoạt ảnh';section.appendChild(poseTitle);
 const poses=document.createElement('div');poses.className='cat-qa-buttons';section.appendChild(poses);
 const labels={walk:'Đi',run:'Chạy',sit:'Ngồi',lie:'Nằm',sleep:'Ngủ cuộn',groom:'Rửa mặt',stretch:'Rướn',jump:'Nhảy/đáp',idle:'Đứng'};
 const moods=document.createElement('div');moods.className='cat-qa-buttons';section.appendChild(moods);
 const moodNames={happy:'Vui',sad:'Buồn',hungry:'Đói',tired:'Mệt',sleepy:'Buồn ngủ',surprised:'Ngạc nhiên'};
 let until=0,hidden=false;
 const target=()=>Number(select.value)===20?getKitten():cats[Number(select.value)]?.visualRig;
 function showInfo(){const id=Number(select.value);const c=id===20?getKitten()?.profile:CAT_ROSTER[id];data.textContent=c?(c.breed+' · mắt '+c.eyes+' · '+c.personality):'Chưa tải mèo';until=performance.now()+12000}
 select.onchange=showInfo;
 for(const pose of CAT_ACTIONS){const b=document.createElement('button');b.textContent=labels[pose];b.onclick=()=>{target()?.play(pose,4300);until=performance.now()+12000};poses.appendChild(b)}
 const moodLabel=document.createElement('p');moodLabel.textContent='Biểu cảm';section.appendChild(moodLabel);
 for(const mood of CAT_MOODS){const b=document.createElement('button');b.textContent=moodNames[mood];b.onclick=()=>{target()?.react(mood,4500);until=performance.now()+12000};moods.appendChild(b)}
 function restoreAll(){for(const cat of cats)cat.group.visible=true;const k=getKitten();if(k?.root?.parent)k.root.parent.visible=true}
 solo.onchange=()=>{if(!solo.checked){restoreAll();hidden=false}};
 const overview=document.createElement('button');overview.textContent='↩ Trở lại toàn cảnh';overview.onclick=()=>{until=0;restoreAll()};section.appendChild(overview);
 panel.appendChild(section);showInfo();until=0;
 return {render(now){if(now>=until){if(hidden){restoreAll();hidden=false}return}const id=Number(select.value);
  if(solo.checked){hidden=true;for(let i=0;i<cats.length;i++)cats[i].group.visible=i===id;const k=getKitten();if(k?.root?.parent)k.root.parent.visible=id===20}
  const pos=id===20?getKitten()?.root?.parent?.position:cats[id]?.group?.position;
  if(!pos)return;camera.position.set(pos.x+9,13,pos.z+12);camera.lookAt(pos.x,.54,pos.z);camera.zoom=2.45;camera.updateProjectionMatrix();
  // During operator inspection, orient the selected cat toward the preview camera.
  const actor=id===20?getKitten()?.root?.parent:cats[id]?.group;
  if(actor)actor.rotation.y=Math.atan2(9,12);
 }};
}
