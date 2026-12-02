import {describe,it,expect} from 'vitest';
import {idSchema,text,parseRevision} from './common';
describe('untrusted boundary values',()=>{
 it('rejects path traversal and unknown IDs',()=>{expect(idSchema.safeParse('../private').success).toBe(false);expect(idSchema.safeParse('abc_123').success).toBe(true)});
 it('limits Unicode code points and excludes control characters',()=>{expect(text(1,2).safeParse('😀😀').success).toBe(true);expect(text(1,2).safeParse('😀😀😀').success).toBe(false);expect(text(1,20).safeParse('bad\u0000text').success).toBe(false)});
 it('requires an actual numeric optimistic revision',()=>{expect(()=>parseRevision(undefined)).toThrow();expect(()=>parseRevision('1x')).toThrow();expect(parseRevision('2')).toBe(2)});
});

