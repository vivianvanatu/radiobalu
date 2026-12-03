import {mountAdminContent} from './api/admin-content.js';
import {mountMedia} from './api/media.js';
import {mediaBlobs} from './content/blobs.js';
import {type SubmissionGuard} from './security/submission-guard.js';
import {refreshSchedules} from './content/refresh.js';
import {mountSubmissions} from './api/submissions.js';
import {trustedSource} from './security/submission-guard.js';
import {cleanSubmissions} from './retention/submissions.js';
import {context} from './context.js';
import {createApp} from './api/index.js';
import {liveProvider,fetchProviderWindow} from './api/live.js';
import {mountContent} from './api/content.js';
import {editorialRepository} from './content/repository.js';
import {mountStation} from './api/station.js';
import {mountHistory} from './api/history.js';
import {mountTracks} from './api/track.js';
import {archiveKeys} from './security/keys.js';
import {archiveRepository} from './ingestion/repository.js';
import {ingestHistory} from './ingestion/history.js';
import {cleanAirplays} from './retention/airplays.js';
export function createRuntime(){
 const ctx=context(),keys=archiveKeys(ctx.config),archive=archiveRepository(ctx.db),live=liveProvider();
 const guard:SubmissionGuard={key:keys.submissionKey,verify:async token=>{if(ctx.config.local){if(token!=='local-demo-appcheck')throw Error('Invalid local token');return}if(token==='local-demo-appcheck')throw Error('Invalid token');const verified=await ctx.appCheck.verifyToken(token);const allowed=(process.env['APP_CHECK_ALLOWED_APP_IDS']||(ctx.config.mode==='production'?'1:565036617862:web:acd4dbd968adf2785c0107':'')).split(',');if(!allowed.includes(verified.appId))throw Error('Invalid app')},source:req=>trustedSource(req,ctx.config.local,process.env['SUBMISSION_SOURCE_VERIFIED']==='true'?Number(process.env['SUBMISSION_TRUSTED_HOPS']):0)};
 const app=createApp({config:ctx.config,admin:ctx.admin,mount:app=>{
 mountSubmissions(app,ctx.db,guard);mountAdminContent(app,ctx.db,guard);mountMedia(app,ctx.db,mediaBlobs(ctx.storage),guard);
 mountStation(app);mountContent(app,editorialRepository(ctx.db),keys.editorialCursors);mountHistory(app,archive,keys.cursors);mountTracks(app,keys.signer,id=>archive.get(id));
 app.get('/api/v1/live',(_req,res,next)=>{live.get().then(data=>res.json({data})).catch(next)});
 }});
 return {app,refreshSchedules:()=>refreshSchedules(ctx.db),ingest:()=>ingestHistory({db:ctx.db,read:()=>fetchProviderWindow(),signer:keys.signer}),cleanSubmissions:()=>cleanSubmissions(ctx.db),cleanAirplays:()=>cleanAirplays(ctx.db)};
}
