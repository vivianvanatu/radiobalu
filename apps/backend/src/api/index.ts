import express,{type ErrorRequestHandler,type Express} from 'express';
import {randomUUID} from 'node:crypto';
import {ApiError} from '../../../../libs/contracts/src/common.js';
import {requireAdmin,type AdminAccess} from '../security/admin.js';
import type {Config} from '../config.js';
export function createApp(options:{config:Config;admin:AdminAccess;mount?:(app:Express)=>void}){
 const app=express();app.disable('x-powered-by');
 app.use((req,res,next)=>{
 res.locals['requestId']=randomUUID();res.set('Cache-Control','no-store');res.set('X-Content-Type-Options','nosniff');res.set('X-Robots-Tag','noindex,nofollow');
 const origin=req.get('origin');if(origin){if(!options.config.origins.includes(origin)){next(new ApiError(403,'ORIGIN_DENIED','This origin is not allowed'));return}res.set('Access-Control-Allow-Origin',origin);res.vary('Origin');}
 res.set('Access-Control-Allow-Headers','Authorization,Content-Type,If-Match,Idempotency-Key,X-Firebase-AppCheck,X-Upload-Token');res.set('Access-Control-Allow-Methods','GET,HEAD,POST,PATCH,PUT,OPTIONS');
 if(req.method==='OPTIONS'){res.sendStatus(204);return}next();
 });
 app.use('/api/v1/admin',requireAdmin(options.admin));
 app.use('/api/v1/admin/media/uploads/:id/content',express.raw({type:()=>true,limit:'5mb'}));
 app.use('/api/v1/submissions',express.json({limit:'16kb',strict:true}));
 app.use(express.json({limit:'256kb',strict:true}));
 app.get('/api/v1/health',(_req,res)=>{res.json({data:{status:'ok',environment:options.config.mode}})});
 app.get('/api/v1/admin/identity',(_req,res)=>{res.json({data:{uid:res.locals['identity'].uid,role:'admin'}})});
 options.mount?.(app);
 app.use((_req,_res,next)=>next(new ApiError(404,'NOT_FOUND','This resource is unavailable')));
 const errors:ErrorRequestHandler=(error,_req,res,_next)=>{
 const known=error instanceof ApiError;const status=known?error.status: error?.type==='entity.too.large'?413:error instanceof SyntaxError?400:503;
 if(!known&&status===503)console.error('API failure',{requestId:res.locals['requestId'],code:'SERVICE_UNAVAILABLE'});
 res.status(status).json({error:{code:known?error.code:status===400?'INVALID_JSON':status===413?'BODY_TOO_LARGE':'SERVICE_UNAVAILABLE',message:known?error.message:status===400?'Invalid JSON':status===413?'The request is too large':'Service temporarily unavailable',...(known&&error.fields?{fields:error.fields}:{})},requestId:res.locals['requestId']});
 };app.use(errors);return app;
}

