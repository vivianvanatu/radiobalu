import {describe,it,expect} from 'vitest';import {generateKeyPairSync} from 'node:crypto';
import {trackDetail} from './track';
import {ShareReferences} from '../security/share-reference';
const key=()=>generateKeyPairSync('ed25519');
describe('signed airplay references',()=>{
 it('returns a generic expiry error without consulting deleted storage',async()=>{const a=key(),signer=new ShareReferences('a',a.privateKey,{a:a.publicKey}),at=1800000000;let reads=0;const get=async()=>{reads++;return null};const reference=signer.create({stationId:'balu',eventHash:'b'.repeat(64),playedAt:at});await expect(trackDetail(reference,signer,get,at*1000+90*86400000)).rejects.toMatchObject({status:410,code:'AIRPLAY_EXPIRED'});expect(reads).toBe(0);await expect(trackDetail(reference,signer,get,at*1000)).rejects.toMatchObject({status:404})});

 it('retains old verification keys through rotation',()=>{const a=key(),b=key();const first=new ShareReferences('a',a.privateKey,{a:a.publicKey});const input={stationId:'balu',eventHash:'a'.repeat(64),playedAt:1800000000};const reference=first.create(input);const rotated=new ShareReferences('b',b.privateKey,{a:a.publicKey,b:b.publicKey});expect(rotated.verify(reference)).toEqual(input);expect(first.create(input)).toBe(reference)});
 it('rejects forged signatures, untrusted key ids and malformed payloads',()=>{const a=key(),b=key(),signer=new ShareReferences('a',a.privateKey,{a:a.publicKey});const reference=signer.create({stationId:'balu',eventHash:'a'.repeat(64),playedAt:1800000000});expect(()=>signer.verify(reference.slice(0,-8)+'AAAAAAAA')).toThrow();expect(()=>new ShareReferences('b',b.privateKey,{b:b.publicKey}).verify(reference)).toThrow();expect(()=>signer.verify('v1.any.eyJwbGF5ZWRBdCI6MX0.fake')).toThrow()});
 it('recognizes exact expiry even when the airplay record has been deleted',()=>{const a=key(),signer=new ShareReferences('a',a.privateKey,{a:a.publicKey});const at=1800000000,reference=signer.create({stationId:'balu',eventHash:'b'.repeat(64),playedAt:at});expect(signer.isExpired(signer.verify(reference),at*1000+90*86400000-1)).toBe(false);expect(signer.isExpired(signer.verify(reference),at*1000+90*86400000)).toBe(true)});
});
