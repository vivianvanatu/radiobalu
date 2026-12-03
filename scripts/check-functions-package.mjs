import {mkdtempSync,cpSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,resolve,dirname,basename} from 'node:path';import {spawn} from 'node:child_process';import {verifyCandidate} from './verify-candidate.mjs';
const source=resolve(process.argv[2]||'.release/candidate');verifyCandidate(source);
if(!process.env.npm_execpath)throw Error('Use npm run test:functions-package so the locked npm executable is explicit');
const scratch=mkdtempSync(join(tmpdir(),'radiobalu-functions-'));
async function run(args){const code=await new Promise((resolve,reject)=>{const child=spawn(process.execPath,args,{cwd:scratch,stdio:'inherit',windowsHide:true});child.on('error',reject);child.on('exit',code=>resolve(code??1))});if(code!==0)throw Error('Standalone Functions package check failed')}
try{
 cpSync(join(source,'functions'),scratch,{recursive:true});
 await run([process.env.npm_execpath,'ci','--omit=dev','--ignore-scripts','--no-audit','--no-fund']);
 writeFileSync(join(scratch,'smoke.mjs'),`import * as endpoints from './lib/apps/backend/src/index.js';import sharp from 'sharp';import {normalizeImage} from './lib/apps/backend/src/content/image.js';
 const required=['api','ingestAirplays','removeExpiredAirplays','removeExpiredSubmissions','refreshProgramming'];
 if(required.some(name=>typeof endpoints[name]!=='function'))throw Error('Missing function definitions');
 if(required.some(name=>endpoints[name].__endpoint?.serviceAccountEmail?.toCEL?.()!=='{{ params.RADIO_RUNTIME_SERVICE_ACCOUNT }}'))throw Error('Function discovery must retain the runtime service account parameter before dotenv loading');
 const bytes=await sharp({create:{width:1,height:1,channels:3,background:'#d91d27'}}).png().toBuffer();await normalizeImage(bytes,'image/png');
 console.log('Standalone Functions imports and native image decoding passed.');`);
 await run(['smoke.mjs']);
}finally{if(dirname(scratch)!==resolve(tmpdir())||!basename(scratch).startsWith('radiobalu-functions-'))throw Error('Unexpected temporary output');rmSync(scratch,{recursive:true,force:true})}
