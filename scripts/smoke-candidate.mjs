import {mkdtempSync,cpSync,rmSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {resolve,join,dirname,basename} from 'node:path';import {spawn} from 'node:child_process';import {createServer} from 'node:net';import {verifyCandidate} from './verify-candidate.mjs';
import {get} from 'node:http';
import {assertHostedResponse} from './hosted-checks.mjs';
// Node fetch may replace the Host header; use HTTP directly to exercise SSR validation.
function hostRequest(url,host){return new Promise((resolve,reject)=>{
 const request=get(url,{headers:{host,'x-forwarded-host':'untrusted.example','x-forwarded-proto':'https','x-forwarded-for':'192.0.2.1'}},response=>{let body='';response.on('data',data=>body+=data);response.on('end',()=>resolve({status:response.statusCode,cache:response.headers['cache-control'],robots:response.headers['x-robots-tag'],body}));response.on('error',reject)});
 request.setTimeout(30000,()=>request.destroy(Error('SSR host check timed out')));request.on('error',reject);
})}
const root=resolve(process.argv[2]||'.release/candidate');verifyCandidate(root);
const profile=JSON.parse(readFileSync(join(root,'environment.json'),'utf8'));
const scratch=mkdtempSync(join(tmpdir(),'radiobalu-ssr-'));for(const part of ['server','browser'])cpSync(join(root,part),join(scratch,part),{recursive:true});
const socket=createServer();await new Promise(resolve=>socket.listen(0,'127.0.0.1',resolve));const port=socket.address().port;await new Promise(resolve=>socket.close(resolve));
const serviceHost='radiobalu-ssr-test-ew.a.run.app';
const env={...process.env,PORT:String(port),RADIO_ENV:profile.mode,GCLOUD_PROJECT:profile.projectId,RADIO_REGION:profile.region,HOSTING_SITE_ID:profile.siteId,RADIO_API_ORIGIN:profile.apiBaseUrl,SSR_ALLOWED_HOSTS:'127.0.0.1,localhost,'+serviceHost};
const child=spawn(process.execPath,[join(scratch,'server/server.mjs')],{cwd:scratch,env,stdio:['ignore','pipe','pipe'],windowsHide:true});let errors='';child.stderr.on('data',data=>{errors+=data.toString()});
try{
 const base='http://127.0.0.1:'+port;let response;
 for(let attempt=0;attempt<100;attempt++){if(child.exitCode!==null)throw Error('Standalone SSR exited: '+errors);try{response=await fetch(base+'/',{signal:AbortSignal.timeout(10000)});break}catch{await new Promise(resolve=>setTimeout(resolve,100))}}
 if(!response)throw Error('Standalone SSR did not start');const html=await response.text();
 if(response.status!==200||!html.includes('Good music.')||response.headers.get('cache-control')!=='no-store')throw Error('Home did not render correctly');
 const tagged=await hostRequest(base+'/','fh-95bd218873582da2---'+serviceHost);
 if(tagged.status!==200||tagged.cache!=='no-store'||!tagged.body.includes('Good music.'))throw Error('Firebase Hosting tagged SSR host failed');
 const foreign=await hostRequest(base+'/','fh-abcd---other-ew.a.run.app');
 if(foreign.status!==400)throw Error('Unconfigured Cloud Run host was accepted');
 const missing=await hostRequest(base+'/not-a-radio-page','fh-95bd218873582da2---'+serviceHost);
 if(missing.status!==404||missing.cache!=='no-store'||!missing.robots?.includes('noindex'))throw Error('Missing SSR route status/cache/noindex policy failed');
 const forged=await hostRequest(base+'/tracks/forged-reference','fh-95bd218873582da2---'+serviceHost);
 if(forged.status!==404||forged.cache!=='no-store'||!forged.robots?.includes('noindex'))throw Error('Forged track status/cache/noindex policy failed');
 for(const [path,status]of [['/tracks/forged-reference',404],['/not-a-radio-page',404],['/admin',200],['/admin/requests',200]]){
  const result=await hostRequest(base+path,'fh-95bd218873582da2---'+serviceHost);
  await assertHostedResponse(new Response(result.body,{status:result.status,headers:{'cache-control':result.cache||'','x-robots-tag':result.robots||''}}),{path,status,mode:profile.mode,requireNoindex:true});
 }
 const admin=await fetch(base+'/admin/requests'),body=await admin.text();
 if(admin.status!==200||!admin.headers.get('x-robots-tag')?.includes('noindex')||admin.headers.get('cache-control')!=='no-store'||body.includes('SYNTHETIC_PRIVATE_UI_BODY'))throw Error('Private shell isolation failed');
 console.log('Standalone SSR smoke passed without workspace node_modules.');
}finally{
 if(child.exitCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve))}
 if(dirname(scratch)!==resolve(tmpdir())||!basename(scratch).startsWith('radiobalu-ssr-'))throw Error('Unexpected temporary output path');rmSync(scratch,{recursive:true,force:true});
}
