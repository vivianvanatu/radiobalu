import {describe,it,expect} from 'vitest';
import {prefixes,queryWords,matches} from './search';
describe('bounded prefix search',()=>{
 it('matches AND word prefixes case and diacritic insensitive',()=>{const p=prefixes('Bläckberry Smoke - Ain’t Much Left');expect(matches(p,queryWords('BLACK smo'))).toBe(true);expect(matches(p,queryWords('berry'))).toBe(false);expect(matches(p,queryWords('blakberry'))).toBe(false)});
 it('rejects unsupported query lengths instead of truncating',()=>{for(const q of ['ab','a'.repeat(33),'one two tri fou fiv six','!','x'.repeat(81)])expect(()=>queryWords(q)).toThrow();expect(queryWords('')).toEqual([])});
 it('keeps worst-case documents and indexes within defined budgets',()=>{const raw=Array.from({length:16},(_,i)=>String.fromCodePoint(0x4e00+i).repeat(31)).join(' ');const p=prefixes(raw);expect(p.length).toBeLessThanOrEqual(8192);expect(Buffer.byteLength(JSON.stringify({rawTitle:raw,wordPrefixes:p}))).toBeLessThan(1048576);expect(p.reduce((n,value)=>n+Buffer.byteLength(value)+300,0)).toBeLessThan(8*1024*1024)});
});
