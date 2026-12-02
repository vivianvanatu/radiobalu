import {z} from 'zod';
import {measurementEvent} from '../../contracts/src/measurement.js';
const attribution=z.object({source:z.enum(['direct','search','social','email','partner','other','unknown']),campaignId:z.string().max(64).nullable(),entryRoute:z.string().max(64)}).strict();
const storedIdentity=z.object({installationId:z.string().min(1).max(128),createdAt:z.number().finite(),expiresAt:z.number().finite(),sessionId:z.string().max(128),sessionLastActivityAt:z.number().finite(),attribution}).strict().refine(value=>value.expiresAt-value.createdAt===90*86400000);
export type EventType='visit_session_start'|'playback_start'|'playback_failure'|'listening_interval';
export interface Options{enabled:boolean;storage:{getItem(k:string):string|null;setItem(k:string,v:string):void;removeItem(k:string):void};now:()=>number;monotonic?:()=>number;random:()=>string;send:(event:Record<string,unknown>)=>void;source:{source:string;campaignId:string|null;entryRoute:string};platform?:'web'|'android'|'ios'}
interface Identity{installationId:string;createdAt:number;expiresAt:number;sessionId:string;sessionLastActivityAt:number;attribution:Options['source']}
export class Measurement{
 private allowed=false;private identity:Identity|null=null;private activeAt:number|null=null;private playing=false;
 constructor(private options:Options){this.allowed=options.storage.getItem('balu.consent')==='yes'}
 consent(enabled:boolean){this.allowed=enabled;this.options.storage.setItem('balu.consent',enabled?'yes':'no');this.activeAt=enabled&&this.playing?(this.options.monotonic?.()??this.options.now()):null;if(!enabled){this.identity=null;this.options.storage.removeItem('balu.measurement')}}
 private send(type:EventType,extra:Record<string,unknown>={}){if(!this.identity)return;try{this.options.send(measurementEvent.parse({type,eventAt:new Date(this.options.now()).toISOString(),installationId:this.identity.installationId,sessionId:this.identity.sessionId,platform:this.options.platform||'web',...this.identity.attribution,...extra}))}catch{}}
 private session(){if(!this.options.enabled||!this.allowed)return false;const now=this.options.now();if(!this.identity){try{this.identity=storedIdentity.parse(JSON.parse(this.options.storage.getItem('balu.measurement')||'null'))}catch{this.identity=null}}
 if(!this.identity||typeof this.identity.expiresAt!=='number'||now>=this.identity.expiresAt)this.identity={installationId:this.options.random(),createdAt:now,expiresAt:now+90*86400000,sessionId:'',sessionLastActivityAt:now,attribution:this.options.source};
 const returning=!!this.identity.sessionId;if(!this.identity.sessionId||now-this.identity.sessionLastActivityAt>=30*60000){this.identity.sessionId=this.options.random();this.identity.attribution=this.options.source;this.send('visit_session_start',{returningDevice:returning})}this.identity.sessionLastActivityAt=now;this.options.storage.setItem('balu.measurement',JSON.stringify(this.identity));return true}
 event(type:Exclude<EventType,'visit_session_start'>,extra:Record<string,unknown>={}){if(!this.session())return;const safe:Record<string,unknown>={};if(type==='listening_interval'&&typeof extra['activeMs']==='number')safe['activeMs']=Math.max(0,extra['activeMs']);if(type==='playback_failure')safe['errorCode']='PLAY_FAILED';this.send(type,safe)}
 state(value:string){if(this.activeAt!==null){const duration=(this.options.monotonic?.()??this.options.now())-this.activeAt;this.activeAt=null;if(duration>0)this.event('listening_interval',{activeMs:duration})}this.playing=value==='playing';if(this.playing&&this.allowed&&this.options.enabled)this.activeAt=this.options.monotonic?.()??this.options.now()}
 heartbeat(){if(this.playing)this.state('playing')}
}
export function acquisition(location:string,referrer:string,registry:Record<string,{source:string}>={},platform='web'):Options['source']{
 const url=new URL(location,'https://radiobalu.com'),campaign=url.searchParams.get('utm_campaign');const known=campaign&&Object.hasOwn(registry,campaign)?campaign:null;let host='';try{host=new URL(referrer).hostname}catch{}
 const hosts:Record<string,string>={'google.com':'search','www.google.com':'search','www.bing.com':'search','facebook.com':'social','www.facebook.com':'social','www.youtube.com':'social','www.instagram.com':'social'};
 const route=url.pathname.replace(/^\/tracks\/[^/]+$/,'/tracks/:reference').replace(/^\/(shows|discover)\/[^/]+$/,'/$1/:slug'),allowed=['/','/recently-played','/shows','/shows/:slug','/discover','/discover/:slug','/requests','/about','/contact','/listen','/privacy','/tracks/:reference'];
 return {source:known?registry[known]!.source:host?(hosts[host]||'other'):platform==='web'?'direct':'unknown',campaignId:known,entryRoute:allowed.includes(route)?route:'/unknown'};
}

