import {expect,it,vi} from 'vitest';
import {hostedRequest} from '../../scripts/hosted-request.mjs';
const html404=()=>new Response('<html>Page not found</html>',{status:404,headers:{'content-type':'text/html'}});
const options=()=>({sleep:vi.fn(async()=>{}),log:vi.fn()});
it('waits for a transient Hosting HTML 404 then returns the real unauthorized response',async()=>{
 const request=vi.fn().mockResolvedValueOnce(html404()).mockResolvedValueOnce(new Response('{}',{status:401}));
 const settings={...options(),request};expect((await hostedRequest('https://example.test/api',401,settings)).status).toBe(401);
 expect(request).toHaveBeenCalledTimes(2);expect(settings.sleep).toHaveBeenCalledWith(5000);
});
it('returns persistent gateway failures after a bounded number of attempts',async()=>{
 const request=vi.fn(async()=>html404());
 expect((await hostedRequest('https://example.test/api',401,{...options(),request})).status).toBe(404);
 expect(request).toHaveBeenCalledTimes(7);
});
it('does not retry application JSON 404s or an incorrect authentication status',async()=>{
 for(const status of [404,200,403]){
  const request=vi.fn(async()=>new Response('{}',{status,headers:{'content-type':'application/json'}}));
  expect((await hostedRequest('https://example.test/api',401,{...options(),request})).status).toBe(status);
  expect(request).toHaveBeenCalledTimes(1);
 }
});
