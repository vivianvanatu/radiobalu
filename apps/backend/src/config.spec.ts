import {describe,it,expect} from 'vitest';
import {readConfig} from './config';
describe('environment isolation',()=>{
 it('defaults to isolated demo project',()=>expect(readConfig({}).projectId).toBe('demo-radiobalu'));
 it('rejects production selected accidentally in local mode',()=>expect(()=>readConfig({GCLOUD_PROJECT:'radiobalu-abaa4'})).toThrow());
 it('rejects emulator flags and demo identifiers in production mode',()=>expect(()=>readConfig({RADIO_ENV:'production',GCLOUD_PROJECT:'demo-radiobalu',FIRESTORE_EMULATOR_HOST:'127.0.0.1:8080'})).toThrow());
});

