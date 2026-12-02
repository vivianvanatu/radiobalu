import {spawn} from 'node:child_process';
const project='demo-radiobalu';
if(process.env.GCLOUD_PROJECT&&process.env.GCLOUD_PROJECT!==project)throw Error('Tests may only use demo-radiobalu');
const command='"'+process.execPath+'" scripts/seed-emulators.mjs && "'+process.execPath+'" node_modules/vitest/vitest.mjs run --config vitest.security.config.mts';
const child=spawn(process.execPath,['node_modules/firebase-tools/lib/bin/firebase.js','emulators:exec','--project',project,'--only','auth,firestore,storage',command],{stdio:'inherit',env:{...process.env,GCLOUD_PROJECT:project}});
child.on('error',error=>{console.error(error.message);process.exit(1)});
child.on('exit',code=>process.exit(code??1));

