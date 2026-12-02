import {describe,it,expect} from 'vitest';
import {validateEnvironment,hostingConfiguration} from '../../scripts/deployment-config.mjs';
const config={mode:'preview',projectId:'radiobalu-preview-fixture',siteId:'radiobalu-preview-fixture',region:'europe-west1',ssrService:'radiobalu-ssr',testOnly:true,appCheckSiteKey:'6L-test-fixture',firebase:{apiKey:'AIza'+'a'.repeat(35),authDomain:'radiobalu-preview-fixture.firebaseapp.com',projectId:'radiobalu-preview-fixture',storageBucket:'radiobalu-preview-fixture.firebasestorage.app',messagingSenderId:'123456789012',appId:'1:123456789012:web:0123456789abcdef'}};
describe('release environment isolation',()=>{
 it('rejects production/demo preview targets and mixed Firebase projects',()=>{for(const changed of [{projectId:'radiobalu-abaa4'},{projectId:'demo-radiobalu'},{siteId:'radiobalu-abaa4'},{firebase:{...config.firebase,projectId:'radiobalu-abaa4'}}])expect(()=>validateEnvironment({...config,...changed})).toThrow()});
 it('requires explicit region, site and public App Check settings',()=>{for(const changed of [{region:''},{appCheckSiteKey:''},{siteId:'SET_SITE_ID'}])expect(()=>validateEnvironment({...config,...changed})).toThrow()});
 it('generates pinned API-before-SSR rewrites and no-store HTML policy',()=>{const profile=validateEnvironment(config),result=hostingConfiguration(profile);expect(result.hosting.rewrites[0].source).toBe('/api/**');expect(result.hosting.rewrites[0].function.pinTag).toBe(true);expect(result.hosting.rewrites[1].run.pinTag).toBe(true);expect(result.hosting.public).toBe('browser');expect(result.functions[0].runtime).toBe('nodejs22')});
 it('does not make synthetic CI fixtures remotely deployable',()=>{expect(validateEnvironment(config).deployable).toBe(false)});
});
