export type PlaybackState='idle'|'loading'|'playing'|'buffering'|'paused'|'offline'|'unavailable'|'error';
export type AudioEvent='playing'|'pause'|'waiting'|'error'|'ended';
export interface PlaybackAdapter{volumeSupported:boolean;listen(listener:(event:AudioEvent)=>void):()=>void;load(url:string):void;play():Promise<void>;pause():void;stop():void;setVolume(volume:number):void;dispose():void}

