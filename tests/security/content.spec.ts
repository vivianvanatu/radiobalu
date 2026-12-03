import {it,expect,afterAll} from 'vitest';import request from 'supertest';import {initializeApp,deleteApp} from 'firebase-admin/app';import {getFirestore,Timestamp} from 'firebase-admin/firestore';import {createApp} from '../../apps/backend/src/api/index';import {mountContent} from '../../apps/backend/src/api/content';import {editorialRepository} from '../../apps/backend/src/content/repository';import {readConfig} from '../../apps/backend/src/config';import {ListCursors} from '../../apps/backend/src/security/list-cursor';
const app=initializeApp({projectId:'demo-radiobalu'},'content-tests'),db=getFirestore(app);
afterAll(()=>deleteApp(app));
it('reads published indexed content and denies unpublished references using Admin SDK queries',async()=>{
 const api=createApp({config:readConfig({}),admin:{verify:async()=>{throw Error()},active:async()=>false},mount:api=>mountContent(api,editorialRepository(db),new ListCursors(Buffer.alloc(32,9)))});
 const articles=await request(api).get('/api/v1/articles').expect(200);expect(articles.body.data.some((value:any)=>value.slug==='fixture-story')).toBe(true);expect(JSON.stringify(articles.body)).not.toContain('emulator-seed');
 const starts=Date.now()+60000;await db.doc('scheduleOccurrences/content-fixture').set({showId:'fixture-show',startsAt:Timestamp.fromMillis(starts),endsAt:Timestamp.fromMillis(starts+3600000),sourceZone:'Europe/Bucharest',localDate:new Date(starts).toISOString().slice(0,10),status:'published',revision:1});
 expect((await request(api).get('/api/v1/schedule')).body.data).toHaveLength(1);
 await db.doc('shows/fixture-show').update({status:'draft'});
 try{await request(api).get('/api/v1/shows/fixture-show').expect(404);expect((await request(api).get('/api/v1/schedule')).body.data).toEqual([])}finally{await db.doc('shows/fixture-show').update({status:'published'})}
});
