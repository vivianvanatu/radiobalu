import {Component,inject} from '@angular/core';
import {PlayerService} from '../player.service';
@Component({selector:'balu-privacy-preferences',standalone:true,template:`
<details class="privacy-preferences"><summary>Privacy preferences</summary><p>Optional measurement helps us understand visits and listening on this device. Radio playback works with either choice. Remote analytics is currently disabled.</p><label><input type="checkbox" [checked]="player.consent()" (change)="change($event)"> Allow optional listening measurement on this device</label><p>You can withdraw consent here at any time. This removes the measurement identifier from this device.</p></details>`})
export class PrivacyPreferencesComponent{readonly player=inject(PlayerService);change(event:Event){this.player.setConsent((event.target as HTMLInputElement).checked)}}
