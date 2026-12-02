import {SeoService} from '../content/seo.service';
import {inject,RESPONSE_INIT} from '@angular/core';import {HttpClient,HttpErrorResponse} from '@angular/common/http';import type {ResolveFn} from '@angular/router';import {firstValueFrom,timeout} from 'rxjs';import {API_BASE} from '../../api-base';import type {PublicAirplay} from '../history/history.resolver';
export interface TrackResult{status:number;data:PublicAirplay|null}
export const trackResolver:ResolveFn<TrackResult>=async route=>{
 const http=inject(HttpClient),api=inject(API_BASE),response=inject(RESPONSE_INIT,{optional:true}),seo=inject(SeoService),path='/tracks/'+encodeURIComponent(route.paramMap.get('reference')||'');
 try{const result=await firstValueFrom(http.get<{data:PublicAirplay}>(api+'/tracks/'+encodeURIComponent(route.paramMap.get('reference')||'')).pipe(timeout(10000)));seo.set(result.data.rawTitle,'Previously played on Radio Balu. Join the live stream for more music.',path);return {status:200,data:result.data}}
 catch(error){const status=error instanceof HttpErrorResponse&&[404,410].includes(error.status)?error.status:503;if(response)response.status=status;seo.set(status===410?'Expired airplay':status===404?'Airplay not found':'Airplay unavailable','Listen live to Radio Balu.',path,status);return {status,data:null}}
};
