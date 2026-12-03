import {existsSync,readdirSync,readFileSync} from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {win32,posix} from 'node:path';
import {demoEmulatorEnvironment} from './emulator-env.mjs';

export function resolveEmulatorRuntime(options={}){
 const platform=options.platform||process.platform,path=platform==='win32'?win32:posix;
 const root=options.root||fileURLToPath(new URL('../',import.meta.url));
 const env={...(options.env||process.env)},exists=options.exists||existsSync,run=options.run||spawnSync;
 const list=options.list||(directory=>readdirSync(directory,{withFileTypes:true}).filter(entry=>entry.isDirectory()).map(entry=>entry.name));
 const keys=Object.keys(env).filter(key=>key.toLowerCase()==='path'),pathKey=keys[0]||(platform==='win32'?'Path':'PATH'),originalPath=env[pathKey]||'';
 for(const key of keys)if(key!==pathKey)delete env[key];
 const directories=originalPath.split(path.delimiter).map(value=>value.replace(/^"|"$/g,'')).filter(Boolean);
 const exe=platform==='win32'?'.exe':'';
 function version(command,args){try{const result=run(command,args,{encoding:'utf8',timeout:5000,windowsHide:true,env});return result.status===0?(result.stdout||'')+'\n'+(result.stderr||''):''}catch{return ''}}
 const nodes=[path.join(root,'.tools','node22','node'+exe),...directories.map(directory=>path.join(directory,'node'+exe)),options.executable||process.execPath];
 const node=[...new Set(nodes)].find(candidate=>{if(!exists(candidate))return false;const match=/\bv22\.(\d+)\.(\d+)/.exec(version(candidate,['--version']));return match&&(Number(match[1])>22||Number(match[1])===22&&Number(match[2])>=3)});
 if(!node)throw Error('Local emulators require Node 22.22.3 or newer within Node 22. Use the version in .nvmrc or provide .tools/node22.');
 const localJava=path.join(root,'.tools','java'),homes=[];
 if(exists(localJava))for(const directory of list(localJava).sort().reverse())homes.push(path.join(localJava,directory));
 if(env.JAVA_HOME)homes.push(env.JAVA_HOME.replace(/^"|"$/g,''));
 const candidates=[...homes.map(home=>path.join(home,'bin','java'+exe)),...directories.map(directory=>path.join(directory,'java'+exe))];
 const java=[...new Set(candidates)].find(candidate=>{if(!exists(candidate))return false;const match=/\b(?:openjdk|java)(?: version)?\s+"?(\d+)(?:\.(\d+))?/i.exec(version(candidate,['-version']));const major=match?(Number(match[1])===1?Number(match[2]):Number(match[1])):0;return major>=21});
 if(!java)throw Error('Java 21 or newer is required. Install Java and set JAVA_HOME, add its bin directory to PATH, or provide .tools/java/<jdk-or-jre>/bin/java. Then retry npm run dev:emulators.');
 env.JAVA_HOME=path.dirname(path.dirname(java));
 env[pathKey]=[path.dirname(node),path.dirname(java),originalPath].filter(Boolean).join(path.delimiter);
 return {root,node,java,env};
}
export function launchEmulators(action,command){
 const runtime=resolveEmulatorRuntime();
 const config=JSON.parse(readFileSync(new URL('../firebase.json',import.meta.url),'utf8'));
 Object.assign(runtime.env,demoEmulatorEnvironment(runtime.env,config));
 const args=[fileURLToPath(new URL('../node_modules/firebase-tools/lib/bin/firebase.js',import.meta.url)),'emulators:'+action,'--project','demo-radiobalu','--only','auth,firestore,storage'];
 if(command)args.push(command);
 console.log('Using Node 22 and Java from '+runtime.env.JAVA_HOME);
 const child=spawn(runtime.node,args,{cwd:runtime.root,stdio:'inherit',env:runtime.env,windowsHide:true});
 child.on('error',error=>{console.error(error.message);process.exitCode=1});
 child.on('exit',(code,signal)=>{process.exitCode=code??(signal?1:0)});
 return child;
}
