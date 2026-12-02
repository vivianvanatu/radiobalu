import {z} from 'zod';
export const STREAM_URL='https://listen.radio.primcast.com/c/media2/281/CountryMusic';
export const LOGO_URL='/assets/images/Radio-Balu-Logo.png';
export const METADATA_URL='https://media2.streambrothers.com:2020/json/stream/8016';
export const STREAM_URLS=[STREAM_URL,'https://media2.streambrothers.com/radio/8016/CountryMusic'];
export interface LiveSnapshot{stationId:string;rawTitle:string|null;artist:string|null;title:string|null;artwork:{url:string;source:string;isFallback:boolean};listeners:number|null;live:boolean|null;streamUrl:string;providerUpdatedAt:string|null;fetchedAt:string;lastSuccessAt:string|null;stale:boolean}
export interface ProviderTrack{at:number;title:string}
export const stationConfigSchema=z.object({name:z.string().min(1).max(120),description:z.string().max(512),timeZone:z.literal('Europe/Bucharest'),allowedStreamUrls:z.array(z.string().refine(value=>STREAM_URLS.includes(value))).min(1),metadataUrl:z.literal(METADATA_URL),branding:z.object({logo:z.literal(LOGO_URL)}).strict(),revision:z.number().int().positive()}).strict();
export const stationConfig=stationConfigSchema.parse({name:'Radio Balu',description:'Country, southern rock and classic rock',timeZone:'Europe/Bucharest',allowedStreamUrls:STREAM_URLS,metadataUrl:METADATA_URL,branding:{logo:LOGO_URL},revision:1});
export const station={id:'balu',name:'Radio Balu',description:'Country, southern rock and classic rock',timeZone:'Europe/Bucharest',logo:LOGO_URL,listenUrl:STREAM_URL};

