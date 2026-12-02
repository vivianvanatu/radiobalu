import {z} from 'zod';
import {idSchema,slugSchema,text} from './common.js';
const safeLink=z.string().max(2048).refine(value=>{try{const url=new URL(value);return ['https:','mailto:'].includes(url.protocol)&&!url.username&&!url.password}catch{return false}},'Use an HTTPS or email link');
export const blockSchema=z.discriminatedUnion('type',[
 z.object({type:z.literal('paragraph'),text:text(1,4000,true)}).strict(),
 z.object({type:z.literal('heading'),text:text(1,120)}).strict(),
 z.object({type:z.literal('list'),items:z.array(text(1,500)).min(1).max(30)}).strict(),
 z.object({type:z.literal('link'),text:text(1,200),href:safeLink}).strict()
]);
export const assetReference=z.object({id:idSchema,checksum:z.string().regex(/^[a-f0-9]{64}$/)}).strict();
const blocks=z.array(blockSchema).max(50),status=z.enum(['draft','published','archived']),revision=z.number().int().positive();
export const showSchema=z.object({slug:slugSchema,title:text(1,120),summary:text(1,300),blocks,presenterIds:z.array(idSchema).max(20),image:assetReference.optional(),status,revision}).strict();
export const presenterSchema=z.object({slug:slugSchema,displayName:text(1,120),biography:text(1,4000,true),approvedImage:assetReference.optional(),status,revision}).strict();
export const articleSchema=z.object({slug:slugSchema,title:text(1,120),excerpt:text(1,300),blocks,featured:z.boolean(),artistName:text(1,200).optional(),approvedMedia:z.array(assetReference).max(20),status,revision}).strict();
export const pageSchema=z.object({key:z.enum(['about','contact','listening-help','privacy']),title:text(1,120),blocks,status,revision}).strict();
export const contentSchemas={shows:showSchema,presenters:presenterSchema,articles:articleSchema,pages:pageSchema};
export type ContentType=keyof typeof contentSchemas;
export type ContentBlock=z.infer<typeof blockSchema>;
export type AssetReference=z.infer<typeof assetReference>;
export const localDate=z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const localTime=z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
export const scheduleSeriesSchema=z.object({showId:idSchema,weekdays:z.array(z.number().int().min(1).max(7)).min(1).max(7).refine(days=>new Set(days).size===days.length),localStart:localTime,durationMinutes:z.number().int().min(1).max(1440),zone:z.string().min(1).max(100),exceptions:z.array(z.object({localDate,cancelled:z.boolean().optional(),localStart:localTime.optional(),durationMinutes:z.number().int().min(1).max(1440).optional(),offsetMinutes:z.number().int().min(-840).max(840).optional()}).strict()).max(200).refine(values=>new Set(values.map(value=>value.localDate)).size===values.length),revision}).strict();
export const occurrenceSchema=z.object({showId:idSchema,startsAt:z.string().datetime(),endsAt:z.string().datetime(),sourceZone:z.string().min(1).max(100),localDate,seriesId:idSchema.optional(),status:z.enum(['published','cancelled']),revision}).strict().refine(value=>Date.parse(value.endsAt)>Date.parse(value.startsAt),'End must be after start');
