import {Timestamp,type Firestore} from 'firebase-admin/firestore';
import {withLease} from '../security/lease.js';
export async function cleanAirplays(db:Firestore,now=Date.now){
 let deleted=0;
 const acquired=await withLease(db,'airplay-cleanup',async()=>{
 for(let batch=0;batch<10;batch++){
 const expired=await db.collection('airplays').where('expiresAt','<=',Timestamp.fromMillis(now())).orderBy('expiresAt').limit(400).get();
 if(expired.empty)break;
 const write=db.batch();for(const doc of expired.docs)write.delete(doc.ref);await write.commit();deleted+=expired.size;
 if(expired.size<400)break;
 }
 },now);
 return {acquired,deleted};
}
