import {expect,it} from 'vitest';
import {normalizeHostingHost} from '../../apps/radio/src/ssr-host';

const service='radiobalu-ssr-q3gf43fc5a-ew.a.run.app';
it('recognizes Firebase Hosting revision tags only for the configured Cloud Run service',()=>{
 expect(normalizeHostingHost('fh-95bd218873582da2---'+service,[service])).toBe(service);
 expect(normalizeHostingHost(service,[service])).toBe(service);
 for(const host of ['fh-abcd---other.a.run.app','attacker---'+service,'fh-abcd---'+service+'.evil.example','fh-abcd---'+service+':443'])
  expect(normalizeHostingHost(host,[service])).toBe(host);
 expect(normalizeHostingHost('fh-abcd---'+service,[])).toBe('fh-abcd---'+service);
 expect(normalizeHostingHost(undefined,[service])).toBeUndefined();
});
