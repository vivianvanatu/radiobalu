import {createHmac,timingSafeEqual} from 'node:crypto';import {z} from 'zod';import {ApiError} from '../../../../libs/contracts/src/common.js';
const payload=z.object({type:z.enum(['shows','articles']),limit:z.number().int().min(1).max(50),id:z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),sort:z.string().min(1).max(128),expiresAt:z.number().finite()}).strict();
export class ListCursors{
 constructor(private key:Buffer,private now=Date.now){if(key.length<32)throw Error('Cursor key must contain at least 32 bytes')}
 create(value:Omit<z.infer<typeof payload>,'expiresAt'>){const body=Buffer.from(JSON.stringify(payload.parse({...value,expiresAt:this.now()+3600000}))).toString('base64url');return body+'.'+this.mac(body).toString('base64url')}
 private mac(body:string){return createHmac('sha256',this.key).update('editorial-v1.'+body).digest()}
 read(value:string,type:'shows'|'articles',limit:number){try{if(value.length>2048)throw Error();const parts=value.split('.');if(parts.length!==2||!parts.every(part=>/^[A-Za-z0-9_-]+$/.test(part)))throw Error();const [body,signature]=parts as [string,string],actual=Buffer.from(signature,'base64url'),expected=this.mac(body);if(actual.length!==32||actual.toString('base64url')!==signature||!timingSafeEqual(actual,expected))throw Error();const result=payload.parse(JSON.parse(Buffer.from(body,'base64url').toString('utf8')));if(result.type!==type||result.limit!==limit||result.expiresAt<=this.now())throw Error();return result}catch{throw new ApiError(400,'INVALID_CURSOR','This page continuation is invalid or has expired')}}
}
