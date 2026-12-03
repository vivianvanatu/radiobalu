import {createHmac,timingSafeEqual} from 'node:crypto';
import {z} from 'zod';
import {ApiError} from '../../../../libs/contracts/src/common.js';
export const historyFilter=z.object({from:z.string().datetime(),to:z.string().datetime(),words:z.array(z.string().max(128)).max(5),limit:z.number().int().min(1).max(50)}).strict();
export type HistoryFilter=z.infer<typeof historyFilter>;
export const historyBoundary=z.object({playedAt:z.string().datetime(),id:z.string().regex(/^[a-f0-9]{64}$/)}).strict();
export type HistoryBoundary=z.infer<typeof historyBoundary>;
const cursor=z.object({v:z.literal(1),expiresAt:z.number().finite(),filter:historyFilter,after:historyBoundary}).strict();
export class HistoryCursors{
 constructor(private secret:Buffer,private now=Date.now){if(secret.length<32)throw Error('History cursor key must contain at least 32 bytes')}
 create(filter:HistoryFilter,after:HistoryBoundary):string{const body=Buffer.from(JSON.stringify({v:1,expiresAt:this.now()+3600000,filter,after})).toString('base64url');return body+'.'+this.mac(body).toString('base64url')}
 private mac(value:string){return createHmac('sha256',this.secret).update(value).digest()}
 read(value:string){try{
 if(value.length>4096)throw Error();const parts=value.split('.');if(parts.length!==2||!parts.every(part=>/^[A-Za-z0-9_-]+$/.test(part)))throw Error();
 const [body,signature]=parts as [string,string],actual=Buffer.from(signature,'base64url'),expected=this.mac(body);
 if(actual.length!==expected.length||actual.toString('base64url')!==signature||!timingSafeEqual(actual,expected))throw Error();
 const parsed=cursor.parse(JSON.parse(Buffer.from(body,'base64url').toString('utf8')));
 if(parsed.expiresAt<=this.now())throw Error();return parsed;
 }catch{throw new ApiError(400,'INVALID_CURSOR','This search continuation is invalid or has expired. Start a new search')}}
}
