import {describe,it,expect} from 'vitest';
import {HistoryCursors} from '../security/history-cursor';import {historyPage} from './history';
import {makeAirplay} from '../ingestion/airplay';
const now=1800000000000;
const record=(i:number,title='Blackberry Smoke')=>makeAirplay({at:1800000000-i-1,title},now,()=> 'signed');
describe('bounded history pages',()=>{
 it('continues empty AND-filter pages after 200 examined candidates',async()=>{
 const values=Array.from({length:201},(_,i)=>record(i,i===200?'Blackberry Rock':'Blackberry Smoke'));
 const cursors=new HistoryCursors(Buffer.alloc(32,1),()=>now);
 const reader={scan:async(_filter:any,after:any)=>after?values.slice(200):values};
 const first=await historyPage({q:'black rock'},reader,cursors,now);expect(first.data).toEqual([]);expect(first.page.hasMore).toBe(true);
 const second=await historyPage({cursor:first.page.nextCursor},reader,cursors,now);expect(second.data).toHaveLength(1);expect(second.page.hasMore).toBe(false);
 });
 it('binds filters, rejects forgery and expires continuations in one hour',async()=>{
 let time=now;const cursors=new HistoryCursors(Buffer.alloc(32,2),()=>time),reader={scan:async()=>[record(1),record(2)]};
 const first=await historyPage({limit:'1'},reader,cursors,now),cursor=first.page.nextCursor!;
 await expect(historyPage({cursor,q:'different'},reader,cursors,now)).rejects.toMatchObject({status:400});
 await expect(historyPage({cursor:cursor+'a'},reader,cursors,now)).rejects.toMatchObject({status:400});
 time+=3600000;await expect(historyPage({cursor},reader,cursors,time)).rejects.toMatchObject({status:400});
 });
 it('excludes exact-expiry records even before physical deletion',async()=>{
 const old={...record(1),playedAt:new Date(now-90*86400000).toISOString()};
 const result=await historyPage({from:new Date(now-90*86400000).toISOString()},{scan:async()=>[old]},new HistoryCursors(Buffer.alloc(32,3),()=>now),now);
 expect(result.data).toEqual([]);
 });
});
