import {expect,type Page} from '@playwright/test';
export const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
export async function setup(page:Page,allow=true){
 const now=Math.floor(Date.now()/1000),jwt=Buffer.from(JSON.stringify({alg:'RS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({aud:'demo-radiobalu',iss:'https://securetoken.google.com/demo-radiobalu',sub:'fixture-admin',user_id:'fixture-admin',iat:now,auth_time:now,exp:now+3600,email:'admin@example.test',firebase:{sign_in_provider:'password'}})).toString('base64url')+'.c3ludGhldGlj';
 const user={localId:'fixture-admin',email:'admin@example.test',emailVerified:true,passwordHash:'synthetic',providerUserInfo:[{providerId:'password',email:'admin@example.test',rawId:'admin@example.test'}]};
 await page.route('http://127.0.0.1:9099/**',route=>route.fulfill({status:200,headers:{'Access-Control-Allow-Origin':'*'},json:route.request().url().includes('accounts:lookup')?{users:[user]}:{...user,idToken:jwt,refreshToken:'synthetic-refresh',expiresIn:'3600',registered:true}}));
 const records:Record<string,Record<string,any>>={shows:{'published-show':{id:'published-show',slug:'published-show',title:'Synthetic published show',summary:'Fixture',blocks:[],presenterIds:[],status:'published',revision:1}},presenters:{},articles:{},pages:{},'schedule-series':{},media:{}};
 let seq=0,privateReads=0;const writes:{path:string;revision:string|undefined}[]=[];
 const entry={id:'private-request',kind:'dedication',songText:'Synthetic private request',message:'SYNTHETIC_PRIVATE_UI_BODY',permissionToUse:false,status:'received',revision:1,createdAt:new Date().toISOString(),expiresAt:new Date(Date.now()+60000).toISOString()};
 await page.route('**/api/v1/admin/**',async route=>{
 const req=route.request(),path=new URL(req.url()).pathname.replace('/api/v1/admin/',''),parts=path.split('/'),method=req.method();
 const fulfill=(status:number,json:unknown)=>route.fulfill({status,json});const denied=(status:number,code:string,message:string)=>fulfill(status,{error:{code,message}});
 if(path==='identity')return allow?fulfill(200,{data:{uid:'fixture-admin',role:'admin'}}):denied(403,'FORBIDDEN','Administrator access is required');
 if(!allow)return denied(403,'FORBIDDEN','Administrator access is required');
 if(path.startsWith('submissions')){privateReads++;if(method==='POST'){entry.status=req.postDataJSON().status;entry.revision++;return fulfill(200,{data:entry})}return fulfill(200,{data:parts[1]?entry:[entry],page:{nextCursor:null,hasMore:false}})}
 const resource=parts[0]!,collection=records[resource];if(!collection)return denied(404,'NOT_FOUND','Missing fixture');
 if(method==='GET'){if(resource==='media'&&parts[2]==='content')return route.fulfill({body:png,contentType:'image/png'});return fulfill(200,parts[1]?{data:collection[parts[1]]}:{data:Object.values(collection),page:{nextCursor:null,hasMore:false}})}
 writes.push({path,revision:req.headers()['if-match']});
 if(resource==='media'&&parts[1]==='uploads'){
 if(method==='POST'){collection['image-1']={id:'image-1',revision:1,state:'pending',...req.postDataJSON()};return fulfill(201,{data:{id:'image-1',revision:1,uploadPath:'/api/v1/admin/media/uploads/image-1/content',uploadToken:'synthetic-capability'}})}
 Object.assign(collection['image-1'],{revision:2,state:'uploaded',checksum:'a'.repeat(64)});return fulfill(200,{data:collection['image-1']});
 }
 if(parts[1]&&parts[2]){const value=collection[parts[1]];if(!value)return denied(404,'NOT_FOUND','Missing fixture');if(Number(req.headers()['if-match'])!==value.revision)return denied(409,'REVISION_CONFLICT','This content changed. Reload before saving.');value.revision++;if(parts[2]==='approve'){value.approvedAt=new Date().toISOString();value.state='approved'}else if(parts[2]==='revoke'){delete value.approvedAt;value.state='revoked'}else value.status=parts[2]==='publish'?'published':'draft';return fulfill(200,{data:value})}
 const body=req.postDataJSON();if(resource==='schedule-series'&&body.zone==='Invalid/Zone')return denied(400,'INVALID_SCHEDULE','Choose a valid source time zone');
 if(method==='POST'){const id=resource==='pages'?body.key:'created-'+(++seq);collection[id]={...body,id,status:'draft',revision:1};return fulfill(201,{data:collection[id]})}
 const value=collection[parts[1]!];if(Number(req.headers()['if-match'])!==value.revision)return denied(409,'REVISION_CONFLICT','This content changed. Reload before saving.');Object.assign(value,body,{revision:value.revision+1});return fulfill(200,{data:value});
 });
 return {records,writes,reads:()=>privateReads};
}
export async function login(page:Page){await page.goto('/admin');await page.getByRole('button',{name:'Use local test administrator'}).click();await expect(page).toHaveURL(/\/admin\/content$/)}
