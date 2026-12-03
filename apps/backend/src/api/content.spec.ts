import {describe,it,expect} from 'vitest';import request from 'supertest';import {createApp} from './index';import {mountContent} from './content';import {readConfig} from '../config';import {ListCursors} from '../security/list-cursor';import type {EditorialRepository} from '../content/repository';
const show={slug:'fixture-show',title:'Synthetic show',summary:'Fixture only',blocks:[{type:'paragraph',text:'Approved public body'}],presenterIds:[],status:'published',revision:1,updatedBy:'private-admin'};
function setup(){
 let published=true;
 const repository:EditorialRepository={get:async(type)=>type==='shows'?{...show,status:published?'published':'draft'}:null,detail:async()=>({id:'one',value:{...show,status:published?'published':'draft'},sort:'fixture-show'}),list:async()=>[{id:'one',value:show,sort:'fixture-show'}],media:async()=>null,occurrences:async()=>[{id:'event',value:{showId:'one',startsAt:'2026-12-02T12:00:00.000Z',endsAt:'2026-12-02T13:00:00.000Z',sourceZone:'Europe/Bucharest',localDate:'2026-12-02',status:'published',revision:1}}]};
 const app=createApp({config:readConfig({}),admin:{verify:async()=>{throw Error()},active:async()=>false},mount:app=>mountContent(app,repository,new ListCursors(Buffer.alloc(32,1)))});
 return {app,unpublish:()=>{published=false}};
}
describe('published content API boundaries',()=>{
 it('excludes private fields and immediately denies unpublished detail',async()=>{const {app,unpublish}=setup();const detail=await request(app).get('/api/v1/shows/fixture-show').expect(200);expect(JSON.stringify(detail.body)).not.toContain('private-admin');const list=await request(app).get('/api/v1/shows').expect(200);expect(list.body.data[0].blocks).toBeUndefined();unpublish();await request(app).get('/api/v1/shows/fixture-show').expect(404)});
 it('omits occurrences whose referenced show is no longer published',async()=>{const {app,unpublish}=setup();expect((await request(app).get('/api/v1/schedule')).body.data).toHaveLength(1);unpublish();expect((await request(app).get('/api/v1/schedule')).body.data).toEqual([])});
});
