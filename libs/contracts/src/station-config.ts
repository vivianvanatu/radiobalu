import {z} from 'zod';
import {STREAM_URLS,METADATA_URL,LOGO_URL} from './station.js';
export const stationConfigSchema=z.object({name:z.string().min(1).max(120),description:z.string().max(512),timeZone:z.literal('Europe/Bucharest'),allowedStreamUrls:z.array(z.string().refine(value=>STREAM_URLS.includes(value))).min(1),metadataUrl:z.literal(METADATA_URL),branding:z.object({logo:z.literal(LOGO_URL)}).strict(),revision:z.number().int().positive()}).strict();
export const stationConfig=stationConfigSchema.parse({name:'Radio Balu',description:'Country, southern rock and classic rock',timeZone:'Europe/Bucharest',allowedStreamUrls:STREAM_URLS,metadataUrl:METADATA_URL,branding:{logo:LOGO_URL},revision:1});
