import type {PlaybackAdapter,AudioEvent} from './playback-adapter.js';
export class WebAdapter implements PlaybackAdapter{
 readonly volumeSupported:boolean;private resetPause=false;private handlers=new Set<(event:AudioEvent)=>void>();private removers:(()=>void)[]=[];
 constructor(private audio:HTMLAudioElement){this.volumeSupported=!/iPad|iPhone|iPod/.test(globalThis.navigator?.userAgent||'');audio.preload='none';
 for(const event of ['playing','pause','waiting','error','ended'] as AudioEvent[]){const fn=()=>{if(event==='pause'&&this.resetPause){this.resetPause=false;return;}for(const handler of this.handlers)handler(event)};audio.addEventListener(event,fn);this.removers.push(()=>audio.removeEventListener(event,fn))}}
 listen(fn:(event:AudioEvent)=>void){this.handlers.add(fn);return()=>this.handlers.delete(fn)}
 load(url:string){this.audio.src=url}
 async play(){
 if(!this.audio.error)return this.audio.play();
 // A failed media element keeps its error until resource selection is reset.
 // load() may emit pause; that reset must not erase the controller's play intent.
 this.resetPause=!this.audio.paused;try{this.audio.load();await this.audio.play()}finally{this.resetPause=false}
 }
 pause(){this.audio.pause()}
 stop(){this.audio.pause();this.audio.load()}
 setVolume(value:number){if(this.volumeSupported)this.audio.volume=value}
 dispose(){this.stop();this.audio.removeAttribute('src');this.audio.load();this.removers.forEach(fn=>fn());this.handlers.clear()}
}

