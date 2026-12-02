import {describe,it,expect} from 'vitest';
import {submissionInput,nextSubmissionState} from '../../../../libs/contracts/src/submission';
import {submissionExpiry,DAY} from '../../../../libs/contracts/src/time';
describe('private submission contract',()=>{
 it('trims bounded fields and rejects unknown caller-controlled server fields',()=>{expect(submissionInput.parse({kind:'request',songText:' Artist - Song ',permissionToUse:false}).songText).toBe('Artist - Song');for(const extra of [{status:'selected'},{createdAt:1},{contactEmail:'invalid'},{songText:'x'.repeat(201)}])expect(()=>submissionInput.parse({kind:'request',songText:'Song',permissionToUse:false,...extra})).toThrow()});
 it('requires explicit permission and permits only moderation transitions',()=>{expect(()=>submissionInput.parse({kind:'request',songText:'Song'})).toThrow();expect(nextSubmissionState('received','reviewed')).toBe('reviewed');expect(nextSubmissionState('closed','reviewed')).toBe('reviewed');expect(()=>nextSubmissionState('received','selected')).toThrow()});
 it('never extends expiry on closure or reopening',()=>{expect(submissionExpiry(0,10*DAY)).toBe(100*DAY);expect(submissionExpiry(0,170*DAY)).toBe(180*DAY);expect(submissionExpiry(0,undefined,100*DAY)).toBe(100*DAY)});
});
