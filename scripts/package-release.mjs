import {cpSync,existsSync,mkdirSync,readFileSync,writeFileSync,readdirSync,lstatSync,rmSync,unlinkSync} from 'node:fs';
import {resolve,relative,join,sep} from 'node:path';import {fileURLToPath} from 'node:url';import {spawnSync} from 'node:child_process';import {createHash} from 'node:crypto';import {readEnvironment,hostingConfiguration} from './deployment-config.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const profilePath=process.argv[2];if(!profilePath)throw Error('Supply a deployment profile, for example tests/fixtures/deployment.preview.json');
const profile=readEnvironment(resolve(profilePath)),output=resolve(root,'.release/candidate');
if(existsSync(join(root,'.release'))&&lstatSync(join(root,'.release')).isSymbolicLink())throw Error('Release output may not be a symbolic link');
if(existsSync(output))throw Error('Candidate output already exists. Use a new checkout or remove the verified .release/candidate directory before packaging');
mkdirSync(output,{recursive:true});
const workspace=join(output,'build-source');mkdirSync(workspace);
for(const entry of ['angular.json','tsconfig.json','tsconfig.app.json','package.json','apps/radio/src','libs'])cpSync(join(root,entry),join(workspace,entry),{recursive:true});
const frontend={production:true,apiBase:'/api/v1',analyticsEnabled:false,appCheckSiteKey:profile.appCheckSiteKey,firebase:profile.firebase};
writeFileSync(join(workspace,'apps/radio/src/environments/environment.production.ts'),'export const environment='+JSON.stringify(frontend)+';\n');
const build=spawnSync(process.execPath,[join(root,'node_modules/@angular/cli/bin/ng.js'),'build'],{cwd:workspace,stdio:'inherit'});
if(build.status!==0)process.exit(build.status??1);
for(const part of ['browser','server'])cpSync(join(workspace,'dist/radiobalu',part),join(output,part),{recursive:true});
for(const name of readdirSync(join(output,'browser')))if(/\.html$/.test(name)){
 unlinkSync(join(output,'browser',name));
}
const functions=join(output,'functions');mkdirSync(functions);
const backend=spawnSync(process.execPath,[join(root,'node_modules/typescript/bin/tsc'),'-p',join(root,'apps/backend/tsconfig.json'),'--outDir',join(functions,'lib')],{cwd:root,stdio:'inherit'});
if(backend.status!==0)process.exit(backend.status??1);
const pkg=JSON.parse(readFileSync(join(root,'apps/backend/package.json'),'utf8'));pkg.scripts={'gcp-build':''};
writeFileSync(join(functions,'package.json'),JSON.stringify(pkg,null,2)+'\n');
cpSync(join(root,'apps/backend/package-lock.json'),join(functions,'package-lock.json'));
cpSync(join(root,'firebase'),join(output,'firebase'),{recursive:true});
cpSync(join(root,'apps/radio/Dockerfile'),join(output,'Dockerfile'));
writeFileSync(join(output,'firebase.json'),JSON.stringify(hostingConfiguration(profile),null,2)+'\n');
writeFileSync(join(output,'environment.json'),JSON.stringify(profile,null,2)+'\n');
writeFileSync(join(output,'functions/.env.'+profile.projectId),Object.entries({RADIO_ENV:profile.mode,RADIO_REGION:profile.region,STORAGE_BUCKET:profile.firebase.storageBucket,ALLOWED_ORIGINS:profile.origins.join(','),APP_CHECK_ALLOWED_APP_IDS:profile.firebase.appId}).map(([key,value])=>key+'='+value).join('\n')+'\n');
if(resolve(workspace)!==resolve(root,'.release/candidate/build-source'))throw Error('Unexpected temporary build path');
rmSync(workspace,{recursive:true,force:true});
const hash=value=>createHash('sha256').update(value).digest('hex');
const files={};
function inventory(directory){for(const name of readdirSync(directory).sort()){const path=join(directory,name),stat=lstatSync(path);if(stat.isSymbolicLink())throw Error('Artifacts may not contain symbolic links');if(stat.isDirectory())inventory(path);else{const name=relative(output,path).split(sep).join('/');if(!name.startsWith('build-source/'))files[name]=hash(readFileSync(path))}}}
inventory(output);
const git=args=>{const result=spawnSync('git',args,{cwd:root,encoding:'utf8'});if(result.status!==0)throw Error('Git provenance unavailable');return result.stdout.trim()};
const artifact={schemaVersion:1,sourceCommit:git(['rev-parse','HEAD']),dirty:!!git(['status','--porcelain']),mode:profile.mode,projectId:profile.projectId,deployable:profile.deployable,files};
writeFileSync(join(output,'artifact.json'),JSON.stringify(artifact,null,2)+'\n');
console.log('Candidate prepared at '+relative(root,output)+'; no remote actions performed.');
