import {test,expect} from '@playwright/test';
const base=process.env['PREVIEW_URL'],project=process.env['PREVIEW_PROJECT_ID'],mode=process.env['PREVIEW_MODE']||'preview';
test.describe('authorized hosted preview smoke',()=>{
 test.skip(!base,'No authorized hosted preview URL was supplied; remote verification remains open.');
 test.beforeAll(()=>{if(!project||!['preview','production'].includes(mode)||(mode==='production'?project!=='radiobalu-abaa4':project==='radiobalu-abaa4')||project.startsWith('demo-')||!base||!['https://'+project+'.web.app','https://'+project+'.firebaseapp.com'].includes(base))throw Error('An explicitly selected preview or production project-URL target is required')});
 test('public/private boundaries and expiry are hosted correctly',async({request})=>{
 const health=await request.get(base+'/api/v1/health');expect(health.status()).toBe(200);expect((await health.json()).data.environment).toBe(mode);
 const denied=await request.get(base+'/api/v1/admin/submissions');expect(denied.status()).toBe(401);expect(denied.headers()['cache-control']).toBe('no-store');
 const admin=await request.get(base+'/admin');expect(admin.headers()['x-robots-tag']).toContain('noindex');expect(admin.headers()['cache-control']).toBe('no-store');
 expect((await request.get(base+'/tracks/forged-reference')).status()).toBe(404);
 });
 test('retained verification keys recognize physically deleted expired tracks',async({request})=>{const reference=process.env['PREVIEW_EXPIRED_REFERENCE'];test.skip(!reference,'Supply a verified rotated-key expired reference after the authorized replay/delete exercise');const result=await request.get(base+'/tracks/'+encodeURIComponent(reference!));expect(result.status()).toBe(410);expect(await result.text()).toContain('This airplay link has expired')});
});
