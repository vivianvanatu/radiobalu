import {it,expect,afterEach} from 'vitest';import {mkdtempSync,readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,resolve,dirname,basename} from 'node:path';import {createHash} from 'node:crypto';import {verifyCandidate} from '../../scripts/verify-candidate.mjs';import {serverApiBase} from '../../libs/contracts/src/hosting';
const folders:string[]=[];
afterEach(()=>{for(const root of folders.splice(0)){if(dirname(root)!==resolve(tmpdir())||!basename(root).startsWith('radiobalu-artifact-'))throw Error('Unexpected temporary path');rmSync(root,{recursive:true,force:true})}});
function fixture(){const root=mkdtempSync(join(tmpdir(),'radiobalu-artifact-'));folders.push(root);const files={'environment.json':JSON.stringify({projectId:'radiobalu-preview-fixture',mode:'preview'}),'firebase.json':JSON.stringify({hosting:{public:'browser',rewrites:[{source:'/api/**',function:{pinTag:true}},{source:'**',run:{pinTag:true}}]}}),'server/server.mjs':'console.log("fixture")'};for(const [path,value]of Object.entries(files)){mkdirSync(dirname(join(root,path)),{recursive:true});writeFileSync(join(root,path),value)}writeFileSync(join(root,'artifact.json'),JSON.stringify({schemaVersion:1,sourceCommit:'a'.repeat(40),dirty:false,deployable:false,projectId:'radiobalu-preview-fixture',mode:'preview',files:Object.fromEntries(Object.entries(files).map(([key,value])=>[key,createHash('sha256').update(value).digest('hex')]))}));return root}
it('detects changed/unlisted files and refuses synthetic promotion',()=>{const root=fixture();expect(verifyCandidate(root).projectId).toBe('radiobalu-preview-fixture');expect(()=>verifyCandidate(root,{remote:true})).toThrow();writeFileSync(join(root,'server/server.mjs'),'changed');expect(()=>verifyCandidate(root)).toThrow('checksum');const extra=fixture();writeFileSync(join(extra,'credentials.json'),'not allowed');expect(()=>verifyCandidate(extra)).toThrow('Unlisted')});
it('hosted SSR cannot silently call localhost or another project API',()=>{const env={RADIO_ENV:'preview',K_SERVICE:'radiobalu-ssr',GCLOUD_PROJECT:'radiobalu-preview-fixture',RADIO_REGION:'europe-west1',HOSTING_SITE_ID:'radiobalu-preview-fixture'};expect(()=>serverApiBase(env)).toThrow();expect(()=>serverApiBase({...env,RADIO_API_ORIGIN:'http://127.0.0.1:8787'})).toThrow();expect(serverApiBase({...env,RADIO_API_ORIGIN:'https://radiobalu-preview-fixture.web.app'})).toBe('https://radiobalu-preview-fixture.web.app/api/v1');expect(serverApiBase({})).toBe('http://127.0.0.1:8787/api/v1')});

it('explains synthetic, dirty and outdated candidates separately',()=>{
 const root=fixture();
 expect(()=>verifyCandidate(root,{remote:true})).toThrow('synthetic');
 const path=join(root,'artifact.json'),manifest=JSON.parse(readFileSync(path,'utf8'));
 manifest.deployable=true;manifest.dirty=true;writeFileSync(path,JSON.stringify(manifest));
 expect(()=>verifyCandidate(root,{remote:true})).toThrow('uncommitted');
 manifest.dirty=false;manifest.retentionContract=0;manifest.routingContract=1;writeFileSync(path,JSON.stringify(manifest));
 expect(()=>verifyCandidate(root,{remote:true})).toThrow('outdated');
});
