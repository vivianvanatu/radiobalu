export function readConfig(env:Record<string,string|undefined>){
 const mode=env['RADIO_ENV']||'local';if(!['local','preview','staging','production'].includes(mode))throw Error('Invalid RADIO_ENV');
 const projectId=env['GCLOUD_PROJECT']||'demo-radiobalu';
 if(mode==='local'&&projectId!=='demo-radiobalu')throw Error('Local execution is restricted to demo-radiobalu');
 if(['staging','production'].includes(mode)&&(projectId!=='radiobalu-abaa4'||env['FIRESTORE_EMULATOR_HOST']||env['FIREBASE_AUTH_EMULATOR_HOST']||env['FIREBASE_STORAGE_EMULATOR_HOST']))throw Error('Hosted project or emulator isolation failed');
 if(mode==='preview'&&(projectId==='radiobalu-abaa4'||projectId.startsWith('demo-')))throw Error('Preview requires a dedicated non-production project');
 return {mode,projectId,local:mode==='local',region:env['RADIO_REGION']||'europe-west1',
 origins:(env['ALLOWED_ORIGINS']||(mode==='local'?'http://127.0.0.1:4200,http://localhost:4200':mode==='staging'?'https://radiobalu-abaa4.web.app,https://radiobalu-abaa4.firebaseapp.com':'https://radiobalu.com')).split(','),
 metadataUrl:'https://media2.streambrothers.com:2020/json/stream/8016',
 streamUrl:'https://listen.radio.primcast.com/c/media2/281/CountryMusic',
 bucket:env['STORAGE_BUCKET']||(['staging','production'].includes(mode)?'radiobalu-abaa4.firebasestorage.app':projectId+'.appspot.com')};
}
export type Config=ReturnType<typeof readConfig>;

