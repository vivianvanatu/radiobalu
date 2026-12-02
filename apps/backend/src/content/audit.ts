import {Timestamp,type Firestore} from 'firebase-admin/firestore';
export function audit(db:Firestore,actorUid:string,action:string,targetType:string,targetId:string,revision:number,at=Date.now()){
 return db.collection('auditEvents').add({actorUid,action,targetType,targetId,revision,at:Timestamp.fromMillis(at)});
}

