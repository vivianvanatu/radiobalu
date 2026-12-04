import {setGlobalOptions} from 'firebase-functions/v2';
import {onRequest} from 'firebase-functions/v2/https';
import {onSchedule} from 'firebase-functions/v2/scheduler';
import {defineSecret,defineString} from 'firebase-functions/params';
import {randomUUID} from 'node:crypto';
import {context} from './context.js';
import {cleanSubmissions} from './retention/submissions.js';
import {cleanAirplays} from './retention/airplays.js';
import {refreshSchedules} from './content/refresh.js';
import {createRuntime} from './runtime.js';
const shareKey=defineSecret('RADIO_SHARE_PRIVATE_KEY'),cursorKey=defineSecret('RADIO_CURSOR_KEY');
const submissionKey=defineSecret('RADIO_SUBMISSION_HMAC_KEY');
const region=process.env['RADIO_REGION']||'europe-west1';
// Keep the runtime identity in the discovery manifest before the CLI loads dotenv.
const runtimeAccount=defineString('RADIO_RUNTIME_SERVICE_ACCOUNT');
setGlobalOptions({serviceAccount:runtimeAccount});
let runtime:ReturnType<typeof createRuntime>|undefined;
function getRuntime(){return runtime||=createRuntime()}
// Definitions only: importing this module does not initialize remote SDKs or start jobs.
export const api=onRequest({region,maxInstances:5,timeoutSeconds:30,secrets:[shareKey,cursorKey,submissionKey]},(req,res)=>{
 try{getRuntime().app(req,res)}catch{
 console.error('API configuration unavailable');
 res.set('Cache-Control','no-store').set('X-Robots-Tag','noindex,nofollow').status(503).json({error:{code:'SERVICE_UNAVAILABLE',message:'Service temporarily unavailable'},requestId:randomUUID()});
 }
});
export const ingestAirplays=onSchedule({schedule:'every 1 minutes',timeZone:'UTC',region,maxInstances:1,timeoutSeconds:60,retryCount:3,secrets:[shareKey,cursorKey]},async()=>{await getRuntime().ingest()});
export const removeExpiredAirplays=onSchedule({schedule:'every 60 minutes',timeZone:'UTC',region,maxInstances:1,timeoutSeconds:60,retryCount:3},async()=>{await cleanAirplays(context().db)});
export const removeExpiredSubmissions=onSchedule({schedule:'every 60 minutes',timeZone:'UTC',region,maxInstances:1,timeoutSeconds:60,retryCount:3},async()=>{await cleanSubmissions(context().db)});
export const refreshProgramming=onSchedule({schedule:'every 60 minutes',timeZone:'UTC',region,maxInstances:1,timeoutSeconds:60,retryCount:3},async()=>{await refreshSchedules(context().db)});
