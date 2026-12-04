import {expect,it} from 'vitest';
import {normalizeHostingHost,discardProxyHeaders} from '../../apps/radio/src/ssr-host';

const service='radiobalu-ssr-q3gf43fc5a-ew.a.run.app';
it('discards untrusted proxy metadata without changing Host or ordinary headers',()=>{
 const headers={host:service,'x-forwarded-host':'attacker.example','x-forwarded-proto':'https','x-forwarded-for':'192.0.2.1',accept:'text/html'};
 discardProxyHeaders(headers);expect(headers).toEqual({host:service,accept:'text/html'});
});
it('recognizes Firebase Hosting revision tags only for the configured Cloud Run service',()=>{
 expect(normalizeHostingHost('fh-95bd218873582da2---'+service,[service])).toBe(service);
 expect(normalizeHostingHost(service,[service])).toBe(service);
 for(const host of ['fh-abcd---other.a.run.app','attacker---'+service,'fh-abcd---'+service+'.evil.example','fh-abcd---'+service+':443'])
  expect(normalizeHostingHost(host,[service])).toBe(host);
 expect(normalizeHostingHost('fh-abcd---'+service,[])).toBe('fh-abcd---'+service);
 expect(normalizeHostingHost(undefined,[service])).toBeUndefined();
});
