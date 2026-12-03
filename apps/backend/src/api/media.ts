import type {Express} from 'express';
import {z} from 'zod';
import {randomUUID,createHash} from 'node:crypto';
import {Timestamp,FieldValue,FieldPath,type Firestore,type DocumentSnapshot} from 'firebase-admin/firestore';
import {ApiError,parse,parseRevision,idSchema,text} from '../../../../libs/contracts/src/common.js';
import {verifyApp,digest,signPrivateCursor,readPrivateCursor,type SubmissionGuard} from '../security/submission-guard.js';
import {normalizeImage,MAX_IMAGE_BYTES} from '../content/image.js';
import type {BlobStore} from '../content/blobs.js';
const upload=z.object({contentType:z.enum(['image/png','image/jpeg','image/webp']),size:z.number().int().min(1).max(MAX_IMAGE_BYTES),source:text(1,200),permissionReference:text(1,500)}).strict();
const capability=z.object({kind:z.literal('media-upload'),id:idSchema,uid:z.string().min(1).max(128),nonce:z.string().uuid(),expires:z.number().finite()}).strict();
const cursor=z.object({kind:z.literal('media-list'),id:idSchema,expires:z.number().finite()}).strict();
function dto(doc:DocumentSnapshot){const value=doc.data()!;return {id:doc.id,...Object.fromEntries(['contentType','size','checksum','source','permissionReference','approvedAt','ownerUid','revision','state'].filter(key=>value[key]!==undefined).map(key=>[key,value[key] instanceof Timestamp?value[key].toDate().toISOString():value[key]]))}}
const missing=()=>new ApiError(404,'NOT_FOUND','This image is unavailable');
export function mountMedia(app:Express,db:Firestore,blobs:BlobStore,guard:SubmissionGuard,clock=Date.now){
 const key=()=>{if(!guard.key||guard.key.length<32)throw new ApiError(503,'MEDIA_UNAVAILABLE','Image uploads are temporarily unavailable');return guard.key};
 app.get('/api/v1/admin/media',async(req,res,next)=>{try{
 const query=parse(z.object({cursor:z.string().optional()}).strict(),req.query),after=query.cursor?parse(cursor,readPrivateCursor(key(),query.cursor)):null;
 if(after&&after.expires<=clock())throw new ApiError(400,'INVALID_CURSOR','Reload the media list');
 let search=db.collection('media').orderBy(FieldPath.documentId());if(after)search=search.startAfter(after.id);
 const rows=await search.limit(51).get(),shown=rows.docs.slice(0,50),hasMore=rows.size>50;
 res.json({data:shown.map(dto),page:{hasMore,nextCursor:hasMore?signPrivateCursor(key(),{kind:'media-list',id:shown.at(-1)!.id,expires:clock()+3600000}):null}});
 }catch(error){next(error)}});
 app.get('/api/v1/admin/media/:id',async(req,res,next)=>{try{const doc=await db.doc('media/'+parse(idSchema,req.params['id'])).get();if(!doc.exists)throw missing();res.json({data:dto(doc)})}catch(error){next(error)}});
 app.get('/api/v1/admin/media/:id/content',async(req,res,next)=>{try{
 const value=(await db.doc('media/'+parse(idSchema,req.params['id'])).get()).data();if(!value?.['checksum'])throw missing();const bytes=await blobs.get(value['storagePath']);if(createHash('sha256').update(bytes).digest('hex')!==value['checksum'])throw missing();res.set('Content-Type',value['contentType']);res.set('Cache-Control','no-store');res.send(bytes);
 }catch(error){next(error)}});
 app.post('/api/v1/admin/media/uploads',async(req,res,next)=>{try{
 await verifyApp(guard,req.get('X-Firebase-AppCheck'));const input=parse(upload,req.body),id=randomUUID(),nonce=randomUUID(),uid=res.locals['identity'].uid,expires=clock()+300000;
 const hash=digest(key(),'media-nonce',nonce);
 await db.doc('media/'+id).create({...input,storagePath:'editorial/'+id+'/image',uploadSize:input.size,ownerUid:uid,revision:1,state:'pending',uploadExpiresAt:Timestamp.fromMillis(expires),uploadNonceHash:hash});
 res.status(201).json({data:{id,revision:1,uploadPath:'/api/v1/admin/media/uploads/'+id+'/content',uploadToken:signPrivateCursor(key(),{kind:'media-upload',id,uid,nonce,expires}),expiresAt:new Date(expires).toISOString()}});
 }catch(error){next(error)}});
 app.put('/api/v1/admin/media/uploads/:id/content',async(req,res,next)=>{try{
 await verifyApp(guard,req.get('X-Firebase-AppCheck'));
 const id=parse(idSchema,req.params['id']),token=parse(capability,readPrivateCursor(key(),req.get('X-Upload-Token')||'')),ref=db.doc('media/'+id),value=(await ref.get()).data();
 if(token.id!==id||token.uid!==res.locals['identity'].uid||token.expires<=clock()||!value||value['ownerUid']!==token.uid||value['state']!=='pending'||value['uploadNonceHash']!==digest(key(),'media-nonce',token.nonce))throw new ApiError(409,'UPLOAD_EXPIRED','This upload is no longer available. Start a new upload');
 if(!Buffer.isBuffer(req.body)||req.body.length!==value['uploadSize'])throw new ApiError(400,'INVALID_UPLOAD_SIZE','The image size changed. Start a new upload');
 const image=await normalizeImage(req.body,value['contentType']);await blobs.put(value['storagePath'],image.bytes,image.contentType);
 const revision=await db.runTransaction(async tx=>{const current=(await tx.get(ref)).data();if(current?.['revision']!==value['revision']||current?.['state']!=='pending'||token.expires<=clock())throw new ApiError(409,'UPLOAD_CONFLICT','Reload the media record');const revision=value['revision']+1;tx.update(ref,{contentType:image.contentType,size:image.bytes.length,checksum:image.checksum,revision,state:'uploaded',uploadNonceHash:FieldValue.delete(),uploadExpiresAt:FieldValue.delete()});return revision});
 res.json({data:{id,revision,checksum:image.checksum,contentType:image.contentType,size:image.bytes.length}});
 }catch(error){next(error)}});
 for(const action of ['approve','revoke'] as const)app.post('/api/v1/admin/media/:id/'+action,async(req,res,next)=>{try{
 await verifyApp(guard,req.get('X-Firebase-AppCheck'));parse(z.object({}).strict(),req.body||{});
 const id=parse(idSchema,req.params['id']),expected=parseRevision(req.get('If-Match')),ref=db.doc('media/'+id);
 if(action==='approve'){const value=(await ref.get()).data();if(!value||!value['checksum']||value['state']==='pending')throw missing();const bytes=await blobs.get(value['storagePath']);if(createHash('sha256').update(bytes).digest('hex')!==value['checksum'])throw new ApiError(409,'MEDIA_CHANGED','The stored image changed. Upload a new image');await normalizeImage(bytes,value['contentType'])}
 const revision=await db.runTransaction(async tx=>{const value=(await tx.get(ref)).data();if(!value)throw missing();if(value['revision']!==expected)throw new ApiError(409,'REVISION_CONFLICT','This image changed. Reload before updating');if(!value['checksum'])throw new ApiError(409,'UPLOAD_INCOMPLETE','Finish uploading the image first');const revision=expected+1,at=Timestamp.fromMillis(clock());tx.update(ref,{revision,approvedAt:action==='approve'?at:FieldValue.delete(),state:action==='approve'?'approved':'revoked'});tx.create(db.collection('auditEvents').doc(),{actorUid:res.locals['identity'].uid,action,targetType:'media',targetId:id,revision,at});return revision});
 res.json({data:{id,revision}});
 }catch(error){next(error)}});
 app.get('/api/v1/media/:id/:checksum',async(req,res,next)=>{try{
 const id=idSchema.safeParse(req.params['id']),checksum=z.string().regex(/^[a-f0-9]{64}$/).safeParse(req.params['checksum']);if(!id.success||!checksum.success)throw missing();
 const ref=db.doc('media/'+id.data),value=(await ref.get()).data();if(!(value?.['approvedAt'] instanceof Timestamp)||value['checksum']!==checksum.data)throw missing();
 let bytes:Buffer;try{bytes=await blobs.get(value['storagePath'])}catch{throw missing()}
 if(bytes.length>MAX_IMAGE_BYTES||createHash('sha256').update(bytes).digest('hex')!==checksum.data)throw missing();
 const latest=(await ref.get()).data();if(!(latest?.['approvedAt'] instanceof Timestamp)||latest['checksum']!==checksum.data||latest['revision']!==value['revision'])throw missing();
 res.set('Content-Type',value['contentType']);res.set('Content-Length',String(bytes.length));res.set('Cache-Control','no-store');if(req.method==='HEAD')res.status(200).end();else res.send(bytes);
 }catch(error){next(error)}});
}
