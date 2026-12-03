import {it,expect} from 'vitest';import {readFileSync} from 'node:fs';import {parse} from 'yaml';
it('CI runs all checks with pinned actions and no deployment credentials',()=>{
 const workflow=parse(readFileSync('.github/workflows/ci.yml','utf8'));
 expect(workflow.on.pull_request_target).toBeUndefined();expect(workflow.permissions).toEqual({contents:'read'});
 expect(workflow.on.workflow_dispatch.inputs.profile.default).toBe('deployment/radiobalu.production.json');
 expect(workflow.jobs.verify.env.REQUESTED_DEPLOYMENT_PROFILE).toBe('${{ inputs.profile }}');
 expect(workflow.jobs.verify.steps.some((step:any)=>step.run==='node scripts/select-ci-profile.mjs')).toBe(true);
 const steps=workflow.jobs.verify.steps;for(const step of steps.filter((step:any)=>step.uses))expect(step.uses).toMatch(/@[a-f0-9]{40}$/);
 const commands=steps.map((step:any)=>step.run||'').join('\n');for(const command of ['npm test','npm run build','npm run test:emulator','npm run test:e2e','scripts/verify-candidate.mjs','scripts/smoke-candidate.mjs','test:functions-package'])expect(commands).toContain(command);
 expect(commands).not.toContain('firebase deploy');expect(commands).not.toContain('gcloud ');
});
it('freezes Pages publishing while the owner tests the Firebase project URL',()=>{
 const legacy=parse(readFileSync('.github/workflows/deploy.yml','utf8'));
 expect(Object.keys(legacy.on)).toEqual(['workflow_dispatch']);expect(legacy.permissions).toEqual({contents:'read'});
 expect(Object.keys(legacy.jobs)).toEqual(['explain']);expect(legacy.jobs.explain.steps).toHaveLength(1);
 expect(legacy.jobs.explain.steps[0].uses).toBeUndefined();expect(legacy.jobs.explain.steps[0].run).toMatch(/^echo /);
});

for(const [file,mode]of [['preview','preview'],['release','production']])it(file+' workflow is manual, protected and verifies context before OIDC',()=>{
 const workflow=parse(readFileSync('.github/workflows/'+file+'.yml','utf8')),job=workflow.jobs.deploy;
 expect(Object.keys(workflow.on)).toEqual(['workflow_dispatch']);expect(Object.keys(workflow.on.workflow_dispatch.inputs)).toEqual(['ci_run_id','candidate_sha']);expect(JSON.stringify(job)).not.toContain('EVIDENCE_PATH');expect(JSON.stringify(job)).not.toContain('--evidence');expect(job.environment).toBe('radio-'+mode);
 expect(workflow.permissions).toEqual({contents:'read'});expect(job.permissions).toEqual({contents:'read',actions:'read','id-token':'write'});
 expect(job.if).toContain('vars.RADIO_DEPLOY_REPOSITORY == github.repository');expect(job.if).toContain('github.ref');
 for(const step of job.steps.filter((step:any)=>step.uses))expect(step.uses).toMatch(/@[a-f0-9]{40}$/);
 const auth=job.steps.findIndex((step:any)=>step.uses?.startsWith('google-github-actions/auth@'));
 const preflight=job.steps.findIndex((step:any)=>step.run?.includes('--check-context'));
 const provenance=job.steps.findIndex((step:any)=>step.run?.includes('scripts/trusted-candidate.mjs'));
 const enabled=job.steps.findIndex((step:any)=>step.run?.includes('--check-enabled'));
 expect(enabled).toBeGreaterThan(-1);expect(provenance).toBeGreaterThan(enabled);
 expect(provenance).toBeGreaterThan(-1);expect(preflight).toBeGreaterThan(provenance);expect(auth).toBeGreaterThan(preflight);
 expect(job.env.RADIO_DEPLOY_ENABLED).toBe('${{ vars.RADIO_DEPLOY_ENABLED }}');
 expect(job.steps.find((step:any)=>step.run?.includes('--execute')).run).toContain('release.mjs '+mode);
 expect(JSON.stringify(job.steps)).not.toContain('credentials_json');expect(JSON.stringify(job.steps)).not.toContain('FIREBASE_TOKEN');
});
