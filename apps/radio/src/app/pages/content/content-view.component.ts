import {Component,inject} from '@angular/core';import {DatePipe} from '@angular/common';import {ActivatedRoute,Router,RouterLink} from '@angular/router';import {toSignal} from '@angular/core/rxjs-interop';import {map} from 'rxjs';import type {EditorialResult} from './content.resolver';
@Component({selector:'balu-content-view',standalone:true,imports:[DatePipe,RouterLink],template:`
@if(result().status!==200){<section class="page-heading"><h1>{{result().status===404?'Page not found':'This page is temporarily unavailable'}}</h1><p>{{result().status===404?'This page may not have been published yet.':'Please try again later.'}}</p><a class="text-link" routerLink="/">Listen live</a></section>}@else{
@if(result().item;as item){<article class="editorial-page"><p class="eyebrow">{{collection==='articles'?'DISCOVER RADIO BALU':collection==='shows'?'ON THE STATION':'RADIO BALU'}}</p><h1>{{item.title}}</h1>@if(item.summary||item.excerpt){<p class="editorial-intro">{{item.summary||item.excerpt}}</p>}
@if(item.image;as image){<figure><img [src]="image.url" (error)="hideImage($event)" alt=""><figcaption>{{image.source}}</figcaption></figure>}
@for(block of item.blocks||[];track $index){@switch(block.type){@case('paragraph'){<p>{{block.text}}</p>}@case('heading'){<h2>{{block.text}}</h2>}@case('list'){<ul>@for(line of block.items;track $index){<li>{{line}}</li>}</ul>}@case('link'){<p><a [href]="block.href" target="_blank" rel="noopener noreferrer">{{block.text}} <span class="sr-only">(opens in a new tab)</span></a></p>}}}
@for(image of item.approvedMedia||[];track image.url){<figure><img [src]="image.url" (error)="hideImage($event)" alt=""><figcaption>{{image.source}}</figcaption></figure>}
@for(person of item.presenters||[];track person.slug){<section class="presenter"><h2>{{person.displayName}}</h2>@if(person.biography){<p>{{person.biography}}</p>}</section>}
</article>}@else{
<section class="page-heading"><p class="eyebrow">{{collection==='shows'?'MAKE TIME FOR YOUR MUSIC':'TAKE A CLOSER LISTEN'}}</p><h1>{{title}}</h1><p>{{collection==='shows'?'Explore the station’s published shows and upcoming schedule.':'Music picks and stories from Radio Balu.'}}</p></section>
<section class="page-content"><div class="editorial-grid">@for(item of result().items;track item.id){<a class="feature-card" [routerLink]="[collection==='articles'?'/discover':'/shows',item.slug]"><h2>{{item.title}}</h2><p>{{item.summary||item.excerpt}}</p></a>}</div>
@if(!result().items.length){<p class="empty-state">{{result().page.hasMore?'No published items in this part of the list. Continue to check the next part.':'Nothing has been published here yet. Keep listening and check back soon.'}}</p>}
@if(result().page.hasMore){<button class="text-link" (click)="more()">More {{collection==='articles'?'discoveries':'shows'}}</button>}
@if(collection==='shows'){<section id="schedule" class="schedule"><h2>Coming up</h2><p>Times below are shown in UTC, alongside each show’s source time zone.</p>@if(result().scheduleUnavailable){<p role="status">The schedule is temporarily unavailable.</p>}@else if(!result().schedule.length){<p>No upcoming programming has been published for the next seven days.</p>}@else{<ul class="schedule-list">@for(event of result().schedule;track event.id){<li><time [attr.datetime]="event.startsAt">{{event.startsAt|date:'EEE dd MMM, HH:mm':'UTC'}} UTC</time><a [routerLink]="['/shows',event.show.slug]">{{event.show.title}}</a><small>Source zone: {{event.sourceZone}}</small></li>}</ul>}</section>}
</section>}
}`})
export class ContentViewComponent{
 private route=inject(ActivatedRoute);private router=inject(Router);
 readonly collection=this.route.snapshot.data['collection'] as string;readonly title=this.route.snapshot.data['title'] as string;
 readonly result=toSignal(this.route.data.pipe(map(data=>data['editorial'] as EditorialResult)),{initialValue:this.route.snapshot.data['editorial'] as EditorialResult});
 hideImage(event:Event){const figure=(event.target as HTMLImageElement).closest('figure');if(figure)figure.hidden=true}
 more(){void this.router.navigate([],{relativeTo:this.route,queryParams:{cursor:this.result().page.nextCursor},queryParamsHandling:'merge'})}
}
