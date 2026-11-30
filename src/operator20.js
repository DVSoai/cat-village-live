import {makeBackup,importBackup,restorePrevious,resetDailyProgress} from './backup20.js';
// Broadcaster controls remain outside the game canvas. Standalone ?overlay=1
// hides the panel; use ?overlay=1&autolive=1 on the SAME PC as TikFinity Desktop.
export function mountOperator20({screen,storage=localStorage,getModels=()=>({}),getQAReport=()=>({}),onMessage=()=>{}}={}){
 const panel=document.querySelector('.panel');
 const url=new URL(location.href);
 const overlay=url.searchParams.get('overlay')==='1';
 document.body.classList.toggle('overlay-mode',overlay);
 const stored=(()=>{try{return JSON.parse(storage.getItem('catVillageOperator20')||'{}')}catch{return {}}})();
 const state={voiceEnabled:false,hideNames:overlay?url.searchParams.get('hideNames')==='1':!!stored.hideNames,paused:false,pauseStarted:0};
 const controls=document.createElement('section');controls.className='operator20';
 controls.innerHTML='<h3>🎛️ V2.0 — Bảng vận hành LIVE</h3><p>Để thu khung hình 9:16, dùng ?overlay=1&autolive=1. Chức năng lưu/khôi phục chỉ hoạt động trong trình duyệt này.</p><label><input type="checkbox" id="op20-voice"> 🔊 Cho phép xướng tên bằng tiếng Việt</label><label><input type="checkbox" id="op20-hide"> 🙈 Ẩn tên người xem trên khung LIVE</label><label><input type="checkbox" id="op20-pause"> ⏸️ Tạm dừng lịch sự kiện</label><div class="op20-buttons"><button id="op20-export">💾 Xuất JSON</button><button id="op20-import">📤 Nhập JSON</button><button id="op20-restore">↩ Khôi phục gần nhất</button><button id="op20-reset">🔄 Reset nhiệm vụ ngày</button><button id="op20-qa">📊 Xuất báo cáo FPS/2 giờ</button></div><input id="op20-file" type="file" accept="application/json,.json" hidden><p class="op20-status" id="op20-status" role="status"></p>';
 panel.appendChild(controls);
 const status=text=>{controls.querySelector('#op20-status').textContent=String(text);onMessage(text)};
 const voice=controls.querySelector('#op20-voice'),hide=controls.querySelector('#op20-hide'),pause=controls.querySelector('#op20-pause');
 function applyVisibility(){screen.classList.toggle('privacy-names',state.hideNames)}
 function storePrefs(){try{storage.setItem('catVillageOperator20',JSON.stringify({hideNames:state.hideNames}))}catch{}}
 voice.onchange=()=>{state.voiceEnabled=voice.checked;status(state.voiceEnabled?'Đã bật xướng tên (nếu có giọng vi-VN trên máy).':'Đã tắt xướng tên.')};
 hide.checked=state.hideNames;applyVisibility();hide.onchange=()=>{state.hideNames=hide.checked;applyVisibility();storePrefs()};
 function resumeAfterPause(){
  const ms=Math.max(0,Date.now()-state.pauseStarted);
  const {retention,village,events,careers,live22}=getModels();
  if(retention){for(const key of ['microAt','majorAt','milestoneAt'])retention.events[key]+=ms;if(retention.activeCrisis)retention.activeCrisis.until+=ms;retention.lastTime+=ms;retention.lastFlush+=ms}
  if(village){village.nextRaceAt+=ms;village.nextGoldenAt+=ms;if(village.data.race?.startedAt)village.data.race.startedAt+=ms;if(village.data.race?.finishAt)village.data.race.finishAt+=ms;if(village.data.goldenAt)village.data.goldenAt+=ms}
  if(events){for(const key of ['nextMini','nextChest','nextWeather','festivalUntil','chestUntil','weatherUntil'])if(events[key])events[key]+=ms;if(events.active?.until)events.active.until+=ms;if(events.active?.started)events.active.started+=ms}
  if(careers)careers.nextAt+=ms;
  if(live22){live22.territory.end+=ms;live22.race.end+=ms;live22.boss.end+=ms;live22.quiz.nextAt+=ms;if(live22.quiz.question)live22.quiz.until+=ms}
 }
 pause.onchange=()=>{if(pause.checked){state.paused=true;state.pauseStarted=Date.now();status('⏸️ Đang tạm dừng lịch sự kiện')}else{resumeAfterPause();state.paused=false;status('▶️ Đã tiếp tục lịch sự kiện')}};
 controls.querySelector('#op20-export').onclick=()=>{try{const json=makeBackup(storage);const blob=new Blob([json],{type:'application/json'});const link=document.createElement('a');const objectURL=URL.createObjectURL(blob);link.href=objectURL;link.download='cat-village-backup-'+new Date().toISOString().slice(0,10)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(objectURL),1000);status('Đã xuất tệp sao lưu JSON.')}catch(e){status('Lỗi xuất: '+e.message)}};
 const file=controls.querySelector('#op20-file');controls.querySelector('#op20-import').onclick=()=>file.click();
 file.onchange=async()=>{const selected=file.files?.[0];if(!selected)return;if(selected.size>2_000_000){status('Tệp vượt 2 MB');return}
  if(!confirm('Nhập tệp sao lưu sẽ thay dữ liệu làng hiện tại. Bản cũ được giữ làm sao lưu gần nhất. Tiếp tục?'))return;
  try{const result=importBackup(storage,await selected.text());status('Đã nhập '+result.applied.length+' phần dữ liệu. Đang tải lại…');location.reload()}catch(e){status('Lỗi nhập JSON: '+e.message)}};
 controls.querySelector('#op20-qa').onclick=()=>{try{const data=JSON.stringify(getQAReport(),null,2);const blob=new Blob([data],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='cat-village-qa-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Đã xuất báo cáo FPS, sự kiện, lỗi runtime, thời lượng.')}catch(e){status('Lỗi báo cáo: '+e.message)}};
 controls.querySelector('#op20-restore').onclick=()=>{if(!confirm('Khôi phục bản sao lưu gần nhất và tải lại?'))return;try{const n=restorePrevious(storage);status('Đã khôi phục '+n+' phần dữ liệu');location.reload()}catch(e){status('Lỗi khôi phục: '+e.message)}};
 controls.querySelector('#op20-reset').onclick=()=>{if(!confirm('Reset CHỈ nhiệm vụ ngày hôm nay? Điểm và bộ sưu tập vẫn giữ.'))return;try{resetDailyProgress(storage);location.reload()}catch(e){status('Lỗi reset: '+e.message)}};
 if(overlay)controls.hidden=true;
 return state;
}
