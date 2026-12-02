import {FieldPath,Timestamp,type Firestore,type DocumentSnapshot} from 'firebase-admin/firestore';
import {airplaySchema,type Airplay} from '../../../../libs/contracts/src/airplay.js';
import type {HistoryReader} from '../api/history.js';
function decode(doc:DocumentSnapshot):Airplay|null{
 if(!doc.exists)return null;const value=doc.data()!;
 for(const field of ['playedAt','observedAt','expiresAt']){if(!(value[field] instanceof Timestamp))throw Error('Invalid stored airplay timestamp');value[field]=value[field].toDate().toISOString()}
 return airplaySchema.parse({...value,id:doc.id});
}
export function archiveRepository(db:Firestore):HistoryReader&{get(id:string):Promise<Airplay|null>}{
 return {get:async id=>decode(await db.doc('airplays/'+id).get()),scan:async(filter,after,cutoff,take)=>{
 let query=db.collection('airplays').where('stationId','==','balu').where('playedAt','>=',Timestamp.fromDate(new Date(filter.from))).where('playedAt','>',Timestamp.fromMillis(cutoff)).where('playedAt','<',Timestamp.fromDate(new Date(filter.to))).orderBy('playedAt','desc').orderBy(FieldPath.documentId(),'desc');
 if(filter.words.length)query=query.where('wordPrefixes','array-contains',filter.words[0]);
 if(after)query=query.startAfter(Timestamp.fromDate(new Date(after.playedAt)),after.id);
 const snapshot=await query.limit(take).get();return snapshot.docs.map(doc=>decode(doc)!);
 }};
}
