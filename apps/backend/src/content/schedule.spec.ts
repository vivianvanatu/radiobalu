import {describe,it,expect} from 'vitest';
import {localInstant,materializeSeries} from './schedule';
describe('station schedule instants',()=>{
 it('rejects nonexistent DST time rather than shifting it silently',()=>{expect(()=>localInstant('2026-03-29','03:30','Europe/Bucharest')).toThrow('does not exist')});
 it('requires an explicit offset on ambiguous local dates',()=>{expect(()=>localInstant('2026-10-25','03:30','Europe/Bucharest')).toThrow('offset');expect(localInstant('2026-10-25','03:30','Europe/Bucharest',120)).toBe('2026-10-25T01:30:00.000Z');expect(localInstant('2026-10-25','03:30','Europe/Bucharest',180)).toBe('2026-10-25T00:30:00.000Z')});
 it('materializes deterministic dates and source zones with exceptions',()=>{const series={showId:'show',weekdays:[7],localStart:'03:30',durationMinutes:60,zone:'Europe/Bucharest',exceptions:[{localDate:'2026-10-25',offsetMinutes:120}],revision:1};const first=materializeSeries('weekly',series,'2026-10-24',3);expect(first).toHaveLength(1);expect(first[0]?.startsAt).toBe('2026-10-25T01:30:00.000Z');expect(first[0]?.sourceZone).toBe('Europe/Bucharest');expect(materializeSeries('weekly',series,'2026-10-24',3)).toEqual(first)});
});
