import {initializeApp} from 'firebase-admin/app';import {getFirestore,Timestamp} from 'firebase-admin/firestore';import {getAuth} from 'firebase-admin/auth';
if(process.env.GCLOUD_PROJECT!=='demo-radiobalu'||!process.env.FIRESTORE_EMULATOR_HOST||!process.env.FIREBASE_AUTH_EMULATOR_HOST)throw Error('Explicit demo emulators required');
const app=initializeApp({projectId:'demo-radiobalu'}),db=getFirestore(app),auth=getAuth(app);
try{await auth.getUser('fixture-admin')}catch{await auth.createUser({uid:'fixture-admin',email:'admin@example.test',password:'RadioBalu-test-only1!'})}
await auth.setCustomUserClaims('fixture-admin',{admin:true});await db.doc('administrators/fixture-admin').set({active:true,role:'admin',updatedAt:Date.now(),updatedBy:'emulator-seed'});
const fixture=JSON.parse(await (await import('node:fs/promises')).readFile('tests/fixtures/content.json','utf8'));
for(const [path,value]of Object.entries(fixture))await db.doc(path).set({...value,createdAt:Timestamp.now(),updatedAt:Timestamp.now(),publishedAt:Timestamp.now(),updatedBy:'emulator-seed',revision:1});
console.log('Synthetic demo fixtures seeded; never use this script on a real Firebase project.');process.exit(0);

