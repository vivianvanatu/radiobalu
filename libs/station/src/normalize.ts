import {type LiveSnapshot,type ProviderTrack,LOGO_URL,STREAM_URL,STREAM_URLS} from '../../contracts/src/station.js';
const clean=(value:unknown):string|null=>typeof value==='string'&&value.trim()&&Array.from(value.trim()).length<=512&&!/[\u0000-\u001f]/.test(value)?value.trim():null;
export function approvedStream(value:unknown):string{if(typeof value!=='string')return STREAM_URL;try{const url=new URL(value);return !url.username&&!url.password&&STREAM_URLS.includes(url.href)?url.href:STREAM_URL}catch{return STREAM_URL}}
export function normalizeProvider(input:unknown,now=Date.now()):{snapshot:LiveSnapshot;history:ProviderTrack[]}{
 const data=input&&typeof input==='object'&&!Array.isArray(input)?input as Record<string,unknown>:{};
 const rawTitle=clean(data['song'])||clean(data['nowplaying']);const split=rawTitle&&!/^jingle\b/i.test(rawTitle)?rawTitle.indexOf(' - '):-1;
 const count=typeof data['listeners']==='number'?data['listeners']:data['connections'];
 const listeners=typeof count==='number'&&Number.isSafeInteger(count)&&count>=0?count:null;
 const stamp=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<8640000000000?new Date(v*1000).toISOString():null;
 const history:ProviderTrack[]=Array.isArray(data['history'])?data['history'].flatMap(item=>{
 if(!item||typeof item!=='object')return [];const at=(item as Record<string,unknown>)['at'],title=clean((item as Record<string,unknown>)['title']);
 return typeof at==='number'&&Number.isSafeInteger(at)&&at>0&&title?[{at,title}]:[];
 }):[];
 return {snapshot:{stationId:'balu',rawTitle,artist:split>0?rawTitle!.slice(0,split):null,title:split>0?rawTitle!.slice(split+3):rawTitle,
 artwork:{url:LOGO_URL,source:'Radio Balu',isFallback:true},listeners,live:typeof data['live']==='boolean'?data['live']:data['status']==='online'?true:data['status']==='offline'?false:null,
 streamUrl:approvedStream(data['listen_cdn']||data['listen_https']),providerUpdatedAt:stamp(data['updated']),fetchedAt:new Date(now).toISOString(),lastSuccessAt:new Date(now).toISOString(),stale:false},history};
}

