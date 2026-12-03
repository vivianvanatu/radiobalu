import {it,expect,afterAll} from 'vitest';import request from 'supertest';import {initializeApp,deleteApp,getApps} from 'firebase-admin/app';import {getFirestore,Timestamp} from 'firebase-admin/firestore';import {createApp} from '../../apps/backend/src/api/index';import {readConfig} from '../../apps/backend/src/config';import {mountSubmissions,acceptSubmission} from '../../apps/backend/src/api/submissions';import {trustedSource} from '../../apps/backend/src/security/submission-guard';import {cleanSubmissions} from '../../apps/backend/src/retention/submissions';
const app=initializeApp({projectId:'demo-radiobalu'},'private-submissions-tests'),db=getFirestore(app),DAY=86400000,start=1800000000000;let now=start;
const guard={key:Buffer.alloc(32,11),verify:async(token:string)=>{if(token!=='demo-check')throw Error()},source:(req:any)=>trustedSource(req,true)};
const api=createApp({config:readConfig({}),admin:{verify:async token=>{if(token!=='trusted-admin')throw Error();return {uid:'owner',admin:true}},active:async()=>true},mount:api=>mountSubmissions(api,db,guard,()=>now)});
const body={kind:'dedication',songText:'Synthetic private song',message:'PRIVATE_MESSAGE_MARKER',contactEmail:'private@example.test',permissionToUse:false};
const send=(key:string,payload=body)=>request(api).post('/api/v1/submissions').set('X-Firebase-AppCheck','demo-check').set('Idempotency-Key',key).send(payload);
afterAll(async()=>{await deleteApp(app);for(const candidate of getApps())if(candidate.name==='demo-radiobalu')await deleteApp(candidate)});
it('requires verification, saves once, detects changed retries and enforces source limits',async()=>{
 await request(api).post('/api/v1/submissions').send(body).expect(403);
 await request(api).post('/api/v1/submissions').set('X-Firebase-AppCheck','demo-check').set('Idempotency-Key','oversized-payload-key').send({...body,message:'x'.repeat(20000)}).expect(413);
 const first=await send('first-idempotency-key').expect(201),id=first.body.data.id;
 expect((await send('first-idempotency-key').expect(201)).body.data.id).toBe(id);
 await send('first-idempotency-key',{...body,songText:'Changed'}).expect(409);
 for(let i=0;i<4;i++)await send('additional-key-number-'+i).expect(201);
 const limited=await send('limited-key-number-six').expect(429);expect(Number(limited.headers['retry-after'])).toBeGreaterThan(0);
 await request(api).get('/api/v1/submissions/'+id).expect(404);
 await request(api).get('/api/v1/admin/submissions/'+id).expect(401);
 const audit=JSON.stringify((await db.collection('requestKeys').get()).docs.map(doc=>doc.data()));expect(audit).not.toContain('PRIVATE_MESSAGE_MARKER');expect(audit).not.toContain('private@example.test');
});
it('denies at expiry before deletion, preserves early closure on reopen and recovers cleanup failure',async()=>{
 const rows=await db.collection('submissions').get(),id=rows.docs[0]!.id;
 const moderate=(status:string,revision:number)=>request(api).post('/api/v1/admin/submissions/'+id+'/moderate').auth('trusted-admin',{type:'bearer'}).set('X-Firebase-AppCheck','demo-check').send({status,expectedRevision:revision});
 await moderate('reviewed',1).expect(200);await moderate('selected',2).expect(200);
 now=start+10*DAY;await moderate('closed',3).expect(200);now=start+11*DAY;const reopened=await moderate('reviewed',4).expect(200);expect(Date.parse(reopened.body.data.expiresAt)).toBe(start+100*DAY);
 now=start+100*DAY;await request(api).get('/api/v1/admin/submissions/'+id).auth('trusted-admin',{type:'bearer'}).expect(404);await moderate('closed',5).expect(404);
 expect((await db.doc('submissions/'+id).get()).exists).toBe(true);
 expect((await request(api).get('/api/v1/admin/submissions').auth('trusted-admin',{type:'bearer'})).body.data.some((value:any)=>value.id===id)).toBe(false);
 await expect(cleanSubmissions(db,()=>now,async()=>{throw Error('synthetic deletion failure')})).rejects.toThrow('synthetic deletion failure');expect((await db.doc('retentionHealth/submissions').get()).data()?.['lastErrorCode']).toBe('CLEANUP_FAILED');
 expect((await cleanSubmissions(db,()=>now)).acquired).toBe(true);expect((await db.doc('submissions/'+id).get()).exists).toBe(false);await cleanSubmissions(db,()=>now);
 const remaining=rows.docs.find(doc=>doc.id!==id)!;now=start+170*DAY;
 const later=(status:string,revision:number)=>request(api).post('/api/v1/admin/submissions/'+remaining.id+'/moderate').auth('trusted-admin',{type:'bearer'}).set('X-Firebase-AppCheck','demo-check').send({status,expectedRevision:revision});
 await later('reviewed',1).expect(200);await later('selected',2).expect(200);const closed=await later('closed',3).expect(200);expect(Date.parse(closed.body.data.expiresAt)).toBe(start+180*DAY);
 now=start+171*DAY;expect(Date.parse((await later('reviewed',4).expect(200)).body.data.expiresAt)).toBe(start+180*DAY);
 now=start+180*DAY;await cleanSubmissions(db,()=>now);expect((await db.collection('submissions').get()).empty).toBe(true);
});
it('enforces the global circuit breaker across separate source buckets',async()=>{
 const distinct={...guard,key:Buffer.alloc(32,12)};for(let i=0;i<100;i++)await acceptSubmission(db,distinct,body,'global-test-idempotency-'+i,'network-'+i,()=>now);
 await expect(acceptSubmission(db,distinct,body,'global-test-idempotency-101','another-network',()=>now)).rejects.toMatchObject({status:429});
});

it('connects the actual demo runtime and real emulator identity to a durable private receipt',async()=>{
 const {createRuntime}=await import('../../apps/backend/src/runtime');const runtime=createRuntime();
 const created=await request(runtime.app).post('/api/v1/submissions').set('X-Firebase-AppCheck','local-demo-appcheck').set('Idempotency-Key','actual-runtime-test-key').send(body).expect(201);
 const response=await fetch('http://'+process.env.FIREBASE_AUTH_EMULATOR_HOST+'/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'admin@example.test',password:'RadioBalu-test-only1!',returnSecureToken:true})});
 const token=(await response.json() as {idToken:string}).idToken;expect(token).toBeTruthy();
 const detail=await request(runtime.app).get('/api/v1/admin/submissions/'+created.body.data.id).auth(token,{type:'bearer'}).expect(200);expect(detail.body.data.songText).toBe(body.songText);expect(detail.headers['cache-control']).toBe('no-store');
});

it('records a missed physical deadline even when a later sweep removes the backlog',async()=>{
 const overdue=db.doc('submissions/overdue-fixture');await overdue.set({...body,status:'received',createdAt:Timestamp.fromMillis(now-181*DAY),maxExpiresAt:Timestamp.fromMillis(now-25*3600000),expiresAt:Timestamp.fromMillis(now-25*3600000),updatedAt:Timestamp.fromMillis(now-181*DAY),revision:1});
 await cleanSubmissions(db,()=>now);expect((await overdue.get()).exists).toBe(false);expect((await db.doc('retentionHealth/submissions').get()).data()?.['lastBreachAt'].toMillis()).toBe(now);
});
