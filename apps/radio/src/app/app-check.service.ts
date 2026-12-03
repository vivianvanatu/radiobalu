import {Injectable} from '@angular/core';import {environment} from '../environments/environment';
export class AppCheckUnavailableError extends Error{}
@Injectable({providedIn:'root'})
export class AppCheckService{
 private check:Promise<import('firebase/app-check').AppCheck>|undefined;
 async token():Promise<string>{
 if(!environment.production&&environment.firebase.projectId==='demo-radiobalu')return 'local-demo-appcheck';
 if(!environment.appCheckSiteKey)throw new AppCheckUnavailableError('Requests are not configured yet');
 this.check||=Promise.all([import('firebase/app'),import('firebase/app-check')]).then(([firebase,check])=>{
 const app=firebase.getApps().find(value=>value.name==='radiobalu-web')||firebase.initializeApp(environment.firebase,'radiobalu-web');
 return check.initializeAppCheck(app,{provider:new check.ReCaptchaV3Provider(environment.appCheckSiteKey),isTokenAutoRefreshEnabled:true});
 });
 const {getToken}=await import('firebase/app-check');return (await getToken(await this.check)).token;
 }
}
