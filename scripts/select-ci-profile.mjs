import {appendFileSync} from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
export function selectCiProfile({event,ref,repository,requestedProfile}){
 const trusted=repository==='vivianvanatu/radiobalu'&&ref==='refs/heads/master'&&['push','workflow_dispatch'].includes(event);
 if(!trusted)return 'tests/fixtures/deployment.preview.json';
 const profile=event==='workflow_dispatch'&&requestedProfile?requestedProfile:'deployment/radiobalu.production.json';
 if(typeof profile!=='string'||! /^(?:deployment|tests\/fixtures)\/[A-Za-z0-9._/-]+\.json$/.test(profile)||profile.split('/').includes('..'))throw Error('Choose a repository JSON profile under deployment/ or tests/fixtures/');
 return profile;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{
 const profile=selectCiProfile({event:process.env.GITHUB_EVENT_NAME,ref:process.env.GITHUB_REF,repository:process.env.GITHUB_REPOSITORY,requestedProfile:process.env.REQUESTED_DEPLOYMENT_PROFILE});
 if(!process.env.GITHUB_ENV)throw Error('CI profile selection requires the Actions environment file');
 appendFileSync(process.env.GITHUB_ENV,'DEPLOYMENT_PROFILE='+profile+'\n');console.log('Selected candidate profile: '+profile);
}catch(error){console.error(error.message);process.exitCode=1}}
