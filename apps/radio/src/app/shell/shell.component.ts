import {PrivacyPreferencesComponent} from './privacy-preferences.component';
import {PlayerService} from '../player.service';
import {Component,inject} from '@angular/core';
import {RouterLink,RouterLinkActive,RouterOutlet} from '@angular/router';
import {IonButton} from '@ionic/angular/ion-button';
import {PlayerComponent} from '../../../../../libs/ui/src/player/player.component';
@Component({selector:'app-shell',standalone:true,imports:[RouterLink,RouterLinkActive,RouterOutlet,IonButton,PlayerComponent,PrivacyPreferencesComponent],templateUrl:'./shell.component.html'})

export class ShellComponent{readonly player=inject(PlayerService)}

