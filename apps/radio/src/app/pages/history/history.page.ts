import {Component,inject} from '@angular/core';import {DatePipe} from '@angular/common';import {FormsModule} from '@angular/forms';import {ActivatedRoute,Router,RouterLink} from '@angular/router';import {toSignal} from '@angular/core/rxjs-interop';import {map} from 'rxjs';import {Title} from '@angular/platform-browser';import type {HistoryResult} from './history.resolver';
@Component({standalone:true,imports:[DatePipe,FormsModule,RouterLink],template:`
<section class="page-heading"><p class="eyebrow">HEARD SOMETHING YOU LOVE?</p><h1>Recently played</h1><p>Find a song, artist or station jingle. This is a record of past airplay.</p></section>
<section class="page-content"><form class="history-search" (ngSubmit)="search()"><label>Song or artist<input name="q" [(ngModel)]="q" maxlength="80" placeholder="For example: Blackberry Smoke"></label><label>From (UTC)<input type="date" name="from" [(ngModel)]="from"></label><label>Through (UTC)<input type="date" name="through" [(ngModel)]="through"></label><button class="text-link" type="submit">Find songs</button></form>
<p class="search-help">Search whole words or their beginnings, using at least three characters per word. Dates and airplay times are shown in UTC. History is kept for 90 days and may have gaps during provider interruptions.</p>
@if(result().error){<p role="alert" class="empty-state">{{result().error}}</p>}@else{
<ul class="airplay-list">@for(item of result().data;track item.id){<li><img [src]="item.artwork.url" alt="Radio Balu station artwork" width="56" height="56"><div><a [routerLink]="['/tracks',item.shareReference]"><strong>{{item.title||item.rawTitle}}</strong></a>@if(item.artist){<span>{{item.artist}}</span>}<time [attr.datetime]="item.playedAt">{{item.playedAt|date:'dd MMM yyyy, HH:mm:ss':'UTC'}} UTC</time></div><span class="airplay-kind">{{item.kind==='jingle'?'Station jingle':'Past airplay'}}</span></li>}</ul>
@if(!result().data.length){<p class="empty-state">{{result().page.hasMore?'No matches in this part of the archive. Continue searching to check the next part.':'No matching airplays in this date range. Try different words or dates.'}}</p>}
@if(result().page.hasMore){<button class="text-link" type="button" (click)="more()">Continue searching</button>}}
</section>`})
export class HistoryPage{
 private route=inject(ActivatedRoute);private router=inject(Router);
 readonly result=toSignal(this.route.data.pipe(map(data=>data['history'] as HistoryResult)),{initialValue:this.route.snapshot.data['history'] as HistoryResult});
 q=this.route.snapshot.queryParamMap.get('q')||'';from=this.datePart(this.route.snapshot.queryParamMap.get('from'));through=this.datePart(this.route.snapshot.queryParamMap.get('to'),true);
 constructor(){inject(Title).setTitle('Recently played | Radio Balu')}
 private datePart(value:string|null,end=false){if(!value)return '';const time=Date.parse(value);return Number.isFinite(time)?new Date(time-(end?86400000:0)).toISOString().slice(0,10):''}
 search(){const from=this.from?this.from+'T00:00:00.000Z':null,to=this.through?new Date(Date.parse(this.through+'T00:00:00.000Z')+86400000).toISOString():null;void this.router.navigate(['/recently-played'],{queryParams:{q:this.q||null,from,to}})}
 more(){void this.router.navigate([],{relativeTo:this.route,queryParams:{cursor:this.result().page.nextCursor},queryParamsHandling:'merge'})}
}
