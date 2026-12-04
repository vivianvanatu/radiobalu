import {validatePackagedEnvironment} from './deployment-config.mjs';import {readFileSync} from 'node:fs';
import {hostedRequest} from './hosted-request.mjs';
import {assertHostedResponse} from './hosted-checks.mjs';
const mode=process.argv[2],profile=validatePackagedEnvironment(JSON.parse(readFileSync('.release/candidate/environment.json','utf8')));
if(!['preview','staging','production'].includes(mode)||profile.mode!==mode||process.env.PREVIEW_PROJECT_ID!==profile.projectId||process.env.PREVIEW_URL!==profile.apiBaseUrl)throw Error('Hosted smoke target must match the verified candidate');
for(const [path,status]of [['/',200],['/api/v1/health',200],['/api/v1/admin/submissions',401],['/tracks/forged-reference',404],['/admin',200]]){
 const response=await hostedRequest(profile.apiBaseUrl+path,status);
 await assertHostedResponse(response,{path,status,mode,requireNoindex:mode!=='production'||profile.customDomainEnabled===false||path==='/admin'||status>=400});
}
console.log('Hosted routing and anonymous/private-boundary smoke passed; audio, Google sign-in, App Check, retention and rollback acceptance still require recorded exercises.');
