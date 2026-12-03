import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';import {resolve,join} from 'node:path';import {pathToFileURL} from 'node:url';import {spawnSync} from 'node:child_process';
import {verifyCandidate} from './verify-candidate.mjs';import {validatePackagedEnvironment} from './deployment-config.mjs';
export function validateExecution(profile,env){
 const environment='radio-'+profile.mode;
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_EVENT_NAME!=='workflow_dispatch'||!env.RADIO_DEPLOY_REPOSITORY||env.GITHUB_REPOSITORY!==env.RADIO_DEPLOY_REPOSITORY||!env.RADIO_RELEASE_BRANCH||env.GITHUB_REF!=='refs/heads/'+env.RADIO_RELEASE_BRANCH||env.RADIO_DEPLOY_ENABLED!=='true'||env.RADIO_DEPLOY_ENVIRONMENT!==environment||env.RADIO_DEPLOY_PROJECT!==profile.projectId)throw Error('Deployment requires enabled same-repository manual workflow on the reviewed branch and protected environment');
 if(profile.mode==='production'&&env.RADIO_PRODUCTION_TRANSITION_AUTHORIZED!=='true')throw Error('Production transition has not been authorized');
}
export function releasePlan(profile,artifact,image){
 if(!profile.deployable||profile.testOnly||artifact.mode!==profile.mode||artifact.projectId!==profile.projectId||!/^[a-f0-9]{40}$/.test(artifact.sourceCommit))throw Error('Release environment does not match verified candidate');
 for(const field of ['imageRepository','functionServiceAccount','ssrServiceAccount','shareKeyId','sharePublicKeys'])if(!profile[field])throw Error('Release profile requires '+field);
 if(typeof image!=='string'||!image.startsWith(profile.imageRepository+'@sha256:')||!/^sha256:[a-f0-9]{64}$/.test(image.split('@')[1]||''))throw Error('Use an immutable image digest from the selected project repository');
 const project=profile.projectId;
 const firebase=args=>({tool:'firebase',args:['deploy','--non-interactive','--project',project,'--config','firebase.json','--only',args]});
 const settings=['RADIO_ENV='+profile.mode,'GCLOUD_PROJECT='+project,'RADIO_REGION='+profile.region,'HOSTING_SITE_ID='+profile.siteId,'RADIO_API_ORIGIN='+profile.apiBaseUrl,'SSR_ALLOWED_HOSTS='+profile.siteId+'.web.app;'+profile.siteId+'.firebaseapp.com'+(profile.mode==='production'?';radiobalu.com':'')];
 // gcloud accepts a custom dictionary separator. Host lists use commas in application configuration.
 settings[5]=settings[5].replaceAll(';',',');
 return [firebase('firestore,storage'),firebase('functions'),{tool:'gcloud',args:['run','deploy',profile.ssrService,'--project='+project,'--region='+profile.region,'--image='+image,'--service-account='+profile.ssrServiceAccount,'--allow-unauthenticated','--port=8080','--min-instances=0','--max-instances=3','--memory=512Mi','--cpu=1','--timeout=30','--set-env-vars=^|^'+settings.join('|'),'--quiet']},{tool:'configure-ssr-host',args:[profile.ssrService,project,profile.region,settings[5].slice('SSR_ALLOWED_HOSTS='.length)]},firebase('hosting')];
}
export function validateEvidence(value,sha,mode){
 if(!value||typeof value!=='object')throw Error('A reviewed evidence record is required');
 if(value.sourceCommit!==sha||value.mode!==mode||typeof value.reviewer!=='string'||!value.reviewer.trim()||typeof value.inspectionRecord!=='string'||!value.inspectionRecord.trim()||!['projectInspection','costApproval','iamReview','retentionCompatibility','signingKeyReadiness'].every(key=>value[key]===true))throw Error('Deployment prerequisite evidence is incomplete or belongs to another commit');
 if(mode==='production'&&!['T070','T087','T088','T089','T090','T091'].every(key=>value[key]===true))throw Error('Production release acceptance evidence is incomplete');
 return value;
}
function evidence(path,sha,mode){
 if(!path)throw Error('Supply reviewed release evidence for the exact commit');
 const tracked=spawnSync('git',['ls-files','--error-unmatch','--',path],{encoding:'utf8',windowsHide:true});
 if(tracked.status!==0)throw Error('Evidence must be a tracked, reviewed repository file');
 return validateEvidence(JSON.parse(readFileSync(path,'utf8')),sha,mode);
}
function cli(){
 const args=process.argv.slice(2),root=resolve('.release/candidate'),execute=args.includes('--execute');
 const mode=args.find(value=>['preview','staging','production'].includes(value));if(!mode)throw Error('Specify preview, staging or production');
 const artifact=verifyCandidate(root,{remote:true,commit:process.env.CANDIDATE_SHA});
 const profile=validatePackagedEnvironment(JSON.parse(readFileSync(join(root,'environment.json'),'utf8')));
 if(profile.mode!==mode)throw Error('Selected workflow cannot deploy this environment');
 const plan=releasePlan(profile,artifact,process.env.IMAGE_DIGEST||profile.imageRepository+'@sha256:'+'0'.repeat(64));
 const record=args.indexOf('--evidence');evidence(record<0?undefined:args[record+1],artifact.sourceCommit,mode);
 // Revalidate the generated Hosting configuration against the reviewed environment.
 const config=JSON.parse(readFileSync(join(root,'firebase.json'),'utf8'));
 if(config.hosting.site!==profile.siteId||config.hosting.rewrites[0]?.function?.functionId!=='api'||config.hosting.rewrites[0]?.function?.region!==profile.region||config.hosting.rewrites[1]?.run?.serviceId!==profile.ssrService||config.hosting.rewrites[1]?.run?.region!==profile.region)throw Error('Candidate routes do not match selected project services');
 if(args.includes('--check-context')||execute)validateExecution(profile,process.env);
 if(args.includes('--workflow-outputs')){
  if(!process.env.GITHUB_OUTPUT||!/^\d+$/.test(process.env.GITHUB_RUN_ID||''))throw Error('Workflow output requires Actions context');
  appendFileSync(process.env.GITHUB_OUTPUT,['image_tag='+profile.imageRepository+':ci-'+artifact.sourceCommit+'-'+process.env.GITHUB_RUN_ID,'image_registry='+new URL('https://'+profile.imageRepository).hostname,'hosting_url='+profile.apiBaseUrl].join('\n')+'\n');
 }
 if(!execute){console.log(JSON.stringify({mode,projectId:profile.projectId,sourceCommit:artifact.sourceCommit,commands:plan},null,2));return}
 validateExecution(profile,process.env);
 const provenance=JSON.parse(readFileSync('.release/provenance.json','utf8'));
 if(provenance.repository!==process.env.GITHUB_REPOSITORY||provenance.sha!==artifact.sourceCommit||provenance.runId!==process.env.CANDIDATE_RUN_ID||provenance.branch!==process.env.RADIO_RELEASE_BRANCH||!/^sha256:[a-f0-9]{64}$/.test(provenance.digest||''))throw Error('Verified CI provenance is required');
 if(process.platform!=='linux'||!process.env.IMAGE_DIGEST||process.env.IMAGE_DIGEST.endsWith('0'.repeat(64)))throw Error('Execution requires the Linux workflow and built image digest');
 const firebase=resolve('node_modules/firebase-tools/lib/bin/firebase.js');
 for(const step of plan){
  if(step.tool==='configure-ssr-host'){
   const [service,project,region,hosts]=step.args;
   const describe=spawnSync('gcloud',['run','services','describe',service,'--project='+project,'--region='+region,'--format=value(status.url)'],{encoding:'utf8',windowsHide:true});
   if(describe.status!==0)throw Error('Could not inspect deployed SSR URL');
   const url=new URL(describe.stdout.trim());if(url.protocol!=='https:'||!url.hostname.endsWith('.run.app')||url.username||url.password||url.pathname!=='/')throw Error('Unexpected SSR service URL');
   const update=spawnSync('gcloud',['run','services','update',service,'--project='+project,'--region='+region,'--update-env-vars=^|^SSR_ALLOWED_HOSTS='+hosts+','+url.hostname,'--quiet'],{stdio:'inherit',windowsHide:true});
   if(update.status!==0)throw Error('SSR allowed-host configuration failed before Hosting promotion');
   continue;
  }
  const command=step.tool==='firebase'?process.execPath:'gcloud',argv=step.tool==='firebase'?[firebase,...step.args]:step.args;const result=spawnSync(command,argv,{cwd:root,env:process.env,stdio:'inherit',windowsHide:true});if(result.status!==0)throw Error('Release stopped at '+step.tool+'; inspect partial deployment and use the recorded rollback procedure')}
 writeFileSync('.release/deployment-result.json',JSON.stringify({sourceCommit:artifact.sourceCommit,projectId:profile.projectId,mode,image:process.env.IMAGE_DIGEST,ciRunId:provenance.runId,deployedAt:new Date().toISOString()},null,2)+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{cli()}catch(error){console.error(error.message);process.exitCode=1}}
