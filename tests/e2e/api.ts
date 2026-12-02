// Isolated synthetic API for browser/SSR acceptance. Never imported by production.
import {localInstant} from '../../apps/backend/src/content/schedule';
import {mountContent} from '../../apps/backend/src/api/content';
import type {EditorialRepository} from '../../apps/backend/src/content/repository';
import {ListCursors} from '../../apps/backend/src/security/list-cursor';
import {generateKeyPairSync} from 'node:crypto';
import {createApp} from '../../apps/backend/src/api/index';
import {readConfig} from '../../apps/backend/src/config';
import {mountHistory,type HistoryReader} from '../../apps/backend/src/api/history';
import {mountTracks} from '../../apps/backend/src/api/track';
import {makeAirplay} from '../../apps/backend/src/ingestion/airplay';
import {ShareReferences} from '../../apps/backend/src/security/share-reference';
import {HistoryCursors} from '../../apps/backend/src/security/history-cursor';
if(process.env['GCLOUD_PROJECT']&&process.env['GCLOUD_PROJECT']!=='demo-radiobalu')throw Error('E2E fixtures require demo-radiobalu');
const now=Date.now(),pair=generateKeyPairSync('ed25519'),signer=new ShareReferences('e2e',pair.privateKey,{e2e:pair.publicKey});
const records=Array.from({length:201},(_,i)=>makeAirplay({at:Math.floor(now/1000)-i-1,title:i===200?'Fixture Artist - Fixture Rock':'Fixture Artist - Fixture Smoke'},now,payload=>signer.create(payload))).sort((a,b)=>b.playedAt.localeCompare(a.playedAt)||b.id.localeCompare(a.id));
const expired=signer.create({stationId:'balu',eventHash:'c'.repeat(64),playedAt:Math.floor(now/1000)-90*86400});
const reader:HistoryReader={scan:async(filter,after,cutoff,take)=>records.filter(value=>Date.parse(value.playedAt)>cutoff&&value.playedAt>=filter.from&&value.playedAt<filter.to&&(!filter.words.length||value.wordPrefixes.includes(filter.words[0]!))&&(!after||value.playedAt<after.playedAt||value.playedAt===after.playedAt&&value.id<after.id)).slice(0,take)};
let showPublished=true,scheduleTime=now,occurrenceStart=now+600000;
const show={slug:'fixture-show',title:'Synthetic test show',summary:'Emulator fixture, not real station programming.',blocks:[{type:'paragraph',text:'Approved synthetic show body.'}],presenterIds:['fixture-person','private-person'],status:'published',revision:1,updatedBy:'E2E_PRIVATE_ADMIN'};
const article={slug:'fixture-story',title:'Synthetic discovery fixture',excerpt:'Emulator-only editorial content.',blocks:[{type:'paragraph',text:'Synthetic music story body.'}],featured:true,approvedMedia:[],status:'published',revision:1};
const editorial:EditorialRepository={
 get:async(type,id)=>type==='shows'&&id==='fixture-show'?{...show,status:showPublished?'published':'draft'}:type==='presenters'?(id==='fixture-person'?{slug:'fixture-person',displayName:'Synthetic presenter',biography:'Fixture biography.',status:'published'}:{status:'draft',displayName:'E2E_PRIVATE_PRESENTER'}):type==='pages'&&['about','contact','privacy','listening-help'].includes(id)?{key:id,title:id==='about'?'About fixture station':'Synthetic '+id,blocks:[{type:'paragraph',text:'Synthetic information page, for isolated tests only.'}],status:'published',revision:1}:null,
 detail:async(type,slug)=>type==='shows'&&slug==='fixture-show'&&showPublished?{id:'fixture-show',value:show,sort:slug}:type==='articles'&&slug==='fixture-story'?{id:'fixture-story',value:article,sort:new Date(now).toISOString()}:null,
 list:async(type,after)=>after?[]:type==='shows'?(showPublished?[{id:'fixture-show',value:show,sort:'fixture-show'}]:[]):[{id:'fixture-story',value:article,sort:new Date(now).toISOString()}],
 media:async()=>null,
 occurrences:async()=>[{id:'fixture-occurrence',value:{showId:'fixture-show',startsAt:new Date(occurrenceStart).toISOString(),endsAt:new Date(occurrenceStart+3600000).toISOString(),sourceZone:'Europe/Bucharest',localDate:new Date(occurrenceStart).toISOString().slice(0,10),status:'published',revision:1}}]
};
const app=createApp({config:readConfig({}),admin:{verify:async()=>{throw Error('fixture auth disabled')},active:async()=>false},mount:app=>{
 mountContent(app,editorial,new ListCursors(Buffer.alloc(32,8)),()=>scheduleTime);
 app.post('/api/v1/test-schedule-mode',(req,res)=>{scheduleTime=req.body.dst?Date.parse('2026-10-24T00:00:00.000Z'):now;occurrenceStart=req.body.dst?Date.parse(localInstant('2026-10-25','03:30','Europe/Bucharest',120)):now+600000;res.json({synthetic:true})});
 app.post('/api/v1/test-publication',(req,res)=>{showPublished=req.body.published===true;res.json({synthetic:true})});
 mountHistory(app,reader,new HistoryCursors(Buffer.alloc(32,7)));
 mountTracks(app,signer,async id=>records.find(value=>value.id===id)||null);
 app.get('/api/v1/test-fixtures',(_req,res)=>res.json({expired,valid:records[0]!.shareReference}));
 app.get('/e2e-ready',(_req,res)=>res.json({fixture:'synthetic'}));
}});
app.listen(8787,'127.0.0.1');
