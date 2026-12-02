import type {PlaybackAdapter,AudioEvent} from './playback-adapter.js';
export class WebAdapter implements PlaybackAdapter{
 readonly volumeSupported:boolean;private handlers=new Set<(event:AudioEvent)=>void>();private removers:(()=>void)[]=[];
 constructor(private audio:HTMLAudioElement){this.volumeSupported=!/iPad|iPhone|iPod/.test(globalThis.navigator?.userAgent||'');audio.preload='none';
 for(const event of ['playing','pause','waiting','error','ended'] as AudioEvent[]){const fn=()=>{for(const handler of this.handlers)handler(event)};audio.addEventListener(event,fn);this.removers.push(()=>audio.removeEventListener(event,fn))}}
 listen(fn:(event:AudioEvent)=>void){this.handlers.add(fn);return()=>this.handlers.delete(fn)}
 load(url:string){this.audio.src=url}
 play(){return this.audio.play()}
 pause(){this.audio.pause()}
 stop(){this.audio.pause();this.audio.load()}
 setVolume(value:number){if(this.volumeSupported)this.audio.volume=value}
 dispose(){this.stop();this.audio.removeAttribute('src');this.audio.load();this.removers.forEach(fn=>fn());this.handlers.clear()}
}

