import {describe,it,expect} from 'vitest';
import {airplayIdentity,makeAirplay} from './airplay';
describe('airplay identity and validation',()=>{
 const now=1800000000000;
 it('replays identical tuples but keeps later repeats and timestamp collisions distinct',()=>{expect(airplayIdentity('balu',1800000000,'Artist - Song')).toBe(airplayIdentity('balu',1800000000,'Artist - Song'));expect(airplayIdentity('balu',1800000001,'Artist - Song')).not.toBe(airplayIdentity('balu',1800000000,'Artist - Song'));expect(airplayIdentity('balu',1800000000,'Other')).not.toBe(airplayIdentity('balu',1800000000,'Artist - Song'))});
 it('preserves raw jingles and derives expiry from provider play time',()=>{const a=makeAirplay({at:1800000000,title:'Jingle "Radio Balu"'},now,()=> 'signed-reference');expect(a.rawTitle).toBe('Jingle "Radio Balu"');expect(a.kind).toBe('jingle');expect(a.artist).toBeNull();expect(Date.parse(a.expiresAt)).toBe(now+90*86400000)});
 it('rejects expired, impossible and excessive-future provider dates',()=>{for(const at of [0,NaN,1.5,1800000000-90*86400,1800000900,Number.MAX_SAFE_INTEGER])expect(()=>makeAirplay({at,title:'Song'},now,()=> 'signed-reference')).toThrow()});
});
