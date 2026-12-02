import type {Express} from 'express';import {Timestamp,FieldPath,type Firestore,type DocumentSnapshot} from 'firebase-admin/firestore';import {z} from 'zod';
import {ApiError,parse,parseRevision,idSchema} from '../../../../libs/contracts/src/common.js';import {writeEditorial,writeSeries} from '../content/editor.js';import {verifyApp,signPrivateCursor,readPrivateCursor,type SubmissionGuard} from '../security/submission-guard.js';
const resources=['shows','presenters','articles','pages','schedule-series'] as const;
const cursorSchema=z.object({resource:z.enum(resources),id:idSchema,expires:z.number().finite()}).strict();
const querySchema=z.object({cursor:z.string().optional()}).strict();
function dto(doc:DocumentSnapshot){const value=doc.data()!;return {id:doc.id,...Object.fromEntries(Object.entries(value).map(([key,field])=>[key,field instanceof Timestamp?field.toDate().toISOString():field]))}}
export function mountAdminContent(app:Express,db:Firestore,guard:SubmissionGuard,clock=Date.now){
 for(const resource of resources){
 const collection=resource==='schedule-series'?'scheduleSeries':resource;
 app.get('/api/v1/admin/'+resource,async(req,res,next)=>{try{
 const query=parse(querySchema,req.query),key=guard.key;if(!key)throw new ApiError(503,'SERVICE_UNAVAILABLE','Administration is temporarily unavailable');
 const cursor=query.cursor?parse(cursorSchema,readPrivateCursor(key,query.cursor)):null;if(cursor&&(cursor.resource!==resource||cursor.expires<=clock()))throw new ApiError(400,'INVALID_CURSOR','Reload the content list');
 let search=db.collection(collection).orderBy(FieldPath.documentId());if(cursor)search=search.startAfter(cursor.id);const rows=await search.limit(51).get(),shown=rows.docs.slice(0,50),hasMore=rows.size>50;
 res.json({data:shown.map(dto),page:{hasMore,nextCursor:hasMore?signPrivateCursor(key,{resource,id:shown.at(-1)!.id,expires:clock()+3600000}):null}});
 }catch(error){next(error)}});
 app.get('/api/v1/admin/'+resource+'/:id',async(req,res,next)=>{try{const id=parse(idSchema,req.params['id']),doc=await db.doc(collection+'/'+id).get();if(!doc.exists)throw new ApiError(404,'NOT_FOUND','This content is unavailable');res.json({data:dto(doc)})}catch(error){next(error)}});
 app.post('/api/v1/admin/'+resource,async(req,res,next)=>{try{await verifyApp(guard,req.get('X-Firebase-AppCheck'));const actor=res.locals['identity'].uid,data=resource==='schedule-series'?await writeSeries(db,null,req.body,actor,undefined,clock):await writeEditorial(db,resource,null,req.body,actor,undefined,'edit',clock);res.status(201).json({data})}catch(error){next(error)}});
 app.patch('/api/v1/admin/'+resource+'/:id',async(req,res,next)=>{try{await verifyApp(guard,req.get('X-Firebase-AppCheck'));const actor=res.locals['identity'].uid,revision=parseRevision(req.get('If-Match')),data=resource==='schedule-series'?await writeSeries(db,req.params['id']!,req.body,actor,revision,clock):await writeEditorial(db,resource,req.params['id']!,req.body,actor,revision,'edit',clock);res.json({data})}catch(error){next(error)}});
 if(resource!=='schedule-series')for(const action of ['publish','unpublish'] as const)app.post('/api/v1/admin/'+resource+'/:id/'+action,async(req,res,next)=>{try{await verifyApp(guard,req.get('X-Firebase-AppCheck'));parse(z.object({}).strict(),req.body||{});res.json({data:await writeEditorial(db,resource,req.params['id']!,null,res.locals['identity'].uid,parseRevision(req.get('If-Match')),action,clock)})}catch(error){next(error)}});
 }
}
