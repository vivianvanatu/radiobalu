import {Component,Input,type Signal} from '@angular/core';import {IonSpinner} from '@ionic/angular/ion-spinner';import {type LiveSnapshot} from '../../../contracts/src/station';import {LOGO_URL} from '../../../contracts/src/station';
interface PlayerView{metadata:Signal<LiveSnapshot|null>;state:Signal<string|undefined>;volume:Signal<number>;controller:{intent:boolean;volumeSupported:boolean};toggle():void;setVolume(value:number):void}
@Component({selector:'balu-player',standalone:true,imports:[IonSpinner],template:`
<div class="player-bar"><img [src]="player.metadata()?.artwork?.url||logo" (error)="fallback($event)" alt="Radio Balu station artwork" width="56" height="56"><div class="track-info"><span class="player-label">{{player.state()==='playing'?'NOW PLAYING':'RADIO BALU'}}</span><strong>{{player.metadata()?.title||'Your kind of music'}}</strong><span>{{player.metadata()?.artist||'Country · Southern rock · Classic rock'}} @if(player.metadata()?.stale){ · Details may be outdated}</span></div>
<button type="button" id="radio-play" class="listen-button" (click)="player.toggle()" [attr.aria-label]="player.controller.intent?'Pause live radio':'Play live radio'">@if(player.state()==='loading'||player.state()==='buffering'){<ion-spinner name="dots" aria-hidden="true" />}@else{<span aria-hidden="true">{{player.controller.intent?'Ⅱ':'▶'}}</span>}</button>
<div class="player-status"><span aria-live="polite">{{status()}}</span>@if(player.metadata()?.listeners!==null&&player.metadata()?.listeners!==undefined){<small>{{player.metadata()?.listeners}} station listeners</small>}@else{<small>Audience unavailable</small>}</div>
@if(player.controller.volumeSupported){<label class="volume">Volume<input type="range" min="0" max="1" step="0.01" [value]="player.volume()" (input)="volume($event)" aria-label="Playback volume"></label>}
</div>`})

export class PlayerComponent{@Input({required:true}) player!:PlayerView;readonly logo=LOGO_URL;
 fallback(event:Event){const image=event.target as HTMLImageElement;if(!image.src.endsWith(this.logo))image.src=this.logo}
 volume(event:Event){this.player.setVolume(Number((event.target as HTMLInputElement).value))}
 status(){return ({idle:'Ready to listen',loading:'Connecting…',playing:'Playing live',buffering:'Buffering…',paused:'Paused',offline:'Offline — waiting for connection',unavailable:'Stream unavailable',error:'Unable to play — try again'} as Record<string,string>)[this.player.state()||'idle']}
}

