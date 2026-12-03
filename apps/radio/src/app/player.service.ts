import {Injectable,inject,PLATFORM_ID,NgZone,DestroyRef,afterNextRender,signal} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';import {HttpClient} from '@angular/common/http';import {firstValueFrom,timeout} from 'rxjs';import {toSignal} from '@angular/core/rxjs-interop';
import {PlayerController} from '../../../../libs/player/src/player-controller';import {WebAdapter} from '../../../../libs/player/src/web-adapter';import {ServerAdapter} from '../../../../libs/player/src/server-adapter';import {Measurement,acquisition} from '../../../../libs/player/src/measurement';
import {type LiveSnapshot,STREAM_URL} from '../../../../libs/contracts/src/station';import {environment} from '../environments/environment';import {API_BASE} from './api-base';
@Injectable({providedIn:'root'})
export class PlayerService{
 private browser=isPlatformBrowser(inject(PLATFORM_ID));private http=inject(HttpClient);private api=inject(API_BASE);private zone=inject(NgZone);private destroy=inject(DestroyRef);
 readonly metadata=signal<LiveSnapshot|null>(null);readonly metadataError=signal(false);readonly consent=signal(false);readonly volume=signal(1);
 private timer:ReturnType<typeof setTimeout>|undefined;private dead=false;private failures=0;private polling=false;
 private storage={getItem:(key:string)=>{try{return this.browser?localStorage.getItem(key):null}catch{return null}},setItem:(key:string,value:string)=>{try{if(this.browser)localStorage.setItem(key,value)}catch{}},removeItem:(key:string)=>{try{if(this.browser)localStorage.removeItem(key)}catch{}}};
 private measurement=new Measurement({enabled:environment.analyticsEnabled,storage:this.storage,now:()=>Date.now(),monotonic:()=>performance.now(),random:()=>globalThis.crypto.randomUUID(),send:()=>{},source:this.browser?acquisition(location.href,document.referrer):{source:'unknown',campaignId:null,entryRoute:'/'}});
 readonly controller=new PlayerController(this.browser?new WebAdapter(new Audio()):new ServerAdapter(),type=>this.measurement.event(type as 'playback_start'|'playback_failure'));
 readonly state=toSignal(this.controller.state$,{initialValue:'idle'});
 constructor(){this.controller.setSource(STREAM_URL);this.consent.set(this.storage.getItem('balu.consent')==='yes');const sub=this.controller.state$.subscribe(state=>this.measurement.state(this.browser&&document.hidden?'paused':state));
 afterNextRender(()=>this.zone.runOutsideAngular(()=>{void this.poll();window.addEventListener('online',this.online);window.addEventListener('offline',this.offline);document.addEventListener('visibilitychange',this.visibility)}));
 this.destroy.onDestroy(()=>{this.dead=true;if(this.timer)clearTimeout(this.timer);sub.unsubscribe();this.controller.dispose();if(this.browser){window.removeEventListener('online',this.online);window.removeEventListener('offline',this.offline);document.removeEventListener('visibilitychange',this.visibility)}});
 }
 private online=()=>{this.controller.networkChanged(true);if(this.timer)clearTimeout(this.timer);void this.poll()};private offline=()=>this.controller.networkChanged(false);
 private visibility=()=>{if(document.hidden){if(this.timer)clearTimeout(this.timer);this.measurement.state('paused')}else{this.measurement.state(this.state());void this.poll()}};
 private async poll(){if(this.dead||this.polling||document.hidden)return;if(this.timer)clearTimeout(this.timer);this.polling=true;try{const result=await firstValueFrom(this.http.get<{data:LiveSnapshot}>(this.api+'/live').pipe(timeout(8500)));if(this.dead)return;this.metadata.set(result.data);this.controller.setSource(result.data.streamUrl);this.metadataError.set(false);this.failures=0}catch{this.metadataError.set(true);this.failures++;this.metadata.update(value=>value?{...value,stale:Date.now()-Date.parse(value.fetchedAt)>=30000}:null)}finally{this.polling=false;if(!document.hidden)this.measurement.heartbeat();if(!this.dead&&!document.hidden)this.timer=setTimeout(()=>void this.poll(),Math.min(30000,5000*2**Math.min(3,this.failures)))}}
 toggle(){if(this.controller.intent&&this.state()!=='error')this.controller.pause();else void this.controller.play()}
 setConsent(value:boolean){this.consent.set(value);this.measurement.consent(value)}
 setVolume(value:number){this.volume.set(value);this.controller.setVolume(value)}
}

