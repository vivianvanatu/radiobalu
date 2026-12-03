import {describe,it,expect} from 'vitest';
import request from 'supertest';
import {createApp} from './index';
import {readConfig} from '../config';
const make=(identity={uid:'owner',admin:true},active=true,revoked=false)=>createApp({config:readConfig({}),admin:{verify:async()=>{if(revoked)throw Error('revoked SECRET');return identity},active:async()=>active}});
describe('server authorization boundary',()=>{
 it('requires a bearer token even if client says admin',async()=>{const r=await request(make()).get('/api/v1/admin/identity').set('X-Role','admin');expect(r.status).toBe(401)});
 it('denies signed-in non-admin and inactive admin',async()=>{expect((await request(make({uid:'user',admin:false})).get('/api/v1/admin/identity').auth('token',{type:'bearer'})).status).toBe(403);expect((await request(make(undefined,false)).get('/api/v1/admin/identity').auth('token',{type:'bearer'})).status).toBe(403)});
 it('denies revoked tokens without leaking verifier details',async()=>{const r=await request(make(undefined,true,true)).get('/api/v1/admin/identity').auth('token',{type:'bearer'});expect(r.status).toBe(401);expect(r.text).not.toContain('SECRET')});
 it('allows active admin and forbids caching private data',async()=>{const r=await request(make()).get('/api/v1/admin/identity').auth('token',{type:'bearer'});expect(r.status).toBe(200);expect(r.body.data.role).toBe('admin');expect(r.headers['cache-control']).toBe('no-store')});
 it('rejects unknown origins and invalid JSON',async()=>{expect((await request(make()).get('/api/v1/health').set('Origin','https://evil.example')).status).toBe(403);expect((await request(make()).post('/api/v1/anything').set('Content-Type','application/json').send('{')).status).toBe(400)});
});

