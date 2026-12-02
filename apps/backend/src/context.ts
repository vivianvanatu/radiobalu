import {getApps,initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {getStorage} from 'firebase-admin/storage';
import {getAppCheck} from 'firebase-admin/app-check';
import {readConfig} from './config.js';
export function context(env=process.env){
 const config=readConfig(env);
 if(config.local&&(!env['FIRESTORE_EMULATOR_HOST']||!env['FIREBASE_AUTH_EMULATOR_HOST']))throw Error('Local API requires Firestore and Auth emulators');
 const app=getApps().find(a=>a.name===config.projectId)||initializeApp({projectId:config.projectId,storageBucket:config.bucket},config.projectId);
 const db=getFirestore(app),auth=getAuth(app);
 return {config,db,auth,storage:getStorage(app),appCheck:getAppCheck(app),now:()=>Date.now(),
 admin:{verify:async(token:string)=>auth.verifyIdToken(token,true),active:async(uid:string)=>{const membership=(await db.doc('administrators/'+uid).get()).data();return membership?.['active']===true&&membership?.['role']==='admin'}}};
}
export type Context=ReturnType<typeof context>;

