import {createConnection} from 'node:net';

const project='demo-radiobalu';
function endpoint(value,name){
 const match=/^(localhost|127\.0\.0\.1|\[::1\]):([0-9]{1,5})$/i.exec(value);
 if(!match||Number(match[2])<1||Number(match[2])>65535)throw Error(name+' must point to a loopback emulator host and port');
 return match[1].toLowerCase()+':'+Number(match[2]);
}
export function demoEmulatorEnvironment(env,config){
 for(const name of ['GCLOUD_PROJECT','GOOGLE_CLOUD_PROJECT'])if(env[name]&&env[name]!==project)throw Error('Seeding is restricted to demo-radiobalu; '+name+' selects another project');
 if(env.RADIO_ENV&&env.RADIO_ENV!=='local')throw Error('Seeding is restricted to the local environment');
 if(env.FIREBASE_CONFIG){
 let firebase;try{firebase=JSON.parse(env.FIREBASE_CONFIG)}catch{throw Error('Seeding requires a local demo FIREBASE_CONFIG or no FIREBASE_CONFIG')}
 if(firebase.projectId&&firebase.projectId!==project)throw Error('FIREBASE_CONFIG selects another project; seeding is restricted to demo-radiobalu');
 }
 const local=(name)=>{const entry=config.emulators?.[name];if(!entry||!Number.isInteger(entry.port))throw Error('Missing local '+name+' emulator configuration');return (entry.host||'127.0.0.1')+':'+entry.port};
 return {GCLOUD_PROJECT:project,GOOGLE_CLOUD_PROJECT:project,
 FIRESTORE_EMULATOR_HOST:endpoint(env.FIRESTORE_EMULATOR_HOST||local('firestore'),'FIRESTORE_EMULATOR_HOST'),
 FIREBASE_AUTH_EMULATOR_HOST:endpoint(env.FIREBASE_AUTH_EMULATOR_HOST||local('auth'),'FIREBASE_AUTH_EMULATOR_HOST')};
}
export function requireRunningEmulator(address,name){
 return new Promise((resolve,reject)=>{
 const url=new URL('http://'+address),host=url.hostname.replace(/^\[|\]$/g,''),socket=createConnection({host,port:Number(url.port)});
 const fail=()=>{socket.destroy();reject(Error(name+' emulator is not reachable at '+address+'. Start npm run dev:emulators in another terminal, wait until it is ready, then retry.'))};
 socket.setTimeout(2000);socket.once('error',fail);socket.once('timeout',fail);socket.once('connect',()=>{socket.destroy();resolve()});
 });
}
