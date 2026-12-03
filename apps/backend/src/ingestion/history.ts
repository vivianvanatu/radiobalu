import {randomUUID} from 'node:crypto';
import {Timestamp,type Firestore} from 'firebase-admin/firestore';
import type {ProviderTrack} from '../../../../libs/contracts/src/station.js';
import {makeAirplay} from './airplay.js';
import type {ShareReferences} from '../security/share-reference.js';
const millis=(value:unknown):number|null=>value instanceof Timestamp?value.toMillis():null;
interface Options{db:Firestore;read:()=>Promise<{history:ProviderTrack[]}>;signer:ShareReferences;now?:()=>number}
export async function ingestHistory(options:Options):Promise<{acquired:boolean;created:number;rejected:number}>{
 const {db,read,signer}=options,now=options.now||Date.now;
 const stateRef=db.doc('ingestion/balu'),owner=randomUUID(),started=now();
 const previous=await db.runTransaction(async tx=>{
 const state=(await tx.get(stateRef)).data()||{};
 if((millis(state['leaseUntil'])||0)>started)return null;
 tx.set(stateRef,{leaseOwner:owner,leaseUntil:Timestamp.fromMillis(started+90000),lastAttemptAt:Timestamp.fromMillis(started)},{merge:true});return state;
 });
 if(previous===null)return {acquired:false,created:0,rejected:0};
 let created=0,rejected=0;
 const priorSuccess=millis(previous['lastSuccessAt']),priorNewest=millis(previous['newestAt']);
 const gapRef=db.doc('ingestionGaps/balu-'+(priorSuccess||started));
 async function gap(reason:string){await gapRef.set({stationId:'balu',startedAt:Timestamp.fromMillis(priorSuccess||started),endedAt:null,reason,completeness:'uncertain'},{merge:true})}
 try{
 const window=await read(),observed=now();
 const records=new Map<string,ReturnType<typeof makeAirplay>>();
 for(const track of window.history){try{const record=makeAirplay(track,observed,payload=>signer.create(payload));records.set(record.id,record)}catch{rejected++}}
 const values=[...records.values()];
 const times=values.map(value=>Date.parse(value.playedAt));
 if(priorNewest!==null&&times.length&&Math.min(...times)>priorNewest)await gap('non_overlapping_window');
 if(rejected)await gap('invalid_provider_records');
 for(let offset=0;offset<values.length;offset+=50){
 const chunk=values.slice(offset,offset+50);
 created+=await db.runTransaction(async tx=>{
 const lease=(await tx.get(stateRef)).data();
 if(lease?.['leaseOwner']!==owner||(millis(lease['leaseUntil'])||0)<=now())throw Error('Ingestion lease expired');
 const refs=chunk.map(value=>db.doc('airplays/'+value.id)),existing=await tx.getAll(...refs);
 let count=0;
 for(let i=0;i<chunk.length;i++){
 if(existing[i]!.exists)continue;
 const value=chunk[i]!;
 tx.create(refs[i]!,{...value,playedAt:Timestamp.fromDate(new Date(value.playedAt)),observedAt:Timestamp.fromDate(new Date(value.observedAt)),expiresAt:Timestamp.fromDate(new Date(value.expiresAt))});count++;
 }
 return count;
 });
 }
 // A same-time variant is retained as a distinct event and represented as uncertain coverage.
 for(const ms of new Set(times)){
 const sameTime=await db.collection('airplays').where('stationId','==','balu').where('playedAt','==',Timestamp.fromMillis(ms)).limit(2).get();
 if(sameTime.size>1)await db.doc('ingestionGaps/collision-'+ms).set({stationId:'balu',startedAt:Timestamp.fromMillis(ms),endedAt:Timestamp.fromMillis(ms),reason:'timestamp_collision',completeness:'uncertain'});
 }
 const priorGap=await gapRef.get();
 if(priorGap.exists&&priorGap.data()?.['reason']==='poll_failure')await gapRef.update({endedAt:Timestamp.fromMillis(observed)});
 await db.runTransaction(async tx=>{
 if((await tx.get(stateRef)).data()?.['leaseOwner']!==owner)throw Error('Ingestion lease ownership changed');
 tx.set(stateRef,{lastSuccessAt:Timestamp.fromMillis(observed),lastErrorCode:null,...(times.length?{newestAt:Timestamp.fromMillis(Math.max(priorNewest||0,...times))}:{})},{merge:true});
 });
 return {acquired:true,created,rejected};
 }catch(error){
 await gap('poll_failure');
 await db.runTransaction(async tx=>{if((await tx.get(stateRef)).data()?.['leaseOwner']===owner)tx.set(stateRef,{lastErrorCode:'PROVIDER_UNAVAILABLE'},{merge:true})});
 throw error;
 }finally{
 await db.runTransaction(async tx=>{if((await tx.get(stateRef)).data()?.['leaseOwner']===owner)tx.set(stateRef,{leaseOwner:null,leaseUntil:null},{merge:true})});
 }
}
