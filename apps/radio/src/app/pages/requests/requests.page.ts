import {Component,inject,signal} from '@angular/core';import {FormsModule} from '@angular/forms';import {RouterLink} from '@angular/router';import {HttpClient,HttpErrorResponse} from '@angular/common/http';import {firstValueFrom,timeout} from 'rxjs';import {submissionInput} from '../../../../../../libs/contracts/src/submission';import {AppCheckService,AppCheckUnavailableError} from '../../app-check.service';import {API_BASE} from '../../api-base';import {SeoService} from '../content/seo.service';
@Component({standalone:true,imports:[FormsModule,RouterLink],template:`
<section class="page-heading"><p class="eyebrow">MAKE IT PERSONAL</p><h1>Requests & dedications</h1><p>Tell us what you would love to hear, or send a dedication to someone special.</p></section>
<section class="page-content request-layout"><div><p>Every message is reviewed by the station. Sending a request does not guarantee airtime or add it automatically to the broadcast.</p>
@if(receipt()){<div class="empty-state" role="status"><h2>Thank you—we received it.</h2><p>Your reference: {{receipt()}}</p><p>The station will review your request. Keep listening!</p><button class="text-link" (click)="another()">Send another request</button></div>}@else{
<form class="request-form" (ngSubmit)="submit()"><fieldset [disabled]="busy()"><legend class="sr-only">Your request or dedication</legend>
<label>What would you like to send?<select name="kind" [(ngModel)]="kind"><option value="request">Song request</option><option value="dedication">Dedication</option></select></label>
<label>Song and artist <span>(required)</span><input name="songText" [(ngModel)]="songText" required maxlength="200" autocomplete="off"></label>
<label>Your message <span>(optional)</span><textarea name="message" [(ngModel)]="message" maxlength="1000" rows="5"></textarea></label>
<label>Your name <span>(optional)</span><input name="displayName" [(ngModel)]="displayName" maxlength="80" autocomplete="name"></label>
<label>Email <span>(optional, for the station to reply)</span><input name="contactEmail" [(ngModel)]="contactEmail" type="email" maxlength="254" autocomplete="email"></label>
<label class="permission-choice"><input type="checkbox" name="permissionToUse" [(ngModel)]="permissionToUse"> I give Radio Balu permission to read my name and message on air.</label>
<p class="search-help">Your request is private to the station. It is removed no later than 180 days after submission, or 90 days after closure if earlier. Permission is optional.</p>
@if(error()){<p role="alert" class="form-error">{{error()}}</p>}
<button type="submit" class="text-link" [disabled]="busy()">{{busy()?'Sending…':'Send request'}}</button></fieldset></form>}
</div><aside class="empty-state"><h2>Keep the music going</h2><p>Explore songs you heard while you wait.</p><a routerLink="/recently-played">Browse recently played</a><p><a routerLink="/privacy">Privacy information</a></p></aside></section>`})
export class RequestsPage{
 private http=inject(HttpClient);private api=inject(API_BASE);private appCheck=inject(AppCheckService);
 kind:'request'|'dedication'='request';songText='';message='';displayName='';contactEmail='';permissionToUse=false;
 readonly busy=signal(false);readonly error=signal('');readonly receipt=signal('');private retryKey='';private retryPayload='';
 constructor(){inject(SeoService).set('Requests & dedications','Send a private song request or dedication to Radio Balu.','/requests')}
 async submit(){
 if(this.busy())return;this.error.set('');
 const checked=submissionInput.safeParse({kind:this.kind,songText:this.songText,message:this.message.trim()||undefined,displayName:this.displayName.trim()||undefined,contactEmail:this.contactEmail.trim()||undefined,permissionToUse:this.permissionToUse});
 if(!checked.success){this.error.set('Please check your song, message and email. Song names may use up to 200 characters and messages up to 1,000.');return}
 const payload=JSON.stringify(checked.data);if(payload!==this.retryPayload){this.retryPayload=payload;this.retryKey=crypto.randomUUID()}
 this.busy.set(true);
 try{const token=await this.appCheck.token(),result=await firstValueFrom(this.http.post<{data:{id:string;status:string}}>(this.api+'/submissions',checked.data,{headers:{'Idempotency-Key':this.retryKey,'X-Firebase-AppCheck':token}}).pipe(timeout(15000)));if(!result.data?.id)throw Error('Missing receipt');this.receipt.set(result.data.id);this.songText=this.message=this.displayName=this.contactEmail='';this.permissionToUse=false;this.retryPayload=this.retryKey=''}
 catch(error){this.error.set(error instanceof AppCheckUnavailableError?'Requests are temporarily unavailable. Please try again later.':error instanceof HttpErrorResponse&&error.status===429?'Too many requests from this connection. Please wait before trying again.':error instanceof HttpErrorResponse&&error.status===403?'The verification failed. Refresh this page and try again.':'We could not confirm your request. Please try again; an unchanged retry will not create a duplicate.')}
 finally{this.busy.set(false)}
 }
 another(){this.receipt.set('');this.error.set('')}
}
