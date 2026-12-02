import {inject,RESPONSE_INIT} from '@angular/core';
import {HttpClient,HttpParams,HttpErrorResponse} from '@angular/common/http';
import type {ResolveFn} from '@angular/router';
import {firstValueFrom,timeout} from 'rxjs';
import {SeoService} from '../content/seo.service';
import {API_BASE} from '../../api-base';
import type {Airplay} from '../../../../../../libs/contracts/src/airplay';
export type PublicAirplay=Pick<Airplay,'id'|'stationId'|'playedAt'|'rawTitle'|'artist'|'title'|'kind'|'artwork'|'shareReference'>;
export interface HistoryResult{data:PublicAirplay[];page:{hasMore:boolean;nextCursor:string|null};error?:string}
export const historyResolver:ResolveFn<HistoryResult>=async route=>{
 const http=inject(HttpClient),api=inject(API_BASE),response=inject(RESPONSE_INIT,{optional:true}),seo=inject(SeoService);seo.set('Recently played','Find songs and artists recently played on Radio Balu.','/recently-played');
 let params=new HttpParams();for(const key of ['from','to','q','limit','cursor']){const value=route.queryParamMap.get(key);if(value!==null)params=params.set(key,value)}
 try{return await firstValueFrom(http.get<HistoryResult>(api+'/history',{params}).pipe(timeout(10000)))}
 catch(error){const invalid=error instanceof HttpErrorResponse&&error.status===400;if(response)response.status=invalid?400:503;return {data:[],page:{hasMore:false,nextCursor:null},error:invalid?'Check your search: use up to five words of 3–32 characters and a date range of up to 90 days. A search continuation may have expired.':'Recently played is temporarily unavailable. You can still listen live.'}}
};
