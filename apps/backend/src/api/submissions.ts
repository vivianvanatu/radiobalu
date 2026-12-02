import type {Express} from 'express';import {z} from 'zod';import {randomUUID} from 'node:crypto';import {Timestamp,FieldPath,type Firestore,type DocumentSnapshot} from 'firebase-admin/firestore';
import {ApiError,parse,idSchema} from '../../../../libs/contracts/src/common.js';import {submissionInput,moderationInput,nextSubmissionState,submissionStatus} from '../../../../libs/contracts/src/submission.js';import {submissionExpiry,DAY} from '../../../../libs/contracts/src/time.js';
import {digest,verifyApp,signPrivateCursor,readPrivateCursor,type SubmissionGuard} from '../security/submission-guard.js';
const unavailable=()=>new ApiError(404,'NOT_FOUND','This request is unavailable');
function keyOf(guard:SubmissionGuard){if(!guard.key||guard.key.length<32)throw new ApiError(503,'SUBMISSIONS_UNAVAILABLE','Requests are temporarily unavailable');return guard.key}
function millis(value:unknown){return value instanceof Timestamp?value.toMillis():NaN}
function project(doc:DocumentSnapshot,now:number){const value=doc.data();if(!value||!(millis(value['expiresAt'])>now))return null;const result:Record<string,unknown>={id:doc.id};
 for(const field of ['kind','songText','message','contactEmail','displayName','permissionToUse','status','revision'])if(value[field]!==undefined)result[field]=value[field];
 for(const field of ['createdAt','closedAt','maxExpiresAt','expiresAt','updatedAt'])if(value[field] instanceof Timestamp)result[field]=value[field].toDate().toISOString();return result}
export async function acceptSubmission(db:Firestore,guard:SubmissionGuard,body:unknown,idempotencyKey:unknown,source:string,clock=Date.now){
 const key=keyOf(guard),input=parse(submissionInput,body);
 if(typeof idempotencyKey!=='string'||!/^[\x21-\x7e]{16,128}$/.test(idempotencyKey))throw new ApiError(400,'INVALID_IDEMPOTENCY_KEY','Please refresh the form and try again');
 const payloadHash=digest(key,'payload',JSON.stringify(input)),keyRef=db.doc('requestKeys/'+digest(key,'request-key',idempotencyKey)),id=randomUUID(),ref=db.doc('submissions/'+id);
 return db.runTransaction(async tx=>{
 const now=clock(),existing=(await tx.get(keyRef)).data();
 if(existing&&millis(existing['expiresAt'])>now){if(existing['payloadHash']!==payloadHash)throw new ApiError(409,'IDEMPOTENCY_CONFLICT','This retry does not match the original request');return {id:existing['responseId'] as string,status:'received' as const}}
 const sourceWindow=Math.floor(now/600000)*600000,globalWindow=Math.floor(now/60000)*60000;
 const buckets=[{ref:db.doc('abuseBuckets/'+digest(key,'source',sourceWindow+':'+source)),end:sourceWindow+600000,max:5},{ref:db.doc('abuseBuckets/'+digest(key,'global',String(globalWindow))),end:globalWindow+60000,max:100}];
 const snapshots=await tx.getAll(...buckets.map(bucket=>bucket.ref));
 for(let i=0;i<buckets.length;i++){if((snapshots[i]!.data()?.['count']||0)>=buckets[i]!.max)throw new ApiError(429,'RATE_LIMITED','Too many requests. Please wait before trying again',{retryAfter:String(Math.max(1,Math.ceil((buckets[i]!.end-now)/1000)))})}
 const expires=submissionExpiry(now),clean=Object.fromEntries(Object.entries(input).filter(([,value])=>value!==undefined));
 tx.create(ref,{...clean,status:'received',createdAt:Timestamp.fromMillis(now),updatedAt:Timestamp.fromMillis(now),maxExpiresAt:Timestamp.fromMillis(expires),expiresAt:Timestamp.fromMillis(expires),revision:1});
 tx.set(keyRef,{scope:'submissions-v1',payloadHash,responseId:id,expiresAt:Timestamp.fromMillis(now+DAY)});
 for(let i=0;i<buckets.length;i++)tx.set(buckets[i]!.ref,{count:(snapshots[i]!.data()?.['count']||0)+1,windowEndsAt:Timestamp.fromMillis(buckets[i]!.end),expiresAt:Timestamp.fromMillis(buckets[i]!.end)});
 return {id,status:'received' as const};
 });
}
export async function moderateSubmission(db:Firestore,id:string,input:unknown,actor:string,clock=Date.now){
 const command=parse(moderationInput,input),ref=db.doc('submissions/'+parse(idSchema,id)),audit=db.collection('auditEvents').doc();
 return db.runTransaction(async tx=>{
 const now=clock(),doc=await tx.get(ref),value=doc.data();if(!value||!(millis(value['expiresAt'])>now))throw unavailable();
 if(value['revision']!==command.expectedRevision)throw new ApiError(409,'REVISION_CONFLICT','This request changed. Refresh before updating');
 const next=nextSubmissionState(submissionStatus.parse(value['status']),command.status),revision=value['revision']+1,created=millis(value['createdAt']);
 const expiry=Math.min(millis(value['maxExpiresAt']),submissionExpiry(created,next==='closed'?now:undefined,millis(value['expiresAt'])));
 if(!Number.isFinite(expiry))throw new ApiError(503,'SERVICE_UNAVAILABLE','This request cannot be updated');
 tx.update(ref,{status:next,revision,updatedAt:Timestamp.fromMillis(now),expiresAt:Timestamp.fromMillis(expiry),...(next==='closed'?{closedAt:Timestamp.fromMillis(now)}:{})});
 tx.create(audit,{actorUid:actor,action:'moderate',targetType:'submissions',targetId:id,revision,at:Timestamp.fromMillis(now)});
 return {id,status:next,revision,expiresAt:new Date(expiry).toISOString()};
 });
}
const listQuery=z.object({status:submissionStatus.optional(),cursor:z.string().optional()}).strict();
const boundary=z.object({at:z.string().datetime(),id:idSchema,status:submissionStatus.nullable(),expires:z.number()}).strict();
export function mountSubmissions(app:Express,db:Firestore,guard:SubmissionGuard,clock=Date.now){
 app.post('/api/v1/submissions',async(req,res,next)=>{try{await verifyApp(guard,req.get('X-Firebase-AppCheck'));const data=await acceptSubmission(db,guard,req.body,req.get('Idempotency-Key'),guard.source(req),clock);res.status(201).json({data})}catch(error){if(error instanceof ApiError&&error.status===429)res.set('Retry-After',error.fields?.['retryAfter']||'60');next(error)}});
 app.get('/api/v1/admin/submissions',async(req,res,next)=>{try{
 const query=parse(listQuery,req.query),key=keyOf(guard),now=clock(),cursor=query.cursor?parse(boundary,readPrivateCursor(key,query.cursor)):null;
 if(cursor&&(cursor.expires<=now||cursor.status!==(query.status||null)))throw new ApiError(400,'INVALID_CURSOR','Refresh the request list');
 let search=db.collection('submissions').orderBy('createdAt','desc').orderBy(FieldPath.documentId(),'desc');if(query.status)search=search.where('status','==',query.status);if(cursor)search=search.startAfter(Timestamp.fromDate(new Date(cursor.at)),cursor.id);
 const rows=await search.limit(201).get(),data=[];let examined=0,last:typeof rows.docs[number]|undefined;
 for(const doc of rows.docs.slice(0,200)){examined++;last=doc;const value=project(doc,now);if(value)data.push(value);if(data.length===50)break}
 const hasMore=examined<rows.size;res.json({data,page:{hasMore,nextCursor:hasMore&&last?signPrivateCursor(key,{at:last.get('createdAt').toDate().toISOString(),id:last.id,status:query.status||null,expires:now+3600000}):null}});
 }catch(error){next(error)}});
 app.get('/api/v1/admin/submissions/:id',async(req,res,next)=>{try{const id=parse(idSchema,req.params['id']),data=project(await db.doc('submissions/'+id).get(),clock());if(!data)throw unavailable();res.json({data})}catch(error){next(error)}});
 app.post('/api/v1/admin/submissions/:id/moderate',async(req,res,next)=>{try{await verifyApp(guard,req.get('X-Firebase-AppCheck'));res.json({data:await moderateSubmission(db,req.params['id']!,req.body,res.locals['identity'].uid,clock)})}catch(error){next(error)}});
}
