import {Injectable} from '@angular/core';import {environment} from '../environments/environment';
export class AppCheckUnavailableError extends Error{}
@Injectable({providedIn:'root'})
export class AppCheckService{
 private check:Promise<{instance:import('firebase/app-check').AppCheck;getToken:typeof import('firebase/app-check').getToken}>|undefined;
 async token():Promise<string>{
 if(!environment.production&&environment.firebase.projectId==='demo-radiobalu')return 'local-demo-appcheck';
 if(!environment.appCheckSiteKey)throw new AppCheckUnavailableError('Requests are not configured yet');
 this.check||=Promise.all([import('firebase/app'),import('firebase/app-check')]).then(([firebase,check])=>{
 const app=firebase.getApps().find(value=>value.name==='radiobalu-web')||firebase.initializeApp(environment.firebase,'radiobalu-web');
 const instance=check.initializeAppCheck(app,{provider:new check.ReCaptchaEnterpriseProvider(environment.appCheckSiteKey),isTokenAutoRefreshEnabled:true});
 return {instance,getToken:check.getToken};
 });
 const client=await this.check;return (await client.getToken(client.instance)).token;
 }
}
