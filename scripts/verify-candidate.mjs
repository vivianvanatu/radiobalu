import {readFileSync,readdirSync,lstatSync} from 'node:fs';import {resolve,relative,sep} from 'node:path';import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
export function verifyCandidate(directory,{remote=false,commit}={}){
 const root=resolve(directory),artifact=JSON.parse(readFileSync(resolve(root,'artifact.json'),'utf8'));
 if(artifact.schemaVersion!==1||!/^[a-f0-9]{40}$/.test(artifact.sourceCommit)||!artifact.files||typeof artifact.files!=='object')throw Error('Invalid candidate manifest');
 if(commit&&artifact.sourceCommit!==commit)throw Error('Candidate commit does not match');
 if(remote){
  if(artifact.dirty!==false)throw Error('Candidate contains uncommitted changes. Commit the configuration and select a fresh clean CI build.');
  if(artifact.deployable!==true)throw Error('This is a non-deployable synthetic verification artifact. Use a master production build or run Web verification with deployment/radiobalu.production.json, then select that new run ID and SHA.');
  if(artifact.retentionContract!==1||artifact.routingContract!==1)throw Error('Candidate retention/routing contract is outdated. Build a fresh production candidate with the current workflow.');
 }
 const found=new Set();
 function visit(dir){for(const name of readdirSync(dir)){const path=resolve(dir,name),stat=lstatSync(path);if(stat.isSymbolicLink())throw Error('Candidate symbolic links are forbidden');if(stat.isDirectory())visit(path);else{
 const key=relative(root,path).split(sep).join('/');if(key==='artifact.json')continue;
 if(!Object.hasOwn(artifact.files,key))throw Error('Unlisted artifact file: '+key);
 const bytes=readFileSync(path),hash=createHash('sha256').update(bytes).digest('hex');if(hash!==artifact.files[key])throw Error('Artifact checksum mismatch: '+key);
 if(/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(bytes.toString('utf8'))||/"private_key"\s*:\s*"-----BEGIN/.test(bytes.toString('utf8')))throw Error('Private key material is forbidden in artifacts');
 if(/\.spec\.(js|ts)$/.test(key)||key.startsWith('build-source/'))throw Error('Test/build sources must not ship');
 found.add(key);
 }}}
 visit(root);if(found.size!==Object.keys(artifact.files).length)throw Error('Artifact files are missing');
 const profile=JSON.parse(readFileSync(resolve(root,'environment.json'),'utf8'));if(profile.projectId!==artifact.projectId||profile.mode!==artifact.mode)throw Error('Artifact profile mismatch');
 const hosting=JSON.parse(readFileSync(resolve(root,'firebase.json'),'utf8'));if(hosting.hosting.public!=='browser'||hosting.hosting.rewrites[0]?.source!=='/api/**'||!hosting.hosting.rewrites[0]?.function?.pinTag||!hosting.hosting.rewrites[1]?.run?.pinTag)throw Error('Unsafe Hosting routes');
 return artifact;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{const artifact=verifyCandidate(process.argv[2]||'.release/candidate',{remote:process.argv.includes('--remote')});console.log(JSON.stringify({sourceCommit:artifact.sourceCommit,projectId:artifact.projectId,dirty:artifact.dirty,verifiedFiles:Object.keys(artifact.files).length}))}catch(error){console.error(error.message);process.exitCode=1}}
