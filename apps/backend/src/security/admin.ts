import type {RequestHandler} from 'express';
import {ApiError} from '../../../../libs/contracts/src/common.js';
export interface Identity {uid:string;admin?:unknown}
export interface AdminAccess {verify:(token:string)=>Promise<Identity>;active:(uid:string)=>Promise<boolean>}
export function requireAdmin(access:AdminAccess):RequestHandler{return async(req,res,next)=>{
 try{const match=/^Bearer ([^\s]+)$/.exec(req.get('authorization')||'');if(!match)throw new ApiError(401,'UNAUTHENTICATED','Please sign in');
 let identity:Identity;try{identity=await access.verify(match[1]!)}catch{throw new ApiError(401,'INVALID_IDENTITY','Please sign in again')}
 if(identity.admin!==true||!await access.active(identity.uid))throw new ApiError(403,'FORBIDDEN','Administrator access is required');
 res.locals['identity']=identity;next();
 }catch(error){next(error)}
};}

