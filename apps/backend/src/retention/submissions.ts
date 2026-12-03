import {Timestamp,type Firestore,type DocumentReference} from 'firebase-admin/firestore';import {withLease} from '../security/lease.js';import {recordPrivateHealth} from './health.js';
export async function cleanSubmissions(db:Firestore,clock=Date.now,remove:(refs:DocumentReference[])=>Promise<void>=async refs=>{const batch=db.batch();for(const ref of refs)batch.delete(ref);await batch.commit()}){
 let deleted=0;await recordPrivateHealth(db,clock(),false);
 let acquired=false;try{acquired=await withLease(db,'private-cleanup',async()=>{
 for(const [collection,field,cutoff] of [['submissions','expiresAt',clock()],['requestKeys','expiresAt',clock()],['abuseBuckets','expiresAt',clock()],['auditEvents','at',clock()-90*86400000]] as const){
 for(let chunk=0;chunk<10;chunk++){const rows=await db.collection(collection).where(field,'<=',Timestamp.fromMillis(cutoff)).orderBy(field).limit(400).get();if(rows.empty)break;await remove(rows.docs.map(doc=>doc.ref));deleted+=rows.size;if(rows.size<400)break}
 }
 },clock)}catch(error){await recordPrivateHealth(db,clock(),false,true);throw error}
 const severity=await recordPrivateHealth(db,clock(),acquired);
 return {acquired,deleted,severity};
}
