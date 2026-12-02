import {describe,it,expect} from 'vitest';
import request from 'supertest';
import {createApp} from './index';
import {readConfig} from '../config';
import {mountStation} from './station';
import {stationConfigSchema,stationConfig} from '../../../../libs/contracts/src/station-config';
describe('station public projection',()=>{
 it('exposes approved station identity without upstream or server configuration',async()=>{
 const app=createApp({config:readConfig({}),admin:{verify:async()=>{throw Error('unused')},active:async()=>false},mount:mountStation});
 const response=await request(app).get('/api/v1/station').expect(200);
 expect(response.body.data.name).toBe('Radio Balu');
 expect(response.body.data.timeZone).toBe('Europe/Bucharest');
 expect(response.body.data.metadataUrl).toBeUndefined();
 expect(response.body.data.allowedStreamUrls).toBeUndefined();
 expect(response.headers['cache-control']).toBe('no-store');
 });
 it('rejects arbitrary upstream and playback URLs',()=>{
 expect(()=>stationConfigSchema.parse({...stationConfig,metadataUrl:'https://example.test/'})).toThrow();
 expect(()=>stationConfigSchema.parse({...stationConfig,allowedStreamUrls:['http://example.test/']})).toThrow();
 });
});