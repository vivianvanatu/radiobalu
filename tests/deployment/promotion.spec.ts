import {verifyOidc} from '../../scripts/verify-oidc.mjs';
import {it,expect} from 'vitest';
import {generateKeyPairSync} from 'node:crypto';
import {validateEnvironment,validatePackagedEnvironment} from '../../scripts/deployment-config.mjs';
import {validateRun,validateArtifact} from '../../scripts/trusted-candidate.mjs';
import {releasePlan,validateExecution,validateEvidence} from '../../scripts/release.mjs';
import {readFileSync} from 'node:fs';
const sha='a'.repeat(40),repo='vivianvanatu/radiobalu';
const expected={repository:repo,branch:'transition-to-apps',sha,runId:'123'};
const run={id:123,path:'.github/workflows/ci.yml',status:'completed',conclusion:'success',event:'workflow_dispatch',head_sha:sha,head_branch:expected.branch,head_repository:{full_name:repo},repository:{full_name:repo}};
it('accepts only successful same-repository CI runs at the exact reviewed commit',()=>{
 expect(validateRun(run,expected)).toBeUndefined();
 for(const changes of [{event:'pull_request'},{conclusion:'failure'},{head_sha:'b'.repeat(40)},{head_branch:'master'},{head_repository:{full_name:'attacker/fork'}},{path:'.github/workflows/preview.yml'},{id:124}])expect(()=>validateRun({...run,...changes},expected)).toThrow();
});
it('binds one unexpired artifact and archive digest to the selected run',()=>{
 const artifact={id:456,name:'candidate-'+sha,expired:false,size_in_bytes:100,digest:'sha256:'+'b'.repeat(64),workflow_run:{id:123,head_sha:sha}};
 expect(validateArtifact({artifacts:[artifact]},expected).id).toBe(456);
 for(const values of [[],[artifact,artifact],[{...artifact,expired:true}],[{...artifact,workflow_run:{id:124,head_sha:sha}}],[{...artifact,digest:null}]])expect(()=>validateArtifact({artifacts:values},expected)).toThrow();
});
function profile(){
 const base=JSON.parse(readFileSync('tests/fixtures/deployment.preview.json','utf8'));
 const {publicKey}=generateKeyPairSync('ed25519');
 return validateEnvironment({...base,testOnly:false,imageRepository:base.region+'-docker.pkg.dev/'+base.projectId+'/radio/ssr',functionServiceAccount:'radio-functions@'+base.projectId+'.iam.gserviceaccount.com',ssrServiceAccount:'radio-renderer@'+base.projectId+'.iam.gserviceaccount.com',shareKeyId:'v1',sharePublicKeys:{v1:publicKey.export({format:'pem',type:'spki'}).toString()}});
}
it('plans API and SSR before Hosting, using immutable image digest and explicit project arguments',()=>{
 const p=profile(),plan=releasePlan(p,{sourceCommit:sha,mode:'preview',projectId:p.projectId},p.imageRepository+'@sha256:'+'b'.repeat(64));
 expect(plan.at(-1).args).toContain('hosting');expect(plan.at(-1).args).toContain(p.projectId);
 const ssr=plan.find(step=>step.args[0]==='run');expect(ssr.args).toContain('--image='+p.imageRepository+'@sha256:'+'b'.repeat(64));expect(ssr.args.join(' ')).toContain('HOSTING_SITE_ID='+p.siteId);
 expect(()=>releasePlan(p,{sourceCommit:sha,mode:'production',projectId:p.projectId},'latest')).toThrow();
 expect(()=>releasePlan({...p,testOnly:true,deployable:false},{sourceCommit:sha,mode:'preview',projectId:p.projectId},p.imageRepository+'@sha256:'+'b'.repeat(64))).toThrow();
});
it('refuses remote execution outside the enabled repository and protected environment',()=>{
 const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repo,RADIO_DEPLOY_REPOSITORY:repo,GITHUB_REF:'refs/heads/transition-to-apps',RADIO_RELEASE_BRANCH:'transition-to-apps',GITHUB_EVENT_NAME:'workflow_dispatch',RADIO_DEPLOY_ENABLED:'true',RADIO_DEPLOY_ENVIRONMENT:'radio-preview',RADIO_DEPLOY_PROJECT:'radiobalu-preview-fixture'};
 const p=profile();expect(()=>validateExecution(p,env)).not.toThrow();
 for(const change of [{GITHUB_ACTIONS:''},{RADIO_DEPLOY_ENABLED:'false'},{GITHUB_REPOSITORY:'attacker/fork'},{RADIO_DEPLOY_PROJECT:'radiobalu-abaa4'},{GITHUB_REF:'refs/heads/master'},{RADIO_DEPLOY_ENVIRONMENT:'radio-production'}])expect(()=>validateExecution(p,{...env,...change})).toThrow();
});
it('rejects project-confused runtime identities, image registries and non-Ed25519 keys',()=>{
 const p=profile();for(const change of [{functionServiceAccount:'radio-functions@radiobalu-abaa4.iam.gserviceaccount.com'},{ssrServiceAccount:'radio-renderer@'+p.projectId+'XiamXgserviceaccountXcom'},{imageRepository:'europe-west1-docker.pkg.dev/radiobalu-abaa4/radio/ssr'},{sharePublicKeys:{v1:'-----BEGIN PUBLIC KEY-----\ninvalid'}}])expect(()=>validateEnvironment({...JSON.parse(readFileSync('tests/fixtures/deployment.preview.json','utf8')),...change})).toThrow();
});

it('validates derived packaged settings instead of trusting edited API origins',()=>{
 const p=profile();expect(validatePackagedEnvironment(p).projectId).toBe(p.projectId);
 for(const change of [{apiBaseUrl:'https://radiobalu-abaa4.web.app'},{origins:['https://attacker.example']},{deployable:false}])expect(()=>validatePackagedEnvironment({...p,...change})).toThrow();
});
it('production requires separate explicit transition authorization',()=>{
 const p={...profile(),mode:'production',projectId:'radiobalu-abaa4'};
 const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repo,RADIO_DEPLOY_REPOSITORY:repo,GITHUB_REF:'refs/heads/transition-to-apps',RADIO_RELEASE_BRANCH:'transition-to-apps',GITHUB_EVENT_NAME:'workflow_dispatch',RADIO_DEPLOY_ENABLED:'true',RADIO_DEPLOY_ENVIRONMENT:'radio-production',RADIO_DEPLOY_PROJECT:p.projectId};
 expect(()=>validateExecution(p,env)).toThrow('authorized');
 expect(()=>validateExecution(p,{...env,RADIO_PRODUCTION_TRANSITION_AUTHORIZED:'true'})).not.toThrow();
});

it('requires commit-bound reviewed evidence and all production acceptance gates',()=>{
 const value={sourceCommit:sha,mode:'preview',reviewer:'Station owner',inspectionRecord:'docs/validation/inspection-record.md',projectInspection:true,costApproval:true,iamReview:true,retentionCompatibility:true,signingKeyReadiness:true};
 expect(validateEvidence(value,sha,'preview')).toBe(value);
 for(const change of [{sourceCommit:'b'.repeat(40)},{reviewer:''},{costApproval:false},{signingKeyReadiness:'true'}])expect(()=>validateEvidence({...value,...change},sha,'preview')).toThrow();
 expect(()=>validateEvidence({...value,mode:'production'},sha,'production')).toThrow();
 const complete={...value,mode:'production',T070:true,T087:true,T088:true,T089:true,T090:true,T091:true};
 expect(validateEvidence(complete,sha,'production')).toBe(complete);
 for(const gate of ['T070','T087','T088','T089','T090','T091'])expect(()=>validateEvidence({...complete,[gate]:false},sha,'production')).toThrow();
});

it('checks project-scoped short-lived identity settings before authentication',()=>{
 const env={RADIO_DEPLOY_PROJECT:'radiobalu-preview-fixture',DEPLOY_ACCOUNT:'radio-deployer@radiobalu-preview-fixture.iam.gserviceaccount.com',WIF_PROVIDER:'projects/123456789012/locations/global/workloadIdentityPools/radio/providers/github'};
 expect(()=>verifyOidc(env)).not.toThrow();
 for(const change of [{DEPLOY_ACCOUNT:'radio-deployer@radiobalu-abaa4.iam.gserviceaccount.com'},{DEPLOY_ACCOUNT:'bad@address@radiobalu-preview-fixture.iam.gserviceaccount.com'},{WIF_PROVIDER:''},{FIREBASE_TOKEN:'legacy-token'},{GOOGLE_APPLICATION_CREDENTIALS:'existing-key.json'}])expect(()=>verifyOidc({...env,...change})).toThrow();
});
