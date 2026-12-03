import {readFileSync} from 'node:fs';
import {createPublicKey} from 'node:crypto';
const production='radiobalu-abaa4';
const allowed=new Set(['mode','customDomainEnabled','projectId','siteId','region','ssrService','testOnly','appCheckSiteKey','firebase','imageRepository','functionServiceAccount','ssrServiceAccount','shareKeyId','sharePublicKeys']);
export function validateEnvironment(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(key=>!allowed.has(key)))throw Error('Use only the documented deployment fields; credentials do not belong in this file');
 const {mode,projectId,siteId,region,ssrService,appCheckSiteKey,firebase,testOnly=false}=input;
 if(!['preview','staging','production'].includes(mode))throw Error('An explicit preview, staging or production mode is required');
 if(input.customDomainEnabled!==undefined&&(typeof input.customDomainEnabled!=='boolean'||mode!=='production'))throw Error('Custom-domain configuration is a production boolean');
 if(typeof projectId!=='string'||!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId)||projectId.startsWith('demo-')||/SET_|REPLACE|EXAMPLE/i.test(projectId))throw Error('A real explicit project ID is required');
 if(mode==='preview'&&projectId===production||['staging','production'].includes(mode)&&projectId!==production)throw Error('Deployment project isolation failed');
 if(typeof siteId!=='string'||!/^[a-z0-9-]{3,30}$/.test(siteId)||/set-|replace|example/i.test(siteId))throw Error('An explicit Hosting site ID is required');
 if(siteId!==projectId)throw Error('Use the selected project default Hosting site; cross-project sites are forbidden');
 if(typeof region!=='string'||!/^([a-z]+)-([a-z]+)[0-9]$/.test(region))throw Error('An explicitly inspected region is required');
 if(typeof ssrService!=='string'||!/^[a-z][a-z0-9-]{0,48}$/.test(ssrService))throw Error('An explicit SSR service name is required');
 if(typeof testOnly!=='boolean'||typeof appCheckSiteKey!=='string'||appCheckSiteKey.length<8||/SET_|REPLACE|EXAMPLE/i.test(appCheckSiteKey))throw Error('Configure the public App Check site key before building');
 const fields=['apiKey','authDomain','projectId','storageBucket','messagingSenderId','appId','measurementId'];
 if(!firebase||Object.keys(firebase).some(key=>!fields.includes(key))||firebase.projectId!==projectId||firebase.authDomain!==projectId+'.firebaseapp.com'||![projectId+'.firebasestorage.app',projectId+'.appspot.com'].includes(firebase.storageBucket))throw Error('Frontend Firebase configuration must belong to the selected project');
 if(!/^AIza[A-Za-z0-9_-]{35}$/.test(firebase.apiKey||'')||!/^\d+$/.test(firebase.messagingSenderId||'')||!new RegExp('^1:'+firebase.messagingSenderId+':web:[a-f0-9]+$').test(firebase.appId||''))throw Error('Valid public Firebase application identifiers are required');
 for(const field of ['functionServiceAccount','ssrServiceAccount'])if(input[field]!==undefined&&(typeof input[field]!=='string'||!new RegExp('^[a-z][a-z0-9-]{3,29}@'+projectId+'\\.iam\\.gserviceaccount\\.com$').test(input[field])))throw Error('Runtime service accounts must belong to the selected project');
 if(input.imageRepository!==undefined&&(typeof input.imageRepository!=='string'||!new RegExp('^'+region+'-docker\\.pkg\\.dev/'+projectId+'/[a-z][a-z0-9-]*/[a-z][a-z0-9-]*$').test(input.imageRepository)))throw Error('Image repository must belong to the selected project and region');
 if(input.shareKeyId!==undefined||input.sharePublicKeys!==undefined){if(typeof input.shareKeyId!=='string'||!/^[A-Za-z0-9_-]{1,32}$/.test(input.shareKeyId)||!input.sharePublicKeys||Array.isArray(input.sharePublicKeys)||typeof input.sharePublicKeys!=='object'||!Object.hasOwn(input.sharePublicKeys,input.shareKeyId))throw Error('Configure the active share key and retained public registry together');for(const [id,pem]of Object.entries(input.sharePublicKeys)){if(!/^[A-Za-z0-9_-]{1,32}$/.test(id)||typeof pem!=='string'||!pem.startsWith('-----BEGIN PUBLIC KEY-----')||createPublicKey(pem).asymmetricKeyType!=='ed25519')throw Error('Only Ed25519 public verification keys belong in the profile')}}
 return {...input,testOnly,deployable:!testOnly,apiBaseUrl:'https://'+siteId+'.web.app',origins:['https://'+siteId+'.web.app','https://'+siteId+'.firebaseapp.com',...(mode==='production'&&input.customDomainEnabled!==false?['https://radiobalu.com']:[])]};
}
export function validatePackagedEnvironment(input){
 const {deployable,apiBaseUrl,origins,...source}=input;
 const profile=validateEnvironment(source);
 if(deployable!==profile.deployable||apiBaseUrl!==profile.apiBaseUrl||JSON.stringify(origins)!==JSON.stringify(profile.origins))throw Error('Packaged environment contains inconsistent derived settings');
 return profile;
}
export function readEnvironment(path){return validateEnvironment(JSON.parse(readFileSync(path,'utf8')))}
export function validateStorageTarget(profile,config){
 if(!Array.isArray(config.storage)||config.storage.length!==1||config.storage[0]?.bucket!==profile.firebase.storageBucket||config.storage[0]?.rules!=='firebase/storage.rules'||config.storage[0]?.target)throw Error('Candidate Storage configuration must explicitly target '+profile.firebase.storageBucket+'. Build a fresh production candidate with the updated workflow.');
}
export function hostingConfiguration(profile){
 return {
 functions:[{source:'functions',codebase:'radiobalu',runtime:'nodejs22',ignore:['node_modules','*.log','.env*']}],
 firestore:{rules:'firebase/firestore.rules',indexes:'firebase/firestore.indexes.json'},
 storage:[{bucket:profile.firebase.storageBucket,rules:'firebase/storage.rules'}],
 hosting:{site:profile.siteId,public:'browser',ignore:['firebase.json','**/.*','**/node_modules/**'],
 headers:[{source:'**',headers:[{key:'Cache-Control',value:'no-store'},...((profile.mode!=='production'||profile.customDomainEnabled===false)?[{key:'X-Robots-Tag',value:'noindex,nofollow'}]:[])]},{source:'**/*-????????.@(js|css)',headers:[{key:'Cache-Control',value:'public,max-age=31536000,immutable'}]}],
 rewrites:[{source:'/api/**',function:{functionId:'api',region:profile.region,pinTag:true}},{source:'**',run:{serviceId:profile.ssrService,region:profile.region,pinTag:true}}]}
 };
}
