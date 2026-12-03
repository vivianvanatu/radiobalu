import {spawnSync} from 'node:child_process';
import {existsSync,copyFileSync} from 'node:fs';
for(const args of [['node_modules/@angular/cli/bin/ng.js','build'],['node_modules/typescript/bin/tsc','-p','apps/backend/tsconfig.json']]){
 const result=spawnSync(process.execPath,args,{stdio:'inherit'});if(result.status!==0)process.exit(result.status??1);
}
if(existsSync('dist/radiobalu/browser/index.csr.html'))copyFileSync('dist/radiobalu/browser/index.csr.html','dist/radiobalu/browser/index.html');

