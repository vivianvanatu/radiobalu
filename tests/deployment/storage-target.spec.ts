import {it,expect,vi} from 'vitest';
import {createRequire} from 'node:module';import {resolve} from 'node:path';import {readFileSync} from 'node:fs';
import {readEnvironment,hostingConfiguration,validateStorageTarget} from '../../scripts/deployment-config.mjs';
const require=createRequire(import.meta.url);
const cliStorage=require('../../node_modules/firebase-tools/lib/gcp/storage.js');
const {RulesDeploy}=require('../../node_modules/firebase-tools/lib/rulesDeploy.js');
const prepare=require('../../node_modules/firebase-tools/lib/deploy/storage/prepare.js').default;
it('prepares Storage rules for the exact configured bucket even if default-bucket discovery returns 404',async()=>{
 const config=hostingConfiguration(readEnvironment('deployment/radiobalu.production.json'));
 const discovery=vi.spyOn(cliStorage,'getDefaultBucket').mockRejectedValue(Object.assign(new Error('Firebase default metadata unavailable'),{status:404}));
 const compile=vi.spyOn(RulesDeploy.prototype,'compile').mockResolvedValue(undefined);
 const context:any={projectId:'radiobalu-abaa4'};
 await prepare(context,{project:'radiobalu-abaa4',only:'storage',config:{get:(key:string)=>(config as any)[key],path:(path:string)=>resolve(path)}});
 expect(discovery).not.toHaveBeenCalled();expect(compile).toHaveBeenCalledTimes(1);
 expect(context.storage.rulesConfigsToDeploy).toEqual([{bucket:'radiobalu-abaa4.firebasestorage.app',rules:'firebase/storage.rules'}]);
 expect(readFileSync('firebase/storage.rules','utf8')).toContain('allow read, write: if false;');
});

it('rejects legacy implicit targets and buckets from another project before deployment',()=>{
 const profile=readEnvironment('deployment/radiobalu.production.json');
 expect(()=>validateStorageTarget(profile,hostingConfiguration(profile))).not.toThrow();
 for(const storage of [{rules:'firebase/storage.rules'},[{bucket:'another-project.firebasestorage.app',rules:'firebase/storage.rules'}],[{bucket:profile.firebase.storageBucket,rules:'firebase/storage.rules',target:'alternate'}]])expect(()=>validateStorageTarget(profile,{storage})).toThrow('fresh production candidate');
});
