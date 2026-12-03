import type {Request} from 'express';import {createHmac,timingSafeEqual} from 'node:crypto';import {isIP} from 'node:net';import {ApiError} from '../../../../libs/contracts/src/common.js';
export interface SubmissionGuard{verify(token:string):Promise<void>;source(req:Request):string;key:Buffer|null}
export function trustedSource(req:Request,local:boolean,hops=0):string{
 if(local)return req.socket.remoteAddress||'local-demo';
 // Remote hop count must be established against the actual ingress before enabling submissions.
 const chain=req.get('x-forwarded-for')?.split(',').map(value=>value.trim());
 if(!Number.isInteger(hops)||hops<1||hops>10||!chain||chain.length<hops)throw new ApiError(503,'SUBMISSIONS_UNAVAILABLE','Requests are temporarily unavailable');
 const source=chain[chain.length-hops]!;if(!isIP(source))throw new ApiError(503,'SUBMISSIONS_UNAVAILABLE','Requests are temporarily unavailable');
 return source.startsWith('::ffff:')&&isIP(source.slice(7))===4?source.slice(7):source;
}
export function digest(key:Buffer,purpose:string,value:string){return createHmac('sha256',key).update(purpose+'\0'+value).digest('hex')}
export async function verifyApp(guard:SubmissionGuard,token:string|undefined){
 if(!token||token.length>8192)throw new ApiError(403,'APP_CHECK_REQUIRED','Please refresh the page and try again');
 try{await guard.verify(token)}catch{throw new ApiError(403,'APP_CHECK_REQUIRED','Please refresh the page and try again')}
}
export function signPrivateCursor(key:Buffer,value:unknown){const body=Buffer.from(JSON.stringify(value)).toString('base64url');return body+'.'+digest(key,'private-list',body)}
export function readPrivateCursor(key:Buffer,value:string):unknown{
 try{if(value.length>2048)throw Error();const [body,signature,...extra]=value.split('.');if(!body||!signature||extra.length||!/^[a-f0-9]{64}$/.test(signature))throw Error();if(!timingSafeEqual(Buffer.from(signature),Buffer.from(digest(key,'private-list',body))))throw Error();return JSON.parse(Buffer.from(body,'base64url').toString('utf8'))}catch{throw new ApiError(400,'INVALID_CURSOR','Refresh the request list')}
}
