import {ApiError} from '../../../../libs/contracts/src/common.js';
import {METADATA_URL,type LiveSnapshot} from '../../../../libs/contracts/src/station.js';
import {normalizeProvider} from '../../../../libs/station/src/normalize.js';
export async function fetchProviderWindow(fetcher:typeof fetch=fetch,now=Date.now){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
 try{
 let url=METADATA_URL;
 for(let redirects=0;redirects<3;redirects++){
 const parsed=new URL(url);
 if(parsed.protocol!=='https:'||parsed.host!=='media2.streambrothers.com:2020'||parsed.username||parsed.password)throw Error('Rejected endpoint');
 const response=await fetcher(url,{signal:controller.signal,redirect:'manual'});
 if(response.status>=300&&response.status<400){url=new URL(response.headers.get('location')||'',url).href;continue}
 if(!response.ok)throw Error('Upstream unavailable');
 const reader=response.body?.getReader();if(!reader)throw Error('Missing response');
 let size=0,text='';const decoder=new TextDecoder();
 while(true){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.byteLength;if(size>131072){controller.abort();throw Error('Response too large')}text+=decoder.decode(chunk.value,{stream:true})}
 text+=decoder.decode();const raw:unknown=JSON.parse(text);
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Malformed metadata');
 return normalizeProvider(raw,now());
 }
 throw Error('Too many redirects');
 }finally{clearTimeout(timeout)}
}
export function liveProvider(fetcher:typeof fetch=fetch,now=Date.now){
 let snapshot:LiveSnapshot|undefined,last=0,pending:Promise<LiveSnapshot>|undefined;
 return {async get(){
 if(snapshot&&now()-last<5000)return snapshot;
 if(!pending)pending=fetchProviderWindow(fetcher,now).then(result=>{snapshot=result.snapshot;last=now();return snapshot}).catch(()=>{
 if(snapshot)return {...snapshot,stale:now()-last>=30000};
 throw new ApiError(503,'METADATA_UNAVAILABLE','Track details are temporarily unavailable');
 }).finally(()=>{pending=undefined});
 return pending;
 }};
}
