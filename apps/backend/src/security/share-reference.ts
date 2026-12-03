import {sign,verify,type KeyObject} from 'node:crypto';
import {z} from 'zod';
import {AIRPLAY_RETENTION_MS} from '../../../../libs/contracts/src/airplay.js';
const payloadSchema=z.object({stationId:z.literal('balu'),eventHash:z.string().regex(/^[a-f0-9]{64}$/),playedAt:z.number().int().positive().max(8640000000000-1)}).strict();
type Payload=z.infer<typeof payloadSchema>;
export class ShareReferences{
 constructor(private activeId:string,private privateKey:KeyObject,private verificationKeys:Record<string,KeyObject>){
 if(!/^[A-Za-z0-9_-]{1,32}$/.test(activeId)||!Object.hasOwn(verificationKeys,activeId)||privateKey.asymmetricKeyType!=='ed25519'||Object.values(verificationKeys).some(key=>key.asymmetricKeyType!=='ed25519'))throw Error('Invalid share key configuration');
 }
 create(value:Payload):string{
 const payload=payloadSchema.parse(value);
 const body=Buffer.from(JSON.stringify(payload)).toString('base64url'),message='v1.'+this.activeId+'.'+body;
 return message+'.'+sign(null,Buffer.from(message),this.privateKey).toString('base64url');
 }
 verify(reference:string):Payload{
 if(reference.length>2048)throw Error('Invalid reference');
 const parts=reference.split('.');
 if(parts.length!==4||parts[0]!=='v1'||!parts.slice(1).every(part=>/^[A-Za-z0-9_-]+$/.test(part)))throw Error('Invalid reference');
 const [version,keyId,body,signature]=parts as [string,string,string,string];
 const key=Object.hasOwn(this.verificationKeys,keyId)?this.verificationKeys[keyId]:undefined;
 const sig=Buffer.from(signature,'base64url');
 if(!key||sig.length!==64||sig.toString('base64url')!==signature||!verify(null,Buffer.from([version,keyId,body].join('.')),key,sig))throw Error('Invalid reference');
 const bytes=Buffer.from(body,'base64url');if(bytes.toString('base64url')!==body)throw Error('Invalid reference');
 return payloadSchema.parse(JSON.parse(bytes.toString('utf8')));
 }
 isExpired(payload:Payload,now:number):boolean{return now>=payload.playedAt*1000+AIRPLAY_RETENTION_MS}
}
