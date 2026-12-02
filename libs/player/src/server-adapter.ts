import type {PlaybackAdapter,AudioEvent} from './playback-adapter.js';
export class ServerAdapter implements PlaybackAdapter{volumeSupported=false;listen(_fn:(event:AudioEvent)=>void){return()=>{}}load(_url:string){}play(){return Promise.reject(Error('Playback is browser-only'))}pause(){}stop(){}setVolume(_value:number){}dispose(){}}

