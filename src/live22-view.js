// Three explicit LIVE overlay display states, persisted independently of gameplay.
export const LIVE_WAR_VIEW_KEY='catVillageLiveWarView22';
export const LIVE_WAR_VIEWS=Object.freeze(['compact','expanded','hidden']);
export function normalizeLiveWarView(value){return LIVE_WAR_VIEWS.includes(value)?value:'compact'}
export function readLiveWarView(storage){try{return normalizeLiveWarView(storage?.getItem(LIVE_WAR_VIEW_KEY))}catch{return 'compact'}}
export function writeLiveWarView(storage,value){const mode=normalizeLiveWarView(value);try{storage?.setItem(LIVE_WAR_VIEW_KEY,mode)}catch{}return mode}
export function compactLiveWarStats(snapshot,{hideNames=false}={}){
 const s=snapshot??{},now=Number(s.time)||0;
 const hp=Math.max(0,Number(s.boss?.hp)||0),max=Math.max(1,Number(s.boss?.max)||400);
 const raceSeconds=Math.max(0,Math.ceil(((Number(s.race?.end)||now)-now)/1000));
 const territory={cam:Math.max(0,Number(s.territory?.cam)||0),xanh:Math.max(0,Number(s.territory?.xanh)||0)};
 const top=s.top?.[0];
 return {hp,max,raceTime:String(Math.floor(raceSeconds/60)).padStart(2,'0')+':'+String(raceSeconds%60).padStart(2,'0'),
   cam:territory.cam,xanh:territory.xanh,
   leader:hideNames?'Đang ẩn tên':top?String(top.name).slice(0,18)+' · '+(Number(top.score)||0)+'đ':'Chưa có người chơi'};
}
