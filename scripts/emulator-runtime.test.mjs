import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveEmulatorRuntime} from './emulator-runtime.mjs';
import {win32 as path} from 'node:path';
const root='C:\\Radio Balu',node=path.join(root,'.tools','node22','node.exe'),javaHome=path.join(root,'.tools','java','jdk-21'),java=path.join(javaHome,'bin','java.exe');
function setup(overrides={}){
 const files=new Set([node,path.join(root,'.tools','java'),java]);
 return {root,platform:'win32',executable:'C:\\global\\node.exe',env:{Path:'C:\\global',JAVA_HOME:'C:\\missing-java'},exists:value=>files.has(value),list:()=>['jdk-21'],run:(command)=>({status:0,stdout:command===node?'v22.22.3':'',stderr:command===java?'openjdk version "21.0.13"':''}),...overrides};
}
test('uses local Node/Java even when global Node is 26 and Java is absent from PATH',()=>{
 const runtime=resolveEmulatorRuntime(setup());
 assert.equal(runtime.node,node);assert.equal(runtime.java,java);assert.equal(runtime.env.JAVA_HOME,javaHome);
 assert.ok(runtime.env.Path.startsWith(path.dirname(node)+';'+path.dirname(java)+';'));
});
test('preserves one Windows PATH spelling without mutating the parent environment',()=>{
 const env={Path:'C:\\first',PATH:'C:\\other'};const runtime=resolveEmulatorRuntime(setup({env}));
 assert.equal(Object.keys(runtime.env).filter(key=>key.toLowerCase()==='path').length,1);assert.equal(env.PATH,'C:\\other');
});
test('supports JAVA_HOME paths with spaces when there is no project-local Java',()=>{
 const home='C:\\Program Files\\Java 21',binary=path.join(home,'bin','java.exe');
 const runtime=resolveEmulatorRuntime(setup({env:{Path:'',JAVA_HOME:home},exists:value=>[node,binary].includes(value),run:command=>({status:0,stdout:command===node?'v22.22.3':'',stderr:command===binary?'java version "21.0.9"':''})}));
 assert.equal(runtime.java,binary);
});
test('rejects outdated Java with an actionable message',()=>{
 assert.throws(()=>resolveEmulatorRuntime(setup({run:command=>({status:0,stdout:command===node?'v22.22.3':'',stderr:command===java?'java version "1.8.0_400"':''})})),/Java 21/);
});
test('rejects unsupported Node instead of invoking Firebase with it',()=>{
 assert.throws(()=>resolveEmulatorRuntime(setup({run:command=>({status:0,stdout:command===node?'v26.13.0':'',stderr:command===java?'openjdk version "21.0.13"':''})})),/Node 22.22.3/);
});
