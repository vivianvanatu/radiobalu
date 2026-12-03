import {FieldPath,Timestamp,type Firestore} from 'firebase-admin/firestore';
import type {ContentType,AssetReference} from '../../../../libs/contracts/src/content.js';
export interface EditorialRow{id:string;value:Record<string,unknown>;sort:string}
export interface EditorialRepository{
 get(type:ContentType,id:string):Promise<Record<string,unknown>|null>;
 detail(type:'shows'|'articles',slug:string):Promise<EditorialRow|null>;
 list(type:'shows'|'articles',after:{id:string;sort:string}|null,take:number):Promise<EditorialRow[]>;
 media(reference:AssetReference):Promise<{url:string;source:string}|null>;
 occurrences(from:string,to:string):Promise<{id:string;value:Record<string,unknown>}[]>;
}
export function editorialRepository(db:Firestore):EditorialRepository{
 return {
 get:async(type,id)=>(await db.doc(type+'/'+id).get()).data()||null,
 detail:async(type,slug)=>{const rows=await db.collection(type).where('status','==','published').where('slug','==',slug).limit(1).get();const doc=rows.docs[0];return doc?{id:doc.id,value:doc.data(),sort:slug}:null},
 list:async(type,after,take)=>{
 const articles=type==='articles',direction=articles?'desc':'asc';
 let query=db.collection(type).where('status','==','published').orderBy(articles?'publishedAt':'slug',direction).orderBy(FieldPath.documentId(),direction);
 if(after)query=query.startAfter(articles?Timestamp.fromDate(new Date(after.sort)):after.sort,after.id);
 const rows=await query.limit(take).get();return rows.docs.map(doc=>{const value=doc.data();return {id:doc.id,value,sort:articles?(value['publishedAt'] as Timestamp).toDate().toISOString():value['slug'] as string}});
 },
 media:async reference=>{const value=(await db.doc('media/'+reference.id).get()).data();return value?.['approvedAt'] instanceof Timestamp&&value['checksum']===reference.checksum&&typeof value['source']==='string'?{url:'/api/v1/media/'+reference.id+'/'+reference.checksum,source:value['source']}:null},
 occurrences:async(from,to)=>{const rows=await db.collection('scheduleOccurrences').where('status','==','published').where('startsAt','>=',Timestamp.fromDate(new Date(from))).where('startsAt','<',Timestamp.fromDate(new Date(to))).orderBy('startsAt').limit(501).get();return rows.docs.map(doc=>{const value=doc.data();for(const field of ['startsAt','endsAt'])if(value[field] instanceof Timestamp)value[field]=value[field].toDate().toISOString();return {id:doc.id,value}})}
 };
}
