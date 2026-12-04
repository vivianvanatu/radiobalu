import {AngularNodeAppEngine,createNodeRequestHandler,isMainModule,writeResponseToNodeResponse} from '@angular/ssr/node';
import express from 'express';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {normalizeHostingHost,discardProxyHeaders} from './ssr-host';
const browser=resolve(dirname(fileURLToPath(import.meta.url)),'../browser');
const server=express();server.disable('x-powered-by');
server.use(express.static(browser,{index:false,redirect:false,setHeaders:(res,path)=>{
 if(/\.html$/.test(path)){res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex')}
 else res.setHeader('Cache-Control',/-[A-Z0-9]{8}\.(?:js|css)$/.test(path)?'public,max-age=31536000,immutable':'public,max-age=3600');
}}));
const allowedHosts=(process.env["SSR_ALLOWED_HOSTS"]||"localhost,127.0.0.1,radiobalu.com,radiobalu-abaa4.web.app,radiobalu-abaa4.firebaseapp.com").split(",");
// Match only Firebase's tag format on this service's explicitly configured hostname.
server.use((req,_res,next)=>{req.headers.host=normalizeHostingHost(req.headers.host,allowedHosts);discardProxyHeaders(req.headers);next()});
const angular=new AngularNodeAppEngine({allowedHosts,trustProxyHeaders:false});
server.use((req,res,next)=>{
 res.set('Cache-Control','no-store');
 angular.handle(req).then(response=>{
  if(!response)return next();
  // Hosting headers are not sufficient for error responses from a rewritten service.
  if(response.status>=400)response.headers.set('X-Robots-Tag','noindex,nofollow');
  return writeResponseToNodeResponse(response,res);
 }).catch(next);
});
if(isMainModule(import.meta.url)){const port=process.env['PORT']||4001;server.listen(port,()=>console.log('Radio Balu SSR on http://localhost:'+port));}
export const reqHandler=createNodeRequestHandler(server);

