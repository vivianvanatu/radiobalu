export async function assertHostedResponse(response,{path,status,mode,requireNoindex}){
 if(response.status!==status)throw Error('Hosted route check failed: '+path+' expected HTTP '+status+', received '+response.status+'; response: '+(await response.text()).slice(0,250));
 if(!response.headers.get('cache-control')?.includes('no-store'))throw Error('Hosted cache check failed: '+path+' expected no-store, received '+JSON.stringify(response.headers.get('cache-control')));
 if(requireNoindex&&!response.headers.get('x-robots-tag')?.includes('noindex'))throw Error('Hosted noindex policy missing: '+path);
 if(path.startsWith('/api/')){
  if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Hosted API must return JSON: '+path);
  const body=await response.json();
  if(path==='/api/v1/health'&&(body.data?.environment!==mode||body.data?.status!=='ok'))throw Error('Hosted API environment/health mismatch');
  if(path==='/api/v1/admin/submissions'&&body.error?.code!=='UNAUTHENTICATED')throw Error('Hosted admin authentication boundary mismatch');
 }
}
