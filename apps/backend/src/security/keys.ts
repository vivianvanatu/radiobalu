import {createPrivateKey,createPublicKey,generateKeyPairSync,createHmac} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import type {Config} from '../config.js';
import {ShareReferences} from './share-reference.js';
import {ListCursors} from './list-cursor.js';
import {HistoryCursors} from './history-cursor.js';
import {randomBytes} from 'node:crypto';
export function archiveKeys(config:Config,env=process.env){
 let privatePem=env['RADIO_SHARE_PRIVATE_KEY'],registry=env['RADIO_SHARE_PUBLIC_KEYS'],cursorKey=env['RADIO_CURSOR_KEY'],activeId=env['RADIO_SHARE_KEY_ID'];
 if(config.local){
 const directory=resolve('.tools'),path=resolve(directory,'demo-archive-keys.json');mkdirSync(directory,{recursive:true});
 if(!existsSync(path)){const pair=generateKeyPairSync('ed25519');writeFileSync(path,JSON.stringify({privatePem:pair.privateKey.export({format:'pem',type:'pkcs8'}),publicPem:pair.publicKey.export({format:'pem',type:'spki'}),cursorKey:randomBytes(32).toString('base64')}),{mode:0o600,flag:'wx'})}
 const local=JSON.parse(readFileSync(path,'utf8'));privatePem=local.privatePem;registry=JSON.stringify({demo:local.publicPem});cursorKey=local.cursorKey;activeId='demo';
 }
 if(!privatePem||!registry||!cursorKey||!activeId)throw Error('Archive signing configuration is required');
 const publicKeys=Object.fromEntries(Object.entries(JSON.parse(registry) as Record<string,string>).map(([id,pem])=>[id,createPublicKey(pem)]));
 const privateKey=createPrivateKey(privatePem);
 // Verify the active pair before generating references that could never be resolved.
 const signer=new ShareReferences(activeId,privateKey,publicKeys),test={stationId:'balu' as const,eventHash:'0'.repeat(64),playedAt:1};signer.verify(signer.create(test));
 const submissionKey=config.local?createHmac('sha256',Buffer.from(cursorKey,'base64')).update('private-submissions-v1').digest():env['RADIO_SUBMISSION_HMAC_KEY']?Buffer.from(env['RADIO_SUBMISSION_HMAC_KEY'],'base64'):null;
 return {submissionKey,signer,cursors:new HistoryCursors(Buffer.from(cursorKey,'base64')),editorialCursors:new ListCursors(Buffer.from(cursorKey,'base64'))};
}
