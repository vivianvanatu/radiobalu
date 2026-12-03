import {environment} from '../../../environments/environment';
import {Injectable,inject,REQUEST,DOCUMENT} from '@angular/core';import {Meta,Title} from '@angular/platform-browser';
@Injectable({providedIn:'root'})
export class SeoService{
 private document=inject(DOCUMENT);private request=inject(REQUEST,{optional:true});private title=inject(Title);private meta=inject(Meta);
 set(title:string,description:string,path:string,status=200){
 const full=title+' | Radio Balu',canonical=environment.publicOrigin+path;
 this.title.setTitle(full);this.meta.updateTag({name:'description',content:description});this.meta.updateTag({property:'og:title',content:full});this.meta.updateTag({property:'og:description',content:description});this.meta.updateTag({property:'og:url',content:canonical});this.meta.updateTag({property:'og:type',content:'website'});this.meta.updateTag({property:'og:image',content:environment.publicOrigin+'/assets/images/Radio-Balu-Logo.png'});this.meta.updateTag({name:'twitter:card',content:'summary'});
 let publicHost=false;try{publicHost=['radiobalu.com','www.radiobalu.com'].includes(new URL(this.request?.url||this.document.location.href).hostname)}catch{}
 this.meta.updateTag({name:'robots',content:publicHost&&status===200?'index,follow':'noindex,nofollow'});
 let link=this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');if(!link){link=this.document.createElement('link');link.rel='canonical';this.document.head.appendChild(link)}link.href=canonical;
 }
}
