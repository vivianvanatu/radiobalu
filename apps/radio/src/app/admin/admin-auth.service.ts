import {Injectable,inject,signal} from '@angular/core';
import {HttpClient,HttpErrorResponse} from '@angular/common/http';
import {Router,type CanActivateFn} from '@angular/router';
import {firstValueFrom,timeout} from 'rxjs';
import {environment} from '../../environments/environment';
import {API_BASE} from '../api-base';
import {AppCheckService} from '../app-check.service';
type Firebase= {auth:import('firebase/auth').Auth;sdk:typeof import('firebase/auth')};
@Injectable({providedIn:'root'})
export class AdminAuthService{
 private http=inject(HttpClient);private api=inject(API_BASE);private router=inject(Router);private check=inject(AppCheckService);private firebase:Promise<Firebase>|undefined;
 readonly authorized=signal(false);readonly busy=signal(false);readonly error=signal('');readonly demo=!environment.production&&environment.firebase.projectId==='demo-radiobalu';
 private initialize(){return this.firebase||=Promise.all([import('firebase/app'),import('firebase/auth')]).then(([app,sdk])=>{
 const firebase=app.getApps().find(value=>value.name==='radiobalu-web')||app.initializeApp(environment.firebase,'radiobalu-web');
 const auth=sdk.initializeAuth(firebase,{persistence:sdk.inMemoryPersistence,popupRedirectResolver:sdk.browserPopupRedirectResolver});
 if(this.demo)sdk.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
 sdk.onAuthStateChanged(auth,user=>{if(!user)this.authorized.set(false)});return {auth,sdk};
 })}
 async login(demo=false){
 if(this.busy())return;this.busy.set(true);this.error.set('');
 try{const {auth,sdk}=await this.initialize();if(demo){if(!this.demo)throw Error();await sdk.signInWithEmailAndPassword(auth,'admin@example.test','RadioBalu-test-only1!')}else await sdk.signInWithPopup(auth,new sdk.GoogleAuthProvider());
 const identity=await this.request<{data:{role:string}}>('GET','/admin/identity');if(identity.data.role!=='admin')throw Error();this.authorized.set(true);await this.router.navigate(['/admin/content']);
 }catch(error){this.authorized.set(false);this.error.set(error instanceof HttpErrorResponse&&error.status===403?'This account does not have station administrator access.':'Could not sign in. Check your connection and account, then try again.')}finally{this.busy.set(false)}
 }
 async logout(){this.authorized.set(false);this.error.set('');void this.router.navigate(['/admin']);if(this.firebase){const {auth,sdk}=await this.firebase;await sdk.signOut(auth)}}
 async request<T>(method:string,path:string,body?:unknown,revision?:number,extra:Record<string,string>={}):Promise<T>{
 const {auth,sdk}=await this.initialize();if(!auth.currentUser)throw Error('Please sign in');
 const headers:Record<string,string>={Authorization:'Bearer '+await sdk.getIdToken(auth.currentUser),...extra};
 if(method!=='GET'){headers['X-Firebase-AppCheck']=await this.check.token();if(revision!==undefined)headers['If-Match']=String(revision)}
 try{return await firstValueFrom(this.http.request<T>(method,this.api+path,{body,headers,transferCache:false}).pipe(timeout(25000)))}
 catch(error){if(error instanceof HttpErrorResponse&&(error.status===401||error.status===403&&error.error?.error?.code==='FORBIDDEN')){this.authorized.set(false);this.error.set('Your access has ended. Please sign in again.')}throw error}
 }
 async image(path:string):Promise<Blob>{
 const {auth,sdk}=await this.initialize();if(!auth.currentUser)throw Error('Please sign in');
 try{return await firstValueFrom(this.http.get(this.api+path,{headers:{Authorization:'Bearer '+await sdk.getIdToken(auth.currentUser)},responseType:'blob',transferCache:false}).pipe(timeout(25000)))}
 catch(error){if(error instanceof HttpErrorResponse&&[401,403].includes(error.status))this.authorized.set(false);throw error}
 }
 message(error:unknown){if(error instanceof HttpErrorResponse){if(error.status===409)return error.error?.error?.message||'This item changed. Reload before saving.';if(error.status===400)return error.error?.error?.fields?'Check the form. '+Object.values(error.error.error.fields).slice(0,3).join(' '):error.error?.error?.message||'Check the form fields.';if(error.status===404)return 'This item is no longer available.'}return 'The operation could not be completed. Please try again.'}
}
export const adminGuard:CanActivateFn=()=>inject(AdminAuthService).authorized()||inject(Router).createUrlTree(['/admin']);
