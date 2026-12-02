import type {Express} from 'express';
import {z} from 'zod';
import {ApiError,parse} from '../../../../libs/contracts/src/common.js';
import {AIRPLAY_RETENTION_MS,type Airplay} from '../../../../libs/contracts/src/airplay.js';
import {queryWords,matches} from '../../../../libs/station/src/search.js';
import {HistoryCursors,historyFilter,type HistoryFilter,type HistoryBoundary} from '../security/history-cursor.js';
const parameters=z.object({from:z.string().datetime().optional(),to:z.string().datetime().optional(),q:z.string().optional(),limit:z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(50)).optional(),cursor:z.string().optional()}).strict();
export interface HistoryReader{scan(filter:HistoryFilter,after:HistoryBoundary|null,cutoff:number,take:number):Promise<Airplay[]>}
export function publicAirplay(value:Airplay){return {id:value.id,stationId:value.stationId,playedAt:value.playedAt,rawTitle:value.rawTitle,artist:value.artist,title:value.title,kind:value.kind,artwork:value.artwork,shareReference:value.shareReference}}
export async function historyPage(input:unknown,reader:HistoryReader,cursors:HistoryCursors,now=Date.now()){
 const query=parse(parameters,input),continuation=query.cursor?cursors.read(query.cursor):null;
 const filter=historyFilter.parse({from:query.from||continuation?.filter.from||new Date(now-7*86400000).toISOString(),to:query.to||continuation?.filter.to||new Date(now).toISOString(),words:query.q!==undefined?queryWords(query.q):continuation?.filter.words||[],limit:query.limit||continuation?.filter.limit||20});
 if(Date.parse(filter.to)<=Date.parse(filter.from)||Date.parse(filter.to)-Date.parse(filter.from)>AIRPLAY_RETENTION_MS)throw new ApiError(400,'INVALID_DATES','Choose a date range of up to 90 days',{from:'Start must precede end by at most 90 days'});
 if(continuation&&JSON.stringify(filter)!==JSON.stringify(continuation.filter))throw new ApiError(400,'CURSOR_FILTER_MISMATCH','Start a new search after changing search filters');
 const cutoff=now-AIRPLAY_RETENTION_MS;
 if(Date.parse(filter.to)<=cutoff)return {data:[],page:{nextCursor:null,hasMore:false}};
 const candidates=await reader.scan(filter,continuation?.after||null,cutoff,201),data:ReturnType<typeof publicAirplay>[]=[];
 let examined=0,last:HistoryBoundary|null=null;
 for(const value of candidates.slice(0,200)){
 examined++;last={playedAt:value.playedAt,id:value.id};
 if(Date.parse(value.playedAt)<=cutoff||Date.parse(value.playedAt)<Date.parse(filter.from)||Date.parse(value.playedAt)>=Date.parse(filter.to))continue;
 if(matches(value.wordPrefixes,filter.words))data.push(publicAirplay(value));
 if(data.length===filter.limit)break;
 }
 const hasMore=examined<candidates.length;
 return {data,page:{hasMore,nextCursor:hasMore&&last?cursors.create(filter,last):null}};
}
export function mountHistory(app:Express,reader:HistoryReader,cursors:HistoryCursors,now=Date.now){app.get('/api/v1/history',(req,res,next)=>{historyPage(req.query,reader,cursors,now()).then(result=>res.json(result)).catch(next)})}
