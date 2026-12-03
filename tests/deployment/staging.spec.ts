import {parse} from 'yaml';

import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {validateEnvironment,hostingConfiguration} from '../../scripts/deployment-config.mjs';
import {readConfig} from '../../apps/backend/src/config';
import {serverApiBase} from '../../libs/contracts/src/hosting';
import {validateExecution,validateEvidence} from '../../scripts/release.mjs';
const firebase={apiKey:'AIzaSyDyBxdOKKOGDVfr7cSfHpTRABJmk0zxWwU',authDomain:'radiobalu-abaa4.firebaseapp.com',projectId:'radiobalu-abaa4',storageBucket:'radiobalu-abaa4.firebasestorage.app',messagingSenderId:'565036617862',appId:'1:565036617862:web:acd4dbd968adf2785c0107',measurementId:'G-VDDJMXZQTK'};
const source={mode:'staging',projectId:firebase.projectId,siteId:firebase.projectId,region:'europe-west1',ssrService:'radiobalu-ssr',testOnly:true,appCheckSiteKey:'synthetic-key-for-test-only',firebase};
it('staging targets exactly the owner-selected project and no custom-domain origins',()=>{
 const profile=validateEnvironment(source);
 expect(profile.apiBaseUrl).toBe('https://radiobalu-abaa4.web.app');
 expect(profile.origins).toEqual(['https://radiobalu-abaa4.web.app','https://radiobalu-abaa4.firebaseapp.com']);
 expect(hostingConfiguration(profile).hosting.headers[0].headers).toContainEqual({key:'X-Robots-Tag',value:'noindex,nofollow'});
 for(const projectId of ['demo-radiobalu','other-radio-project'])expect(()=>validateEnvironment({...source,projectId,siteId:projectId,firebase:{...firebase,projectId,authDomain:projectId+'.firebaseapp.com',storageBucket:projectId+'.firebasestorage.app'}})).toThrow();
});
it('hosted staging backend and SSR stay on the selected project URL and reject emulators',()=>{
 const env={RADIO_ENV:'staging',GCLOUD_PROJECT:firebase.projectId,RADIO_REGION:'europe-west1',HOSTING_SITE_ID:firebase.projectId,RADIO_API_ORIGIN:'https://radiobalu-abaa4.web.app'};
 expect(readConfig(env).origins).not.toContain('https://radiobalu.com');
 expect(readConfig(env).bucket).toBe(firebase.storageBucket);
 expect(serverApiBase(env)).toBe('https://radiobalu-abaa4.web.app/api/v1');
 for(const changed of [{GCLOUD_PROJECT:'another-radio-project'},{FIRESTORE_EMULATOR_HOST:'127.0.0.1:8080'},{FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9099'},{FIREBASE_STORAGE_EMULATOR_HOST:'127.0.0.1:9199'}])expect(()=>readConfig({...env,...changed})).toThrow();
 expect(()=>serverApiBase({...env,RADIO_API_ORIGIN:'https://radiobalu.com'})).toThrow();
});
it('staging uses its own protected environment without claiming domain-cutover acceptance',()=>{
 const profile=validateEnvironment(source);
 const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'vivianvanatu/radiobalu',RADIO_DEPLOY_REPOSITORY:'vivianvanatu/radiobalu',GITHUB_REF:'refs/heads/master',RADIO_RELEASE_BRANCH:'master',GITHUB_EVENT_NAME:'workflow_dispatch',RADIO_DEPLOY_ENABLED:'true',RADIO_DEPLOY_ENVIRONMENT:'radio-staging',RADIO_DEPLOY_PROJECT:firebase.projectId};
 expect(()=>validateExecution(profile,env)).not.toThrow();
 expect(()=>validateExecution(profile,{...env,RADIO_DEPLOY_PROJECT:'another-radio-project'})).toThrow();
 expect(()=>validateExecution(profile,{...env,RADIO_DEPLOY_ENVIRONMENT:'radio-production'})).toThrow();
 const record={sourceCommit:'a'.repeat(40),mode:'staging',reviewer:'Owner',inspectionRecord:'reviewed-project-record',projectInspection:true,costApproval:true,iamReview:true,retentionCompatibility:true,signingKeyReadiness:true};
 expect(()=>validateEvidence(record,record.sourceCommit,'staging')).not.toThrow();
 expect(()=>validateEvidence({...record,mode:'production'},record.sourceCommit,'production')).toThrow();
});
it('tracked staging profile preserves supplied identifiers and blocks unconfigured App Check',()=>{
 const configured=JSON.parse(readFileSync('deployment/radiobalu.staging.json','utf8'));
 expect(configured.mode).toBe('staging');expect(configured.projectId).toBe(firebase.projectId);expect(configured.firebase).toEqual(firebase);
 expect(()=>validateEnvironment({...configured,appCheckSiteKey:''})).toThrow('App Check');
});

it('the project-URL workflow is fixed to radiobalu-abaa4 and cannot run on a push',()=>{
 const workflow=parse(readFileSync('.github/workflows/staging.yml','utf8'));
 expect(Object.keys(workflow.on)).toEqual(['workflow_dispatch']);
 expect(workflow.jobs.deploy.environment).toBe('radio-staging');
 expect(workflow.jobs.deploy.env.RADIO_DEPLOY_PROJECT).toBe('radiobalu-abaa4');
 const auth=workflow.jobs.deploy.steps.find((step:any)=>step.uses?.startsWith('google-github-actions/auth@'));
 expect(auth.with.project_id).toBe('radiobalu-abaa4');
});
