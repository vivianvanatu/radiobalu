import {mkdtempSync,cpSync,rmSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {resolve,join,dirname,basename} from 'node:path';import {spawn} from 'node:child_process';import {createServer} from 'node:net';import {verifyCandidate} from './verify-candidate.mjs';
const root=resolve(process.argv[2]||'.release/candidate');verifyCandidate(root);
const profile=JSON.parse(readFileSync(join(root,'environment.json'),'utf8'));
const scratch=mkdtempSync(join(tmpdir(),'radiobalu-ssr-'));for(const part of ['server','browser'])cpSync(join(root,part),join(scratch,part),{recursive:true});
const socket=createServer();await new Promise(resolve=>socket.listen(0,'127.0.0.1',resolve));const port=socket.address().port;await new Promise(resolve=>socket.close(resolve));
const env={...process.env,PORT:String(port),RADIO_ENV:profile.mode,GCLOUD_PROJECT:profile.projectId,RADIO_REGION:profile.region,HOSTING_SITE_ID:profile.siteId,RADIO_API_ORIGIN:profile.apiBaseUrl,SSR_ALLOWED_HOSTS:'127.0.0.1,localhost'};
const child=spawn(process.execPath,[join(scratch,'server/server.mjs')],{cwd:scratch,env,stdio:['ignore','pipe','pipe'],windowsHide:true});let errors='';child.stderr.on('data',data=>{errors+=data.toString()});
try{
 const base='http://127.0.0.1:'+port;let response;
 for(let attempt=0;attempt<100;attempt++){if(child.exitCode!==null)throw Error('Standalone SSR exited: '+errors);try{response=await fetch(base+'/',{signal:AbortSignal.timeout(10000)});break}catch{await new Promise(resolve=>setTimeout(resolve,100))}}
 if(!response)throw Error('Standalone SSR did not start');const html=await response.text();
 if(response.status!==200||!html.includes('Good music.')||response.headers.get('cache-control')!=='no-store')throw Error('Home did not render correctly');
 const admin=await fetch(base+'/admin/requests'),body=await admin.text();
 if(admin.status!==200||!admin.headers.get('x-robots-tag')?.includes('noindex')||admin.headers.get('cache-control')!=='no-store'||body.includes('SYNTHETIC_PRIVATE_UI_BODY'))throw Error('Private shell isolation failed');
 console.log('Standalone SSR smoke passed without workspace node_modules.');
}finally{
 if(child.exitCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve))}
 if(dirname(scratch)!==resolve(tmpdir())||!basename(scratch).startsWith('radiobalu-ssr-'))throw Error('Unexpected temporary output path');rmSync(scratch,{recursive:true,force:true});
}
