import {mkdirSync,writeFileSync,existsSync,lstatSync} from 'node:fs';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';import {spawnSync} from 'node:child_process';
export function validateRun(run,expected){
 if(!/^[a-f0-9]{40}$/.test(expected.sha)||!/^\d+$/.test(expected.runId)||!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(expected.repository)||!expected.branch)throw Error('Explicit repository, branch, CI run and full commit are required');
 if(String(run.id)!==expected.runId||run.path!=='.github/workflows/ci.yml'||run.status!=='completed'||run.conclusion!=='success'||!['push','workflow_dispatch'].includes(run.event)||run.head_sha!==expected.sha||run.head_branch!==expected.branch||run.head_repository?.full_name!==expected.repository||run.repository?.full_name!==expected.repository)throw Error('Candidate must come from successful trusted same-repository CI at the selected commit');
}
export function validateArtifact(result,expected){
 const matches=(result.artifacts||[]).filter(value=>value.name==='candidate-'+expected.sha);
 if(matches.length!==1)throw Error('Exactly one candidate artifact is required');
 const artifact=matches[0];
 if(artifact.expired||!Number.isSafeInteger(artifact.id)||artifact.id<1||!Number.isSafeInteger(artifact.size_in_bytes)||artifact.size_in_bytes<1||artifact.size_in_bytes>250*1024*1024||!/^sha256:[a-f0-9]{64}$/.test(artifact.digest||'')||String(artifact.workflow_run?.id)!==expected.runId||artifact.workflow_run?.head_sha!==expected.sha)throw Error('Expired, oversized or unbound candidate artifact');
 return artifact;
}
async function request(path,token){const response=await fetch('https://api.github.com'+path,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(60000),redirect:'manual'});if(response.status!==200&&response.status!==302)throw Error('GitHub candidate lookup failed with HTTP '+response.status);return response}
async function download(){
 const env=process.env,expected={repository:env.GITHUB_REPOSITORY,branch:env.RADIO_RELEASE_BRANCH,sha:env.CANDIDATE_SHA,runId:env.CANDIDATE_RUN_ID};
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==env.RADIO_DEPLOY_REPOSITORY||!env.GH_TOKEN)throw Error('Trusted candidate downloads require explicit same-repository Actions context');
 // Validate input before constructing API paths.
 validateRun({id:Number(expected.runId),path:'.github/workflows/ci.yml',status:'completed',conclusion:'success',event:'push',head_sha:expected.sha,head_branch:expected.branch,head_repository:{full_name:expected.repository},repository:{full_name:expected.repository}},expected);
 const prefix='/repos/'+expected.repository;
 const run=await(await request(prefix+'/actions/runs/'+expected.runId,env.GH_TOKEN)).json();validateRun(run,expected);
 const artifact=validateArtifact(await(await request(prefix+'/actions/runs/'+expected.runId+'/artifacts?per_page=100',env.GH_TOKEN)).json(),expected);
 let response=await request(prefix+'/actions/artifacts/'+artifact.id+'/zip',env.GH_TOKEN);
 if(response.status===302){const location=new URL(response.headers.get('location'));if(location.protocol!=='https:'||location.username||location.password)throw Error('Invalid artifact redirect');response=await fetch(location,{signal:AbortSignal.timeout(60000)});}
 if(!response.ok||!response.body)throw Error('Artifact download failed');
 const parts=[];let size=0;for await(const part of response.body){size+=part.byteLength;if(size>250*1024*1024)throw Error('Artifact exceeds download limit');parts.push(part)}
 const archive=Buffer.concat(parts),digest='sha256:'+createHash('sha256').update(archive).digest('hex');
 if(digest!==artifact.digest)throw Error('Downloaded archive does not match GitHub artifact digest');
 const output=resolve('.release');if(existsSync(output)&&lstatSync(output).isSymbolicLink())throw Error('Release output may not be a symbolic link');if(existsSync(resolve(output,'candidate'))||existsSync(resolve(output,'candidate.zip')))throw Error('Candidate output must be fresh');
 mkdirSync(output,{recursive:true});writeFileSync(resolve(output,'candidate.zip'),archive);
 const extract=spawnSync('python3',['scripts/extract-candidate.py',resolve(output,'candidate.zip'),resolve(output,'candidate')],{stdio:'inherit',windowsHide:true});
 if(extract.status!==0)throw Error('Candidate archive extraction failed');
 writeFileSync(resolve(output,'provenance.json'),JSON.stringify({...expected,artifactId:artifact.id,digest},null,2)+'\n');
 console.log('Verified trusted CI candidate '+expected.sha+' from run '+expected.runId);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)download().catch(error=>{console.error(error.message);process.exitCode=1});
