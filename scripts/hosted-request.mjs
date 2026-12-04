/** Allow newly pinned Hosting routes a bounded period to become reachable. */
export async function hostedRequest(url,expectedStatus,{request=fetch,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),log=console.log}={}){
 for(let attempt=0;attempt<7;attempt++){
  let response;
  try{response=await request(url,{redirect:'manual',signal:AbortSignal.timeout(10000)})}
  catch(error){if(attempt===6)throw error;log('Hosted connection unavailable; retry '+(attempt+1)+'/6');await sleep(5000);continue}
  const transient=response.status!==expectedStatus&&([502,503,504].includes(response.status)||(response.status===404&&response.headers.get('content-type')?.includes('text/html')));
  if(!transient||attempt===6)return response;
  await response.body?.cancel();
  log('Hosted route not ready (HTTP '+response.status+'); retry '+(attempt+1)+'/6');
  await sleep(5000);
 }
}
