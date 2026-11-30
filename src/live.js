// V2.0-2 TikFinity local Event API adapter.
// Official desktop endpoint: ws://localhost:21213/ (TikFinity must run on broadcasting PC).
// No credentials/tokens/stream key are read or saved.
const bounded=(v,fallback=1,max=1000)=>{const n=Number(v);return Number.isFinite(n)?Math.max(1,Math.min(max,Math.floor(n))):fallback};
export const cleanViewerName=value=>String(value??'Khách').normalize('NFKC').replace(/[<>\x00-\x1F\x7F]/g,'').replace(/\s+/g,' ').trim().slice(0,28)||'Khách';
const avatarURL=value=>{try{const u=new URL(String(value));return u.protocol==='https:'&&u.href.length<=512?u.href:''}catch{return ''}};
const giftClass=(name,coins)=>{
 if(/\brose\b|hoa hồng|🌹/iu.test(name))return 'gift_rose';
 if(coins>=100)return 'gift_super';
 return 'gift_food';
};
export function normalizeEvent(message){
 if(!message||typeof message!=='object')return null;
 const d=message.data??{},type=String(message.event??message.type??'').toLowerCase();
 const user=cleanViewerName(d.uniqueId??d.user?.uniqueId??d.nickname??d.user?.nickname??'Khách');
 const avatar=avatarURL(d.profilePictureUrl??d.user?.profilePictureUrl);
 const avatarFields=avatar?{avatar}:{};
 if(type==='chat'||type==='comment')return {type:'chat',user,data:String(d.comment??d.text??'').replace(/[<>\x00-\x1F\x7F]/g,'').slice(0,100),...avatarFields};
 if(type==='like')return {type:'like',user,data:bounded(d.likeCount??d.count),...avatarFields};
 if(type==='follow')return {type:'follow',user,data:null,...avatarFields};
 if(type!=='gift')return null;
 // TikFinity forwards combo streak updates; settle only after repeatEnd.
 if(Number(d.giftType)===1&&!d.repeatEnd)return null;
 const giftName=String(d.giftName??d.gift?.name??'').trim().slice(0,80),diamonds=Number(d.diamondCount??d.gift?.diamondCount??0),count=bounded(d.repeatCount);
 const coins=Number.isFinite(diamonds)&&diamonds>0?diamonds:0;
 const result={type:giftClass(giftName.toLowerCase(),coins),user,data:count,giftName,...(coins?{coins}:{}),...avatarFields};
 // giftId identifies gift PRODUCT, not a unique transaction; never dedupe on giftId.
 const id=d.msgId??d.eventId??d.transactionId;
 if(id!==undefined&&id!==null&&String(id).length<100)result.id=String(id);
 return result;
}
export function createEventGate({now=()=>Date.now(),maxUsers=600,maxIds=1000}={}){
 const times=new Map(),seen=new Map(),mins={chat:350,like:100,follow:5000};
 let accepted=0,rejected=0;
 return {accept(event){if(!event)return false;const t=now(),key=event.type+'|'+event.user;
  // Gift IDs dedupe repeated delivery, never dedupe distinct paid gifts by user alone.
  if(event.type.startsWith('gift_')&&event.id){if(seen.has(event.id)){rejected++;return false}seen.set(event.id,t)}
  const last=times.get(key),gap=mins[event.type]||0;
  if(gap&&last!==undefined&&t-last<gap){rejected++;return false}
  times.set(key,t);
  if(times.size>maxUsers){const oldest=times.keys().next().value;times.delete(oldest)}
  if(seen.size>maxIds){const oldest=seen.keys().next().value;seen.delete(oldest)}
  accepted++;return true
 },stats(){return {accepted,rejected,trackedUsers:times.size,seenGiftIds:seen.size}},clear(){times.clear();seen.clear()}};
}
export function connectLive({url,onEvent,onStatus,Socket=globalThis.WebSocket,gate=createEventGate(),setDelay=setTimeout,clearDelay=clearTimeout,now=()=>Date.now()}){
 let socket,timer,stopped=false,delay=1000,generation=0;
 const status=s=>{if(!stopped||s==='stopped')onStatus?.(s)};
 function retry(){clearDelay(timer);if(stopped)return;const wait=delay;delay=Math.min(30000,delay*2);timer=setDelay(start,wait)}
 function start(){
  if(stopped)return;const myGen=++generation;status('connecting');
  try{socket=new Socket(url)}catch{status('error');retry();return}
  socket.onopen=()=>{if(stopped||myGen!==generation)return;delay=1000;status('connected')};
  socket.onmessage=e=>{if(stopped||myGen!==generation)return;try{
   if(typeof e.data!=='string'||e.data.length>32_000)return;
   const event=normalizeEvent(JSON.parse(e.data));
   if(event&&gate.accept(event))onEvent?.(event);
  }catch{/* Malformed or untrusted event: ignore without crashing livestream. */}};
  socket.onerror=()=>{if(!stopped&&myGen===generation)status('error')};
  socket.onclose=()=>{if(stopped||myGen!==generation)return;status('disconnected');retry()};
 }
 start();
 return ()=>{stopped=true;++generation;clearDelay(timer);if(socket){socket.onclose=null;try{socket.close()}catch{}}status('stopped')};
}
