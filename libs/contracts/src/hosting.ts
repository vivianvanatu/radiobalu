export function serverApiBase(env:Record<string,string|undefined>):string{
 const mode=env['RADIO_ENV']||'local',remote=!!env['K_SERVICE']||mode!=='local';
 if(!['local','preview','staging','production'].includes(mode)||env['K_SERVICE']&&mode==='local')throw Error('Explicit hosted RADIO_ENV is required');
 const value=env['RADIO_API_ORIGIN']||(remote?'':'http://127.0.0.1:8787');if(!value)throw Error('Explicit hosted API URL is required');
 const url=new URL(value);if(url.username||url.password||url.search||url.hash)throw Error('Invalid API URL');
 if(remote){
 const project=env['GCLOUD_PROJECT']||env['GOOGLE_CLOUD_PROJECT'],region=env['RADIO_REGION'],site=env['HOSTING_SITE_ID'];
 if(!project||!region||!site||site!==project||!/^[a-z0-9-]{3,30}$/.test(site)||project.startsWith('demo-')||['staging','production'].includes(mode)&&project!=='radiobalu-abaa4'||mode==='preview'&&project==='radiobalu-abaa4')throw Error('SSR project isolation failed');
 if(value!=='https://'+site+'.web.app')throw Error('SSR must use the selected project API');
 }else if(url.protocol!=='http:'||!['localhost','127.0.0.1','[::1]'].includes(url.hostname)||url.pathname!=='/')throw Error('Local SSR must use a loopback API');
 return value.replace(/\/$/,'')+'/api/v1';
}
