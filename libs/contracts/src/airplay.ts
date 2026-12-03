import {z} from 'zod';
import {text} from './common.js';
export const airplaySchema=z.object({
 id:z.string().regex(/^[a-f0-9]{64}$/),stationId:z.literal('balu'),playedAt:z.string().datetime(),
 rawTitle:text(1,512),artist:text(1,512).nullable(),title:text(1,512).nullable(),
 kind:z.enum(['music','jingle','unknown']),artwork:z.object({url:z.string().max(512),source:z.string().max(120),isFallback:z.boolean()}).strict(),
 wordPrefixes:z.array(z.string().max(128)).max(8192),observedAt:z.string().datetime(),expiresAt:z.string().datetime(),shareReference:z.string().min(1).max(2048)
}).strict();
export type Airplay=z.infer<typeof airplaySchema>;
export const AIRPLAY_RETENTION_MS=90*86400000;
