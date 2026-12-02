import {inject,RESPONSE_INIT} from '@angular/core';import {HttpClient,HttpErrorResponse,HttpParams} from '@angular/common/http';import type {ResolveFn} from '@angular/router';import {firstValueFrom,timeout} from 'rxjs';import {API_BASE} from '../../api-base';import {SeoService} from './seo.service';import type {ContentBlock} from '../../../../../../libs/contracts/src/content';
export interface PublicEditorial{id:string;slug?:string;key?:string;title:string;summary?:string;excerpt?:string;blocks?:ContentBlock[];featured?:boolean;artistName?:string|null;image?:{url:string;source:string}|null;approvedMedia?:{url:string;source:string}[];presenters?:{slug:string;displayName:string;biography?:string}[]}
export interface PublicOccurrence{id:string;startsAt:string;endsAt:string;sourceZone:string;localDate:string;show:{slug:string;title:string}}
export interface EditorialResult{status:number;item:PublicEditorial|null;items:PublicEditorial[];page:{hasMore:boolean;nextCursor:string|null};schedule:PublicOccurrence[];scheduleUnavailable?:boolean}
export const contentResolver:ResolveFn<EditorialResult>=async route=>{
 const http=inject(HttpClient),api=inject(API_BASE),response=inject(RESPONSE_INIT,{optional:true}),seo=inject(SeoService);
 const collection=route.data['collection'] as string,key=route.data['pageKey'] as string|undefined,slug=route.paramMap.get('slug'),detail=!!key||!!slug;
 const path=collection==='pages'?'/'+(key==='listening-help'?'listen':key):'/'+(collection==='articles'?'discover':collection)+(slug?'/'+encodeURIComponent(slug):'');
 const empty={item:null,items:[],page:{hasMore:false,nextCursor:null},schedule:[]};
 const title=route.data['title'] as string||'Radio Balu';
 try{
 let params=new HttpParams();for(const name of ['cursor','limit']){const value=route.queryParamMap.get(name);if(value)params=params.set(name,value)}
 const url=api+'/'+collection+(key||slug?'/'+encodeURIComponent(key||slug!):'');
 if(detail){const result=await firstValueFrom(http.get<{data:PublicEditorial}>(url).pipe(timeout(10000)));seo.set(result.data.title,result.data.excerpt||result.data.summary||'From Radio Balu.',path);return {...empty,status:200,item:result.data}}
 const [result,schedule]=await Promise.all([firstValueFrom(http.get<{data:PublicEditorial[];page:EditorialResult['page']}>(url,{params}).pipe(timeout(10000))),collection==='shows'?firstValueFrom(http.get<{data:PublicOccurrence[]}>(api+'/schedule').pipe(timeout(10000))).catch(()=>null):Promise.resolve({data:[]})]);
 seo.set(title,collection==='shows'?'Explore published shows and upcoming programming on Radio Balu.':'Music picks and stories from Radio Balu.',path);
 return {...empty,status:200,items:result.data,page:result.page,schedule:schedule?.data||[],scheduleUnavailable:schedule===null};
 }catch(error){const status=error instanceof HttpErrorResponse&&[400,404].includes(error.status)?error.status:503;if(response)response.status=status;seo.set(status===404?'Page not found':'Page unavailable','Listen live to Radio Balu.',path,status);return {...empty,status}}
};
