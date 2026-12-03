import {it,expect,vi} from 'vitest';
const sdk=vi.hoisted(()=>({getApps:vi.fn(()=>[]),initializeApp:vi.fn(()=>({name:'radiobalu-web'})),initializeAppCheck:vi.fn(()=>({app:'check'})),getToken:vi.fn(async()=>({token:'verified-token'})),enterprise:vi.fn(function(this:any,key:string){this.siteKey=key}),v3:vi.fn()}));
vi.mock('firebase/app',()=>({getApps:sdk.getApps,initializeApp:sdk.initializeApp}));
vi.mock('firebase/app-check',()=>({initializeAppCheck:sdk.initializeAppCheck,getToken:sdk.getToken,ReCaptchaEnterpriseProvider:sdk.enterprise,ReCaptchaV3Provider:sdk.v3}));
vi.mock('../../apps/radio/src/environments/environment',()=>({environment:{production:true,appCheckSiteKey:'enterprise-public-key',firebase:{projectId:'radiobalu-abaa4'}}}));
import {AppCheckService} from '../../apps/radio/src/app/app-check.service';
it('acquires hosted tokens with the documented Enterprise provider and reuses initialization',async()=>{
 const service=new AppCheckService();expect(await service.token()).toBe('verified-token');expect(await service.token()).toBe('verified-token');
 expect(sdk.enterprise).toHaveBeenCalledWith('enterprise-public-key');expect(sdk.v3).not.toHaveBeenCalled();expect(sdk.initializeAppCheck).toHaveBeenCalledTimes(1);
 expect(sdk.initializeAppCheck).toHaveBeenCalledWith({name:'radiobalu-web'},expect.objectContaining({provider:expect.anything(),isTokenAutoRefreshEnabled:true}));
 expect(sdk.getToken).toHaveBeenCalledTimes(2);
});
