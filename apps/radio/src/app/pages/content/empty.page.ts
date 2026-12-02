import {Component,inject} from '@angular/core';
import {ActivatedRoute,RouterLink} from '@angular/router';
@Component({standalone:true,imports:[RouterLink],template:`<section class="page-heading"><p class="eyebrow">RADIO BALU</p><h1>{{title}}</h1><p>This section has no published content yet.</p><a class="text-link" routerLink="/">Listen live</a></section>`})
export class EmptyPage{title=inject(ActivatedRoute).snapshot.data['title']||'Radio Balu';}

