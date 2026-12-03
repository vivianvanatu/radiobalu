import {readFileSync} from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
export function oidcPlan(projectNumber){
 if(typeof projectNumber!=='string'||!/^\d{6,20}$/.test(projectNumber))throw Error('Use the inspected numeric Google Cloud project number');
 const project='radiobalu-abaa4',repository='vivianvanatu/radiobalu',pool='radio-github-prod',provider='github',account='radio-github-deploy';
 const accountEmail=account+'@'+project+'.iam.gserviceaccount.com',poolName='projects/'+projectNumber+'/locations/global/workloadIdentityPools/'+pool,providerName=poolName+'/providers/'+provider;
 const claims={repository_id:'1036527295',repository_owner_id:'108132884',repository,ref:'refs/heads/master',sub:'repo:'+repository+':environment:radio-production',workflow_ref:repository+'/.github/workflows/release.yml@refs/heads/master',event_name:'workflow_dispatch'};
 const mapping={'google.subject':'assertion.sub',...Object.fromEntries(Object.keys(claims).filter(key=>key!=='sub').map(key=>['attribute.'+key,'assertion.'+key]))};
 const workflowCondition="(assertion.workflow_ref == '"+claims.workflow_ref+"' || assertion.workflow_ref == '"+repository+"/.github/workflows/check-google-auth.yml@refs/heads/master')";
 const condition=Object.entries(claims).filter(([key])=>key!=='workflow_ref').map(([key,value])=>'assertion.'+key+" == '"+value+"'").concat(workflowCondition).join(' && ');
 const member='principal://iam.googleapis.com/'+poolName+'/subject/'+claims.sub;
 const scope=['--project='+project,'--quiet'];
 return {project,projectNumber,repository,repositoryId:claims.repository_id,ownerId:claims.repository_owner_id,pool,provider,accountEmail,poolName,providerName,mapping,condition,member,
 variables:{RADIO_WIF_PROVIDER:providerName,RADIO_DEPLOY_SERVICE_ACCOUNT:accountEmail},
 commands:[
 {kind:'apis',args:['services','enable','iam.googleapis.com','iamcredentials.googleapis.com','sts.googleapis.com',...scope]},
 {kind:'account',args:['iam','service-accounts','create',account,'--display-name=Radio Balu GitHub deploy',...scope]},
 {kind:'pool',args:['iam','workload-identity-pools','create',pool,'--location=global','--display-name=Radio Balu production GitHub',...scope]},
 {kind:'provider',args:['iam','workload-identity-pools','providers','create-oidc',provider,'--location=global','--workload-identity-pool='+pool,'--issuer-uri=https://token.actions.githubusercontent.com','--attribute-mapping='+Object.entries(mapping).map(([key,value])=>key+'='+value).join(','),'--attribute-condition='+condition,...scope]},
 {kind:'binding',args:['iam','service-accounts','add-iam-policy-binding',accountEmail,'--role=roles/iam.workloadIdentityUser','--member='+member,...scope]}
 ]};
}
export function verifyExistingProvider(value,plan){
 if(!value||value.name!==plan.providerName||value.state!=='ACTIVE'||value.disabled||value.oidc?.issuerUri!=='https://token.actions.githubusercontent.com'||(value.oidc.allowedAudiences||[]).length||value.attributeCondition!==plan.condition||JSON.stringify(Object.entries(value.attributeMapping||{}).sort())!==JSON.stringify(Object.entries(plan.mapping).sort()))throw Error('Existing provider differs from the exact production trust configuration; refusing to reuse or broaden it');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{
 if(process.argv[2]==='--verify-provider'){verifyExistingProvider(JSON.parse(readFileSync(process.argv[3],'utf8')),JSON.parse(readFileSync(process.argv[4],'utf8')));console.log('Existing provider matches production trust')}
 else console.log(JSON.stringify(oidcPlan(process.argv[2]),null,2));
}catch(error){console.error(error.message);process.exitCode=1}}
