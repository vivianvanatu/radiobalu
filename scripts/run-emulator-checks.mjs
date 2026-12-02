import {spawn} from 'node:child_process';
if(process.env.GCLOUD_PROJECT!=='demo-radiobalu')throw Error('Tests may only use demo-radiobalu');
for(const args of [['scripts/seed-emulators.mjs'],['node_modules/vitest/vitest.mjs','run','--config','vitest.security.config.mts']]){
 const code=await new Promise((resolve,reject)=>{const child=spawn(process.execPath,args,{stdio:'inherit',windowsHide:true});child.on('error',reject);child.on('exit',code=>resolve(code??1))});
 if(code!==0){process.exitCode=code;break}
}
