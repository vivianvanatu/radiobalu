import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';import {readEnvironment} from './deployment-config.mjs';
export function verifyEnvironment(path,expectedMode,{remote=false}={}){
 const profile=readEnvironment(path);
 if(expectedMode&&profile.mode!==expectedMode)throw Error('The deployment mode does not match the selected workflow');
 if(remote&&!profile.deployable)throw Error('Synthetic CI profiles cannot deploy remotely');
 return profile;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{const [path,mode]=process.argv.slice(2);if(!path)throw Error('Supply an explicit deployment profile');const profile=verifyEnvironment(path,mode,{remote:process.argv.includes('--remote')});console.log(JSON.stringify({mode:profile.mode,projectId:profile.projectId,region:profile.region,siteId:profile.siteId,deployable:profile.deployable}))}catch(error){console.error(error.message);process.exitCode=1}
}
