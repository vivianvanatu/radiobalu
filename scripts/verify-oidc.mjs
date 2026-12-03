import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';
export function verifyOidc(env){
 const project=env.RADIO_DEPLOY_PROJECT,account=env.DEPLOY_ACCOUNT,provider=env.WIF_PROVIDER;
 if(!project||typeof account!=='string'||(!/^[a-z][a-z0-9-]{3,29}@/.test(account)||account.split('@')[1]!==project+'.iam.gserviceaccount.com')||!/^projects\/\d+\/locations\/global\/workloadIdentityPools\/[a-z0-9-]+\/providers\/[a-z0-9-]+$/.test(provider||''))throw Error('Explicit project-scoped deploy identity and WIF provider are required');
 if(env.GOOGLE_CREDENTIALS||env.FIREBASE_TOKEN||env.GOOGLE_APPLICATION_CREDENTIALS)throw Error('Use short-lived workflow OIDC, not injected credential files or Firebase tokens');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{verifyOidc(process.env);console.log('OIDC configuration shape verified; provider subject/IAM restrictions still require operator inspection')}catch(error){console.error(error.message);process.exitCode=1}}
