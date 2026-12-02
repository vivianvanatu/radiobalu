import {it,expect} from 'vitest';import {readFileSync} from 'node:fs';import {parse} from 'yaml';import {createHash} from 'node:crypto';
it('CI runs all checks with pinned actions and no deployment credentials',()=>{
 const workflow=parse(readFileSync('.github/workflows/ci.yml','utf8'));
 expect(workflow.on.pull_request_target).toBeUndefined();expect(workflow.permissions).toEqual({contents:'read'});
 const steps=workflow.jobs.verify.steps;for(const step of steps.filter((step:any)=>step.uses))expect(step.uses).toMatch(/@[a-f0-9]{40}$/);
 const commands=steps.map((step:any)=>step.run||'').join('\n');for(const command of ['npm test','npm run build','npm run test:emulator','npm run test:e2e','scripts/verify-candidate.mjs','scripts/smoke-candidate.mjs','test:functions-package'])expect(commands).toContain(command);
 expect(commands).not.toContain('firebase deploy');expect(commands).not.toContain('gcloud ');
});
it('keeps the existing Pages workflow unchanged until explicit cutover',()=>{
 const expected=readFileSync('tests/fixtures/legacy-pages.sha256','utf8').trim(),actual=createHash('sha256').update(readFileSync('.github/workflows/deploy.yml','utf8').replace(/\r\n/g,'\n')).digest('hex');
 expect(actual).toBe(expected);
});
