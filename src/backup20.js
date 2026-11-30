// V2.0-4 offline backup: whitelist public gameplay state only.
// Never export TikTok session secrets, WebSocket credentials, browser storage wholesale.
export const GAME_SAVE_KEYS=Object.freeze([
 'catVillageV1','catVillageV11','catVillageRetention11','catVillageV12','catVillageEvents12','catVillageProgress12','catVillageGames21','catVillageLive22'
]);
export const BACKUP_SCHEMA='cat-village-live/v2';
export const LATEST_BACKUP_KEY='catVillageLastBackup20';
const MAX_BYTES=2_000_000;
export function validateBackup(data){
 if(!data||typeof data!=='object'||data.schema!==BACKUP_SCHEMA||!data.saves||typeof data.saves!=='object'||Array.isArray(data.saves))throw Error('Bản sao lưu không đúng định dạng Cat Village V2');
 const keys=Object.keys(data.saves);if(keys.length<1||keys.some(x=>!GAME_SAVE_KEYS.includes(x)))throw Error('Bản sao lưu có key không hợp lệ');
 function assertSafeTree(value,depth=0,counter={n:0}){if(++counter.n>20000||depth>24)throw Error('Bản sao lưu quá phức tạp');if(!value||typeof value!=='object')return;for(const k of Object.keys(value)){if(['__proto__','constructor','prototype'].includes(k))throw Error('Key dữ liệu không an toàn');assertSafeTree(value[k],depth+1,counter)}}
 for(const key of keys){const value=data.saves[key];if(typeof value!=='string'||value.length>MAX_BYTES)throw Error('Dữ liệu quá lớn hoặc sai định dạng');const parsed=JSON.parse(value);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Lưu game phải là object JSON');assertSafeTree(parsed)}
 return true;
}
export function makeBackup(storage,{now=()=>Date.now()}={}){
 const saves=Object.create(null);
 for(const key of GAME_SAVE_KEYS){const value=storage.getItem(key);if(value){try{const parsed=JSON.parse(value);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))saves[key]=value}catch{}}}
 const payload={schema:BACKUP_SCHEMA,createdAt:new Date(now()).toISOString(),saves};
 if(!Object.keys(saves).length)throw Error('Chưa có dữ liệu làng để xuất');validateBackup(payload);
 const text=JSON.stringify(payload);if(text.length>MAX_BYTES)throw Error('Sao lưu quá lớn');return text;
}
export function importBackup(storage,json,{now=()=>Date.now()}={}){
 if(typeof json!=='string'||json.length>MAX_BYTES)throw Error('Tệp sao lưu vượt giới hạn');
 const payload=JSON.parse(json);validateBackup(payload);
 // Prepare a rollback snapshot before any mutation.
 let previous=null;try{previous=makeBackup(storage,{now})}catch{}
 if(previous)storage.setItem(LATEST_BACKUP_KEY,previous);
 const applied=[];
 try{for(const key of GAME_SAVE_KEYS){if(!Object.hasOwn(payload.saves,key))continue;storage.setItem(key,payload.saves[key]);applied.push(key)}}
 catch(err){if(previous){const backup=JSON.parse(previous);for(const key of GAME_SAVE_KEYS)if(Object.hasOwn(backup.saves,key))storage.setItem(key,backup.saves[key])}throw err}
 return {applied,createdAt:payload.createdAt};
}
export function restorePrevious(storage){const raw=storage.getItem(LATEST_BACKUP_KEY);if(!raw)throw Error('Chưa có bản sao lưu gần nhất');const parsed=JSON.parse(raw);validateBackup(parsed);for(const key of GAME_SAVE_KEYS)if(Object.hasOwn(parsed.saves,key))storage.setItem(key,parsed.saves[key]);return Object.keys(parsed.saves).length}
export function resetDailyProgress(storage,dateKey=''){
 const key='catVillageRetention11';const raw=storage.getItem(key);if(!raw)throw Error('Chưa có nhiệm vụ ngày');const data=JSON.parse(raw);
 data.daily={day:dateKey,chats:0,likes:0,help:0,harvest:0,completed:[false,false,false]};storage.setItem(key,JSON.stringify(data));return true;
}
