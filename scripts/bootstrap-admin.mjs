import {initializeApp} from 'firebase-admin/app';import {getAuth} from 'firebase-admin/auth';import {getFirestore} from 'firebase-admin/firestore';
const uid=process.argv[2];if(!uid||!/^[A-Za-z0-9_-]{1,128}$/.test(uid))throw Error('Usage: bootstrap-admin.mjs <trusted uid>');
const projectId=process.env.GCLOUD_PROJECT||'demo-radiobalu';
if(projectId==='demo-radiobalu'){if(!process.env.FIREBASE_AUTH_EMULATOR_HOST||!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Demo emulators must be running');}
else if(!process.argv.includes('--authorized-production'))throw Error('Remote role provisioning requires explicit operator authorization');
const app=initializeApp({projectId});const auth=getAuth(app);const user=await auth.getUser(uid);
await auth.setCustomUserClaims(uid,{...user.customClaims,admin:true});
await getFirestore(app).doc('administrators/'+uid).set({active:true,role:'admin',updatedAt:Date.now(),updatedBy:'trusted-operator'});
console.log('Administrator membership updated; sign in again to refresh token.');

