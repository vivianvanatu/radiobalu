import {parse} from 'yaml';import {readFileSync} from 'node:fs';
import {it,expect} from 'vitest';
import {oidcPlan,verifyExistingProvider} from '../../scripts/google-oidc-plan.mjs';
it('restricts identity to immutable repository IDs, master, production environment and release workflow',()=>{
 const plan=oidcPlan('123456789012');
 for(const condition of ["assertion.repository_id == '1036527295'","assertion.repository_owner_id == '108132884'","assertion.ref == 'refs/heads/master'","assertion.sub == 'repo:vivianvanatu/radiobalu:environment:radio-production'","assertion.workflow_ref == 'vivianvanatu/radiobalu/.github/workflows/release.yml@refs/heads/master'","assertion.event_name == 'workflow_dispatch'"])expect(plan.condition).toContain(condition);
 expect(plan.variables.RADIO_DEPLOY_SERVICE_ACCOUNT).toBe('radio-github-deploy@radiobalu-abaa4.iam.gserviceaccount.com');
 expect(plan.variables.RADIO_WIF_PROVIDER).toBe('projects/123456789012/locations/global/workloadIdentityPools/radio-github-prod/providers/github');
 const binding=plan.commands.find((step:any)=>step.kind==='binding');
 expect(binding.args).toContain('--role=roles/iam.workloadIdentityUser');
 expect(binding.args).toContain('--member=principal://iam.googleapis.com/projects/123456789012/locations/global/workloadIdentityPools/radio-github-prod/subject/repo:vivianvanatu/radiobalu:environment:radio-production');
 expect(JSON.stringify(plan)).not.toContain('roles/owner');expect(JSON.stringify(plan)).not.toContain('keys create');
 for(const step of plan.commands)expect(step.args).toContain('--project=radiobalu-abaa4');
});
it('rejects invalid project numbers and refuses to reuse a provider with wider trust',()=>{
 for(const value of ['', 'radiobalu-abaa4','123;whoami'])expect(()=>oidcPlan(value)).toThrow();
 const plan=oidcPlan('123456789012'),provider={name:plan.providerName,state:'ACTIVE',disabled:false,attributeMapping:plan.mapping,attributeCondition:plan.condition,oidc:{issuerUri:'https://token.actions.githubusercontent.com',allowedAudiences:[]}};
 expect(()=>verifyExistingProvider(provider,plan)).not.toThrow();
 for(const change of [{attributeCondition:"assertion.repository_owner == 'vivianvanatu'"},{disabled:true},{state:'DELETED'},{oidc:{issuerUri:'https://another-issuer.example'}},{attributeMapping:{'google.subject':'assertion.sub'}}])expect(()=>verifyExistingProvider({...provider,...change},plan)).toThrow();
});

it('production and authentication-check workflows use the real configured Google identity without deploying in the check',()=>{
 const plan=oidcPlan('565036617862');
 for(const name of ['release','check-google-auth']){
  const workflow=parse(readFileSync('.github/workflows/'+name+'.yml','utf8'));
  const job=workflow.jobs[name==='release'?'deploy':'authenticate'];
  expect(job.environment).toBe('radio-production');
  const auth=job.steps.find((step:any)=>step.uses?.startsWith('google-github-actions/auth@'));
  expect(auth.with.workload_identity_provider).toBe(plan.providerName);expect(auth.with.service_account).toBe(plan.accountEmail);
  if(name==='check-google-auth'){expect(auth.with.token_format).toBe('access_token');expect(auth.with.access_token_lifetime).toBe('300s');expect(JSON.stringify(job.steps)).not.toContain('release.mjs');expect(JSON.stringify(job.steps)).not.toContain('firebase deploy');}
 }
 expect(plan.condition).toContain("assertion.workflow_ref == 'vivianvanatu/radiobalu/.github/workflows/check-google-auth.yml@refs/heads/master'");
});
