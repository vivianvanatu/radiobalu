import {FieldPath,Timestamp,type Firestore} from 'firebase-admin/firestore';
import {scheduleSeriesSchema} from '../../../../libs/contracts/src/content.js';
import {ApiError} from '../../../../libs/contracts/src/common.js';
import {withLease} from '../security/lease.js';
import {writeSeries} from './editor.js';
export async function refreshSchedules(db:Firestore,clock=Date.now){
 let processed=0;const blocked:string[]=[];
 const acquired=await withLease(db,'schedule-refresh',async()=>{
 const state=db.doc('scheduleRefresh/balu'),cursor=(await state.get()).data()?.['cursor'];
 let query=db.collection('scheduleSeries').orderBy(FieldPath.documentId());if(cursor)query=query.startAfter(cursor);
 const rows=await query.limit(25).get(),started=performance.now();let last=cursor||null;
 for(const doc of rows.docs){if(performance.now()-started>45000)break;
 const value=doc.data(),input=Object.fromEntries(Object.keys(scheduleSeriesSchema.omit({revision:true}).shape).filter(key=>value[key]!==undefined).map(key=>[key,value[key]]));
 try{await writeSeries(db,doc.id,input,'scheduler',value['revision'],clock,true)}catch(error){if(!(error instanceof ApiError&&['UNPUBLISHED_REFERENCE','REVISION_CONFLICT'].includes(error.code))){blocked.push(doc.id);console.error('SCHEDULE_REFRESH_REQUIRES_ATTENTION',{seriesId:doc.id})}}
 processed++;last=doc.id;await state.set({cursor:last,lastAttemptAt:Timestamp.fromMillis(clock())},{merge:true});
 }
 await state.set({cursor:processed===rows.size&&rows.size<25?null:last,lastAttemptAt:Timestamp.fromMillis(clock()),...(blocked.length?{}:{lastSuccessAt:Timestamp.fromMillis(clock())}),lastErrorCode:blocked.length?'VALIDATION_REQUIRED':null,blockedSeriesIds:blocked},{merge:true});
 },clock);
 return {acquired,processed,blocked};
}
