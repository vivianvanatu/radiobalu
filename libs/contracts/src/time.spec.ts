import {describe,it,expect} from 'vitest';
import {DAY,submissionExpiry} from './time';
describe('private submission expiry',()=>{
 it('starts at immutable180-day maximum',()=>expect(submissionExpiry(0)).toBe(180*DAY));
 it('expires90 days after early closure',()=>expect(submissionExpiry(0,10*DAY)).toBe(100*DAY));
 it('caps late closure at180 days',()=>expect(submissionExpiry(0,170*DAY)).toBe(180*DAY));
 it('does not extend prior expiry on reopen/reclose',()=>expect(submissionExpiry(0,50*DAY,100*DAY)).toBe(100*DAY));
});

