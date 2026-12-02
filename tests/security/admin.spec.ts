import {beforeAll,afterAll,it,expect} from 'vitest';
import {DateTime} from 'luxon';import {refreshSchedules} from '../../apps/backend/src/content/refresh';
import request from 'supertest';import sharp from 'sharp';import {getApps,deleteApp} from 'firebase-admin/app';import {Timestamp} from 'firebase-admin/firestore';
import {context} from '../../apps/backend/src/context';import {createRuntime} from '../../apps/backend/src/runtime';
let ctx:ReturnType<typeof context>,api:ReturnType<typeof createRuntime>['app'],owner:string,trusted:string,outsider:string;
async function token(email:string){const response=await fetch('http://'+process.env.FIREBASE_AUTH_EMULATOR_HOST+'/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:'RadioBalu-test-only1!',returnSecureToken:true})});const value=await response.json() as {idToken:string};if(!value.idToken)throw Error('Missing fixture token');return value.idToken}
beforeAll(async()=>{ctx=context();api=createRuntime().app;for(const [uid,email,admin] of [['trusted-admin','trusted@example.test',true],['outsider','outsider@example.test',false]] as const){await ctx.auth.createUser({uid,email,password:'RadioBalu-test-only1!'});if(admin){await ctx.auth.setCustomUserClaims(uid,{admin:true});await ctx.db.doc('administrators/'+uid).set({active:true,role:'admin',updatedAt:Timestamp.now(),updatedBy:'test-operator'})}}owner=await token('admin@example.test');trusted=await token('trusted@example.test');outsider=await token('outsider@example.test')});
afterAll(async()=>{for(const app of getApps())if(app.name==='demo-radiobalu')await deleteApp(app)});
const draft={slug:'admin-test-show',title:'Synthetic admin show',summary:'Test summary',blocks:[{type:'paragraph',text:'Approved test show body.'}],presenterIds:[] as string[]};
function post(path:string,body:unknown,token=owner,revision?:number){const req=request(api).post('/api/v1/admin/'+path).auth(token,{type:'bearer'}).set('X-Firebase-AppCheck','local-demo-appcheck');if(revision!==undefined)req.set('If-Match',String(revision));return req.send(body)}
it('rejects forged/non-admin/inactive identities and requires write verification',async()=>{
 await request(api).get('/api/v1/admin/shows').expect(401);await request(api).get('/api/v1/admin/shows').auth('forged',{type:'bearer'}).expect(401);await post('shows',draft,outsider).expect(403);
 await request(api).post('/api/v1/admin/shows').auth(owner,{type:'bearer'}).send(draft).expect(403);
 await ctx.db.doc('administrators/fixture-admin').update({active:false});try{await request(api).get('/api/v1/admin/shows').auth(owner,{type:'bearer'}).expect(403)}finally{await ctx.db.doc('administrators/fixture-admin').update({active:true})}
});
it('protects revisions/slugs and gives both administrators full publishing access',async()=>{
 const person=(await post('presenters',{slug:'admin-test-person',displayName:'Synthetic presenter',biography:'Fixture biography.'}).expect(201)).body.data;
 const body={...draft,presenterIds:[person.id]},show=(await post('shows',body).expect(201)).body.data;
 await post('shows/'+show.id+'/publish',{},owner,1).expect(409);
 await post('presenters/'+person.id+'/publish',{},trusted,1).expect(200);
 await post('shows/'+show.id+'/publish',{},trusted,1).expect(200);
 await request(api).patch('/api/v1/admin/shows/'+show.id).auth(owner,{type:'bearer'}).set('X-Firebase-AppCheck','local-demo-appcheck').set('If-Match','1').send(body).expect(409);
 const changed={...body,slug:'admin-test-renamed'};
 await request(api).patch('/api/v1/admin/shows/'+show.id).auth(owner,{type:'bearer'}).set('X-Firebase-AppCheck','local-demo-appcheck').set('If-Match','2').send(changed).expect(200);
 await post('shows',body,trusted).expect(409);
 const simultaneous=await Promise.all([post('shows',{...draft,slug:'admin-concurrent'},owner),post('shows',{...draft,slug:'admin-concurrent'},trusted)]);expect(simultaneous.map(value=>value.status).sort()).toEqual([201,409]);
 await request(api).get('/api/v1/shows/admin-test-renamed').expect(200);
 const series={showId:show.id,weekdays:[1,2,3,4,5,6,7],localStart:'12:00',durationMinutes:60,zone:'Europe/Bucharest',exceptions:[]};
 const scheduled=(await post('schedule-series',series,trusted).expect(201)).body.data;expect(scheduled.revision).toBe(1);
 const occurrences=await ctx.db.collection('scheduleOccurrences').where('seriesId','==',scheduled.id).get();expect(occurrences.size).toBeGreaterThan(80);expect(occurrences.docs[0]!.get('startsAt')).toBeInstanceOf(Timestamp);
 await ctx.db.doc('scheduleOccurrences/admin-past-fixture').set({seriesId:scheduled.id,showId:show.id,startsAt:Timestamp.fromMillis(Date.now()-86400000),endsAt:Timestamp.fromMillis(Date.now()-82800000),sourceZone:'Europe/Bucharest',localDate:'2026-12-01',status:'published',revision:1});
 expect((await refreshSchedules(ctx.db)).blocked).toEqual([]);await refreshSchedules(ctx.db);expect((await ctx.db.doc('scheduleSeries/'+scheduled.id).get()).get('revision')).toBe(1);
 const tomorrow=DateTime.now().setZone('Europe/Bucharest').plus({days:1}).toISODate();
 await request(api).patch('/api/v1/admin/schedule-series/'+scheduled.id).auth(trusted,{type:'bearer'}).set('X-Firebase-AppCheck','local-demo-appcheck').set('If-Match','1').send({...series,exceptions:[{localDate:tomorrow,cancelled:true}]}).expect(200);
 const edited=await ctx.db.collection('scheduleOccurrences').where('seriesId','==',scheduled.id).get();expect(edited.docs.some(doc=>doc.get('localDate')===tomorrow)).toBe(false);expect((await ctx.db.doc('scheduleOccurrences/admin-past-fixture').get()).exists).toBe(true);
 await post('shows/'+show.id+'/unpublish',{},trusted,3).expect(200);
 await request(api).get('/api/v1/shows/admin-test-renamed').expect(404);await request(api).get('/api/v1/shows/admin-test-show').expect(404);
});
it('uploads canonical private bytes and immediately denies public access after revocation',async()=>{
 const bytes=await sharp({create:{width:3,height:2,channels:3,background:'#d91d27'}}).png().toBuffer();
 const upload=(await post('media/uploads',{contentType:'image/png',size:bytes.length,source:'Synthetic credit',permissionReference:'Synthetic permission'}).expect(201)).body.data;
 await request(api).put(upload.uploadPath).auth(trusted,{type:'bearer'}).set('X-Firebase-AppCheck','local-demo-appcheck').set('X-Upload-Token',upload.uploadToken).set('Content-Type','image/png').send(bytes).expect(409);
 const finished=(await request(api).put(upload.uploadPath).auth(owner,{type:'bearer'}).set('X-Firebase-AppCheck','local-demo-appcheck').set('X-Upload-Token',upload.uploadToken).set('Content-Type','image/png').send(bytes).expect(200)).body.data;
 await request(api).get('/api/v1/admin/media/'+upload.id+'/content').expect(401);const preview=await request(api).get('/api/v1/admin/media/'+upload.id+'/content').auth(trusted,{type:'bearer'}).expect(200);expect(preview.headers['cache-control']).toBe('no-store');
 const path='/api/v1/media/'+upload.id+'/'+finished.checksum;await request(api).get(path).expect(404);
 await post('media/'+upload.id+'/approve',{},trusted,finished.revision).expect(200);
 const image=await request(api).get(path).expect(200);expect(image.headers['cache-control']).toBe('no-store');expect(image.headers['content-type']).toContain('image/png');expect(image.headers['location']).toBeUndefined();await request(api).head(path).expect(200);
 await request(api).get('/api/v1/media/'+upload.id+'/'+'0'.repeat(64)).expect(404);
 await post('media/'+upload.id+'/revoke',{},owner,finished.revision).expect(409);
 await post('media/'+upload.id+'/revoke',{},owner,finished.revision+1).expect(200);
 await request(api).get(path).expect(404);await request(api).head(path).expect(404);
});
