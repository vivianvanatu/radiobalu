import {expect,it} from 'vitest';
import {assertHostedResponse} from '../../scripts/hosted-checks.mjs';
const headers={'cache-control':'no-store','x-robots-tag':'noindex,nofollow','content-type':'application/json'};
const check={path:'/tracks/forged-reference',status:404,mode:'production',requireNoindex:true};
it('accepts a correctly marked missing track',async()=>{
 await expect(assertHostedResponse(new Response('',{status:404,headers}),check)).resolves.toBeUndefined();
});
it('rejects missing error-page headers and an SSR client-rendering fallback',async()=>{
 for(const [response,error]of [
  [new Response('',{status:404,headers:{'cache-control':'no-store'}}),'noindex'],
  [new Response('',{status:404,headers:{'x-robots-tag':'noindex'}}),'cache'],
  [new Response('',{status:200,headers}),'HTTP 404']
 ] as const)await expect(assertHostedResponse(response,check)).rejects.toThrow(error);
});
it('requires the real API health and anonymous authorization envelopes',async()=>{
 const health={...check,path:'/api/v1/health',status:200};
 await expect(assertHostedResponse(Response.json({data:{status:'ok',environment:'production'}},{headers}),health)).resolves.toBeUndefined();
 await expect(assertHostedResponse(Response.json({data:{status:'ok',environment:'local'}},{headers}),health)).rejects.toThrow('environment');
 const admin={...check,path:'/api/v1/admin/submissions',status:401};
 await expect(assertHostedResponse(Response.json({error:{code:'UNAUTHENTICATED'}},{status:401,headers}),admin)).resolves.toBeUndefined();
 await expect(assertHostedResponse(new Response('<html/>',{status:401,headers:{...headers,'content-type':'text/html'}}),admin)).rejects.toThrow('JSON');
 await expect(assertHostedResponse(Response.json({error:{code:'OTHER'}},{status:401,headers}),admin)).rejects.toThrow('authentication');
});
