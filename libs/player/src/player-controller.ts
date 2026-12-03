import {BehaviorSubject} from 'rxjs';import type {PlaybackAdapter,PlaybackState,AudioEvent} from './playback-adapter.js';
export class PlayerController{
 readonly state$=new BehaviorSubject<PlaybackState>('idle');intent=false;source='';private generation=0;private reported=false;private retry:ReturnType<typeof setTimeout>|undefined;private off:()=>void;
 constructor(private adapter:PlaybackAdapter,private report:(type:string)=>void=()=>{}){this.off=adapter.listen(event=>this.handle(event));}
 get volumeSupported(){return this.adapter.volumeSupported}
 private emit(type:string){try{this.report(type)}catch{/* Optional telemetry never controls playback. */}}
 private clearRetry(){if(this.retry)clearTimeout(this.retry);this.retry=undefined}
 private handle(event:AudioEvent){
 if(!this.intent){if(event==='playing')this.adapter.pause();return}
 if(event==='playing'){this.clearRetry();this.state$.next('playing');if(!this.reported){this.reported=true;this.emit('playback_start')}}
 else if(event==='waiting')this.state$.next('buffering');
 else if(event==='pause'){this.intent=false;this.generation++;this.clearRetry();this.state$.next('paused')}
 else{this.state$.next('error');this.emit('playback_failure');this.scheduleRetry()}
 }
 private scheduleRetry(){this.clearRetry();this.retry=setTimeout(()=>{if(this.intent)void this.attempt()},5000)}
 private async attempt(){const generation=this.generation;this.state$.next('loading');try{await this.adapter.play();if(generation!==this.generation&&!this.intent)this.adapter.pause()}catch(error){if(generation===this.generation&&this.intent){this.clearRetry();const recoverable=error instanceof Error&&['NotSupportedError','NetworkError'].includes(error.name);if(!recoverable)this.intent=false;this.state$.next('error');this.emit('playback_failure');if(recoverable)this.scheduleRetry()}}}
 async play(){this.clearRetry();this.intent=true;this.reported=false;this.generation++;await this.attempt()}
 pause(){this.intent=false;this.generation++;this.clearRetry();this.adapter.pause();this.state$.next('paused')}
 stop(){this.intent=false;this.generation++;this.clearRetry();this.adapter.stop();this.state$.next('idle')}
 setSource(url:string){if(url===this.source)return;this.generation++;this.source=url;this.adapter.load(url);if(this.intent)void this.attempt()}
 setVolume(value:number){this.adapter.setVolume(Math.max(0,Math.min(1,value)))}
 networkChanged(online:boolean){if(!this.intent)return;this.clearRetry();if(online)void this.attempt();else this.state$.next('offline')}
 dispose(){this.stop();this.off();this.adapter.dispose();this.state$.complete()}
}

