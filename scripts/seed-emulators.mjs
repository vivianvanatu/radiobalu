import {readFile} from 'node:fs/promises';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore,Timestamp} from 'firebase-admin/firestore';
import {getAuth} from 'firebase-admin/auth';
import {demoEmulatorEnvironment,requireRunningEmulator} from './emulator-env.mjs';

const config=JSON.parse(await readFile(new URL('../firebase.json',import.meta.url),'utf8'));
const env=demoEmulatorEnvironment(process.env,config);
Object.assign(process.env,env);
await Promise.all([
 requireRunningEmulator(env.FIRESTORE_EMULATOR_HOST,'Firestore'),
 requireRunningEmulator(env.FIREBASE_AUTH_EMULATOR_HOST,'Authentication')
]);
console.log('Seeding local demo-radiobalu fixtures.');
const app=initializeApp({projectId:'demo-radiobalu'}),db=getFirestore(app),auth=getAuth(app);
try{
 try{await auth.getUser('fixture-admin')}catch(error){if(error.code!=='auth/user-not-found')throw error;await auth.createUser({uid:'fixture-admin',email:'admin@example.test',password:'RadioBalu-test-only1!'})}
 await auth.setCustomUserClaims('fixture-admin',{admin:true});
 await db.doc('administrators/fixture-admin').set({active:true,role:'admin',updatedAt:Timestamp.now(),updatedBy:'emulator-seed'});
 const fixture=JSON.parse(await readFile(new URL('../tests/fixtures/content.json',import.meta.url),'utf8'));
 for(const [path,value]of Object.entries(fixture))await db.doc(path).set({...value,createdAt:Timestamp.now(),updatedAt:Timestamp.now(),publishedAt:Timestamp.now(),updatedBy:'emulator-seed',revision:1});
 console.log('Demo administrator and synthetic content are ready. Open /admin and choose Use local test administrator.');
}finally{await deleteApp(app)}
