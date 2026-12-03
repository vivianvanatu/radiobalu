import {it,expect,vi} from 'vitest';
import {createRequire} from 'node:module';
import {getApps} from 'firebase-admin/app';
const require=createRequire(import.meta.url);
const {stackToWire}=require('../../../node_modules/firebase-functions/lib/runtime/manifest.js');
const ensure=require('../../../node_modules/firebase-tools/lib/deploy/functions/ensure.js');
const secretManager=require('../../../node_modules/firebase-tools/lib/gcp/secretManager.js');
const cliUtils=require('../../../node_modules/firebase-tools/lib/utils.js');
const {resolveString,ParamValue}=require('../../../node_modules/firebase-tools/lib/deploy/functions/params.js');
it('discovers the configured runtime identity before dotenv is loaded, without initializing Firebase',async()=>{
 vi.stubEnv('RADIO_RUNTIME_SERVICE_ACCOUNT',undefined);vi.stubEnv('FUNCTIONS_CONTROL_API','true');
 const before=getApps().length;
 try{
  const functions=await import('./index');
  const names=['api','ingestAirplays','removeExpiredAirplays','removeExpiredSubmissions','refreshProgramming'] as const;
  const wire=stackToWire({endpoints:Object.fromEntries(names.map(name=>[name,{...(functions[name] as any).__endpoint}]))});
  for(const name of names){
   expect(wire.endpoints[name].serviceAccountEmail,name).toBe('{{ params.RADIO_RUNTIME_SERVICE_ACCOUNT }}');
   for(const account of ['radio-functions@radiobalu-abaa4.iam.gserviceaccount.com','radio-functions@preview-project.iam.gserviceaccount.com']){
    expect(resolveString(wire.endpoints[name].serviceAccountEmail,{RADIO_RUNTIME_SERVICE_ACCOUNT:new ParamValue(account,false,{string:true})})).toBe(account);
   }
  }
  expect(wire.endpoints.api.secretEnvironmentVariables.map((value:any)=>value.key)).toEqual(['RADIO_SHARE_PRIVATE_KEY','RADIO_CURSOR_KEY','RADIO_SUBMISSION_HMAC_KEY']);
  const account='radio-functions@radiobalu-abaa4.iam.gserviceaccount.com';
  const values={RADIO_RUNTIME_SERVICE_ACCOUNT:new ParamValue(account,false,{string:true})};
  const want={endpoints:{'europe-west1':Object.fromEntries(names.map(name=>[name,{serviceAccount:resolveString(wire.endpoints[name].serviceAccountEmail,values),secretEnvironmentVariables:(wire.endpoints[name].secretEnvironmentVariables||[]).map((value:any)=>({secret:value.key}))}]))}};
  const defaultAccount=vi.spyOn(ensure,'defaultServiceAccount').mockRejectedValue(new Error('Must not fall back to Compute'));
  vi.spyOn(secretManager,'getIamPolicy').mockResolvedValue({bindings:[{role:'roles/secretmanager.secretAccessor',members:['serviceAccount:'+account]}]});
  const setPolicy=vi.spyOn(secretManager,'setIamPolicy').mockRejectedValue(new Error('Must not modify secret IAM'));
  vi.spyOn(cliUtils,'logLabeledBullet').mockImplementation(()=>{});vi.spyOn(cliUtils,'logLabeledSuccess').mockImplementation(()=>{});
  await ensure.secretAccess('radiobalu-abaa4',want,{endpoints:{}},false);
  expect(defaultAccount).not.toHaveBeenCalled();expect(setPolicy).not.toHaveBeenCalled();
  expect(getApps().length).toBe(before);
 }finally{vi.unstubAllEnvs()}
});
