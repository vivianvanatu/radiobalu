import {z} from 'zod';
import {randomUUID} from 'node:crypto';import {DateTime} from 'luxon';import {Timestamp,type Firestore,type Transaction} from 'firebase-admin/firestore';
import {contentSchemas,scheduleSeriesSchema,type ContentType} from '../../../../libs/contracts/src/content.js';import {ApiError,parse,idSchema} from '../../../../libs/contracts/src/common.js';import {materializeSeries} from './schedule.js';
const editorialSchemas:Record<ContentType,z.ZodObject<any,any>>=contentSchemas;
export function editorialInput(type:ContentType,input:unknown):Record<string,unknown>{return parse(editorialSchemas[type].omit({status:true,revision:true}),input) as Record<string,unknown>}
const audit=(actor:string,action:string,type:string,id:string,revision:number,at:Timestamp)=>({actorUid:actor,action,targetType:type,targetId:id,revision,at});
async function validatePublication(tx:Transaction,db:Firestore,type:ContentType,value:Record<string,unknown>){
 if(type!=='presenters'&&!(value['blocks'] as unknown[])?.length)throw new ApiError(400,'INCOMPLETE_CONTENT','Add at least one content block before publishing');
 if(type==='shows')for(const id of value['presenterIds'] as string[]){const person=(await tx.get(db.doc('presenters/'+id))).data();if(person?.['status']!=='published')throw new ApiError(409,'UNPUBLISHED_REFERENCE','Publish each referenced presenter first')}
 const assets=[...(value['approvedMedia'] as unknown[]||[]),value['image'],value['approvedImage']].filter(Boolean) as {id:string;checksum:string}[];
 for(const asset of assets){const media=(await tx.get(db.doc('media/'+asset.id))).data();if(!(media?.['approvedAt'] instanceof Timestamp)||media['checksum']!==asset.checksum)throw new ApiError(409,'UNAPPROVED_MEDIA','Choose an approved current image before publishing')}
}
export async function writeEditorial(db:Firestore,type:ContentType,id:string|null,body:unknown,actor:string,expected?:number,action:'edit'|'publish'|'unpublish'='edit',clock=Date.now){
 if(id)parse(idSchema,id);
 const input=action==='edit'?editorialInput(type,body):null;
 if(!id&&action!=='edit')throw new ApiError(400,'INVALID_ACTION','Create a draft first');
 const entityId=id||(type==='pages'?input!['key'] as string:randomUUID()),ref=db.doc(type+'/'+entityId);
 return db.runTransaction(async tx=>{
 const current=(await tx.get(ref)).data(),at=Timestamp.fromMillis(clock());
 if(id&&!current)throw new ApiError(404,'NOT_FOUND','This content is unavailable');
 if(!id&&current)throw new ApiError(409,'ALREADY_EXISTS','This page already exists. Open it to edit');
 if(current&&current['revision']!==expected)throw new ApiError(409,'REVISION_CONFLICT','This content changed. Reload before saving');
 const base=input||Object.fromEntries(Object.keys(editorialSchemas[type].shape).filter(key=>!['status','revision'].includes(key)&&current?.[key]!==undefined).map(key=>[key,current![key]]));
 if(type==='pages'&&base['key']!==entityId)throw new ApiError(400,'INVALID_PAGE_KEY','The page identifier cannot change');
 const revision=(current?.['revision']||0)+1,status=action==='publish'?'published':action==='unpublish'?'draft':current?.['status']||'draft';
 const record={...base,status,revision};parse(editorialSchemas[type],record);
 const slug=type==='pages'?null:base['slug'] as string,reservation=slug?db.doc('slugReservations/'+type+'-'+slug):null;
 if(reservation){const existing=(await tx.get(reservation)).data();if(existing&&existing['entityId']!==entityId)throw new ApiError(409,'SLUG_CONFLICT','This address is reserved. Choose another slug')}
 if(status==='published')await validatePublication(tx,db,type,base);
 // Retain prior slug reservations; a changed/old address must never identify another entity.
 if(reservation)tx.set(reservation,{entityId,type});
 tx.set(ref,{...record,createdAt:current?.['createdAt']||at,updatedAt:at,updatedBy:actor,...(status==='published'?{publishedAt:current?.['publishedAt']||at}:{})});
 tx.create(db.collection('auditEvents').doc(),audit(actor,action,type,entityId,revision,at));
 return {id:entityId,revision,status};
 });
}
export async function writeSeries(db:Firestore,id:string|null,body:unknown,actor:string,expected?:number,clock=Date.now,refresh=false){
 if(id)parse(idSchema,id);
 const input=parse(scheduleSeriesSchema.omit({revision:true}),body),entityId=id||randomUUID(),now=clock();
 const from=DateTime.fromMillis(now,{zone:input.zone}).toISODate();if(!from)throw new ApiError(400,'INVALID_SCHEDULE','Choose a valid source time zone');
 let occurrences:ReturnType<typeof materializeSeries>;
 try{occurrences=materializeSeries(entityId,{...input,revision:1},from).filter(value=>Date.parse(value.startsAt)>=now)}catch(error){throw new ApiError(400,'INVALID_SCHEDULE',error instanceof Error?error.message:'Check local dates and UTC offsets')}
 return db.runTransaction(async tx=>{
 const ref=db.doc('scheduleSeries/'+entityId),current=(await tx.get(ref)).data();
 if(id&&!current)throw new ApiError(404,'NOT_FOUND','This schedule is unavailable');
 if(current&&current['revision']!==expected)throw new ApiError(409,'REVISION_CONFLICT','This schedule changed. Reload before saving');
 const show=(await tx.get(db.doc('shows/'+input.showId))).data();if(show?.['status']!=='published')throw new ApiError(409,'UNPUBLISHED_REFERENCE','Publish the show before scheduling it');
 const future=await tx.get(db.collection('scheduleOccurrences').where('seriesId','==',entityId).where('startsAt','>=',Timestamp.fromMillis(now)).limit(181));
 if(future.size>180)throw new ApiError(503,'SCHEDULE_REPAIR_REQUIRED','This schedule needs operator review');
 const revision=refresh?current!['revision']:(current?.['revision']||0)+1,at=Timestamp.fromMillis(now),newIds=new Set(occurrences.map(value=>value.id)),old=new Map(future.docs.map(doc=>[doc.id,doc.data()]));
 for(const doc of future.docs)if(!newIds.has(doc.id))tx.delete(doc.ref);
 for(const value of occurrences)tx.set(db.doc('scheduleOccurrences/'+value.id),{...value,revision,startsAt:Timestamp.fromDate(new Date(value.startsAt)),endsAt:Timestamp.fromDate(new Date(value.endsAt)),createdAt:old.get(value.id)?.['createdAt']||at,updatedAt:at,updatedBy:actor});
 if(!refresh){tx.set(ref,{...input,revision,createdAt:current?.['createdAt']||at,updatedAt:at,updatedBy:actor});
 tx.create(db.collection('auditEvents').doc(),audit(actor,'edit','schedule-series',entityId,revision,at));}
 return {id:entityId,revision};
 });
}
