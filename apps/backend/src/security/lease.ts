import type {Firestore} from 'firebase-admin/firestore';
import {randomUUID} from 'node:crypto';
export async function withLease(db:Firestore,key:string,job:()=>Promise<void>,now=Date.now):Promise<boolean>{
 const ref=db.doc('leases/'+key),owner=randomUUID();
 const acquired=await db.runTransaction(async tx=>{const current=(await tx.get(ref)).data();if(current&&current['until']>now())return false;tx.set(ref,{owner,until:now()+90000});return true});
 if(!acquired)return false;
 try{await job()}finally{await db.runTransaction(async tx=>{if((await tx.get(ref)).data()?.['owner']===owner)tx.delete(ref)})}
 return true;
}

