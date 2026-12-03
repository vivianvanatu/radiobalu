import {Component,inject,afterNextRender,signal,DestroyRef} from '@angular/core';
import {RouterLink} from '@angular/router';
import {HttpClient} from '@angular/common/http';
import {DatePipe} from '@angular/common';
import {timeout} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {API_BASE} from '../../api-base';
import {SeoService} from '../content/seo.service';
import type {PublicOccurrence,PublicEditorial} from '../content/content.resolver';
import {PlayerService} from '../../player.service';
@Component({standalone:true,imports:[RouterLink,DatePipe],template:`
<section class="hero"><div class="hero-copy"><p class="eyebrow">YOUR SOUNDTRACK, WHEREVER YOU ARE</p><h1>Good music.<br><em>Great company.</em></h1><p class="hero-description">Country roots, southern soul and classic rock. Make yourself at home with Radio Balu.</p><button class="text-link" (click)="player.toggle()">{{player.state()==='playing'||player.state()==='loading'||player.state()==='buffering'?'Pause live radio':'Listen live'}}</button><a class="secondary-link" routerLink="/recently-played">Find a song you heard</a></div><div class="hero-photo" role="img" aria-label="Country landscape and cowboy family"><span>COUNTRY · SOUTHERN ROCK · CLASSIC ROCK</span></div></section>
<section class="welcome-grid"><div><p class="eyebrow">ALWAYS A GOOD TIME TO TUNE IN</p><h2>A place for your kind of music.</h2><p>Keep listening as you explore. Find a recently played song, discover what is coming up, or send us a request.</p></div><a class="feature-card" [routerLink]="upcoming()?['/shows',upcoming()!.show.slug]:['/shows']"><span>ON THE STATION</span><h3>{{upcoming()?.show?.title||'Find your next listening moment'}}</h3><p>@if(upcoming();as event){Coming up {{event.startsAt|date:'EEE dd MMM, HH:mm':'UTC'}} UTC}@else{Explore published shows and the station schedule.}</p></a><a class="feature-card dark" [routerLink]="discovery()?['/discover',discovery()!.slug]:['/discover']"><span>TAKE A CLOSER LISTEN</span><h3>{{discovery()?.title||'There is more to discover'}}</h3><p>{{discovery()?.excerpt||'Music picks and stories from Radio Balu.'}}</p></a></section>
`})
export class HomePage{
 readonly player=inject(PlayerService);readonly upcoming=signal<PublicOccurrence|null>(null);readonly discovery=signal<PublicEditorial|null>(null);
 constructor(){const http=inject(HttpClient),api=inject(API_BASE),destroy=inject(DestroyRef);inject(SeoService).set('Live country & rock radio','Country roots, southern soul and classic rock. Listen live to Radio Balu.','/');
 afterNextRender(()=>{
 http.get<{data:PublicOccurrence[]}>(api+'/schedule').pipe(timeout(2500),takeUntilDestroyed(destroy)).subscribe({next:result=>this.upcoming.set(result.data[0]||null),error:()=>{}});
 http.get<{data:PublicEditorial[]}>(api+'/articles').pipe(timeout(2500),takeUntilDestroyed(destroy)).subscribe({next:result=>this.discovery.set(result.data.find(value=>value.featured)||result.data[0]||null),error:()=>{}});
 });
 }
}

