import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoEmulatorEnvironment,requireRunningEmulator} from './emulator-env.mjs';
import {createServer} from 'node:net';
const config={emulators:{firestore:{host:'127.0.0.1',port:8080},auth:{host:'127.0.0.1',port:9099}}};
test('separate terminals default only to the configured demo emulators',()=>{
 const env=demoEmulatorEnvironment({},config);
 assert.equal(env.GCLOUD_PROJECT,'demo-radiobalu');assert.equal(env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8080');assert.equal(env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:9099');
});
test('explicit loopback overrides support emulator-managed ports',()=>{
 const env=demoEmulatorEnvironment({GCLOUD_PROJECT:'demo-radiobalu',FIRESTORE_EMULATOR_HOST:'localhost:18080',FIREBASE_AUTH_EMULATOR_HOST:'[::1]:19099'},config);
 assert.equal(env.FIRESTORE_EMULATOR_HOST,'localhost:18080');assert.equal(env.FIREBASE_AUTH_EMULATOR_HOST,'[::1]:19099');
});
test('rejects production projects and nonlocal environments before any writes',()=>{
 for(const env of [{GCLOUD_PROJECT:'radiobalu-abaa4'},{GOOGLE_CLOUD_PROJECT:'radiobalu-abaa4'},{RADIO_ENV:'production'},{RADIO_ENV:'preview'},{FIREBASE_CONFIG:JSON.stringify({projectId:'radiobalu-abaa4'})}])assert.throws(()=>demoEmulatorEnvironment(env,config));
});
test('rejects remote or malformed emulator destinations',()=>{
 for(const host of ['media2.streambrothers.com:8080','https://127.0.0.1:8080','user@localhost:8080','127.0.0.1:0','127.0.0.1:65536','localhost:8080/path'])assert.throws(()=>demoEmulatorEnvironment({FIRESTORE_EMULATOR_HOST:host},config));
});
test('checks readiness and reports a useful error when an emulator is stopped',async()=>{
 const server=createServer(socket=>socket.end());await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const address='127.0.0.1:'+server.address().port;
 try{await requireRunningEmulator(address,'Test')}finally{await new Promise(resolve=>server.close(resolve))}
 await assert.rejects(requireRunningEmulator(address,'Test'),/npm run dev:emulators/);
});
