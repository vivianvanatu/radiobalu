import {it,expect} from 'vitest';import {retentionSeverity} from './health';
it('alerts at two and twelve hours and treats 24 hours as a breach',()=>{expect(retentionSeverity(0)).toBe('ok');expect(retentionSeverity(2*3600000)).toBe('warning');expect(retentionSeverity(12*3600000)).toBe('critical');expect(retentionSeverity(24*3600000)).toBe('breach')});
