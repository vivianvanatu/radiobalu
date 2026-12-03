import {spawnSync} from 'node:child_process';import {resolve} from 'node:path';import {tmpdir} from 'node:os';
import {it,expect} from 'vitest';
import {selectCiProfile} from '../../scripts/select-ci-profile.mjs';
import {assertDeploymentEnabled} from '../../scripts/release.mjs';
const context={event:'push',ref:'refs/heads/master',repository:'vivianvanatu/radiobalu'};
it('builds a production candidate for master without a manual profile choice',()=>{
 expect(selectCiProfile(context)).toBe('deployment/radiobalu.production.json');
 expect(selectCiProfile({...context,event:'workflow_dispatch'})).toBe('deployment/radiobalu.production.json');
});
it('keeps forks, pull requests and other branches on the synthetic fixture',()=>{
 for(const changed of [{event:'pull_request'},{event:'pull_request_target'},{ref:'refs/heads/main'},{repository:'someone/radiobalu'}])expect(selectCiProfile({...context,...changed,requestedProfile:'deployment/radiobalu.production.json'})).toBe('tests/fixtures/deployment.preview.json');
});
it('allows an explicit profile choice only on the trusted manual master run',()=>{
 expect(selectCiProfile({...context,event:'workflow_dispatch',requestedProfile:'tests/fixtures/deployment.preview.json'})).toBe('tests/fixtures/deployment.preview.json');
 expect(selectCiProfile({...context,requestedProfile:'tests/fixtures/deployment.preview.json'})).toBe('deployment/radiobalu.production.json');
 for(const path of ['../production.json','/tmp/production.json','deployment/test.json\nOTHER=value'])expect(()=>selectCiProfile({...context,event:'workflow_dispatch',requestedProfile:path})).toThrow();
});
it('explains exactly where to enable deployment when the environment variable is empty',()=>{
 expect(()=>assertDeploymentEnabled({},'radio-production')).toThrow('RADIO_DEPLOY_ENABLED=true');
 expect(()=>assertDeploymentEnabled({},'radio-production')).toThrow('radio-production');
 expect(()=>assertDeploymentEnabled({RADIO_DEPLOY_ENABLED:'true'},'radio-production')).not.toThrow();
});

it('checks deployment enablement before requiring a downloaded artifact',()=>{
 const script=resolve('scripts/release.mjs');
 const disabled=spawnSync(process.execPath,[script,'production','--check-enabled'],{cwd:tmpdir(),env:{...process.env,RADIO_DEPLOY_ENABLED:''},encoding:'utf8'});
 expect(disabled.status).toBe(1);expect(disabled.stderr).toContain('RADIO_DEPLOY_ENABLED=true');expect(disabled.stderr).toContain('radio-production');
 const enabled=spawnSync(process.execPath,[script,'production','--check-enabled'],{cwd:tmpdir(),env:{...process.env,RADIO_DEPLOY_ENABLED:'true'},encoding:'utf8'});
 expect(enabled.status).toBe(0);expect(enabled.stdout).toContain('enablement verified');
});
