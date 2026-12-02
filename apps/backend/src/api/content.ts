import type {Express} from 'express';import {z} from 'zod';import {ApiError,parse,slugSchema} from '../../../../libs/contracts/src/common.js';import {occurrenceSchema,pageSchema} from '../../../../libs/contracts/src/content.js';import {projectContent} from '../content/public.js';import type {EditorialRepository} from '../content/repository.js';import type {ListCursors} from '../security/list-cursor.js';
const listing=z.object({limit:z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(50)).optional(),cursor:z.string().optional()}).strict();
const scheduleQuery=z.object({from:z.string().datetime().optional(),to:z.string().datetime().optional()}).strict();
export function mountContent(app:Express,repository:EditorialRepository,cursors:ListCursors,now=Date.now){
 const refs={presenter:(id:string)=>repository.get('presenters',id),media:repository.media};
 for(const type of ['shows','articles'] as const){
 app.get('/api/v1/'+type,async(req,res,next)=>{try{
 const query=parse(listing,req.query),limit=query.limit||20,after=query.cursor?cursors.read(query.cursor,type,limit):null;
 const rows=await repository.list(type,after,limit+1),data=[];
 for(const row of rows.slice(0,limit)){const value=await projectContent(type,row.id,row.value,refs);if(value){const {blocks,...summary}=value;data.push(summary)}}
 const last=rows[Math.min(limit,rows.length)-1],hasMore=rows.length>limit;
 res.json({data,page:{hasMore,nextCursor:hasMore&&last?cursors.create({type,limit,id:last.id,sort:last.sort}):null}});
 }catch(error){next(error)}});
 app.get('/api/v1/'+type+'/:slug',async(req,res,next)=>{try{
 const slug=parse(slugSchema,req.params['slug']),row=await repository.detail(type,slug),value=row?await projectContent(type,row.id,row.value,refs):null;
 if(!value)throw new ApiError(404,'NOT_FOUND','This page is unavailable');res.json({data:value});
 }catch(error){next(error)}});
 }
 app.get('/api/v1/pages/:key',async(req,res,next)=>{try{
 const key=pageSchema.shape.key.safeParse(req.params['key']);if(!key.success)throw new ApiError(404,'NOT_FOUND','This page is unavailable');
 const row=await repository.get('pages',key.data),value=row?await projectContent('pages',key.data,row,refs):null;
 if(!value)throw new ApiError(404,'NOT_FOUND','This page is unavailable');res.json({data:value});
 }catch(error){next(error)}});
 app.get('/api/v1/schedule',async(req,res,next)=>{try{
 const query=parse(scheduleQuery,req.query),from=query.from||new Date(now()).toISOString(),to=query.to||new Date(Date.parse(from)+7*86400000).toISOString();
 if(Date.parse(to)<=Date.parse(from)||Date.parse(to)-Date.parse(from)>31*86400000)throw new ApiError(400,'INVALID_DATES','Choose a schedule range of up to 31 days');
 const rows=await repository.occurrences(from,to);if(rows.length>500)throw new ApiError(400,'SCHEDULE_RANGE_TOO_LARGE','Choose a shorter schedule date range');
 const data=[],shows=new Map<string,Record<string,unknown>|null>();
 for(const row of rows){const input=Object.fromEntries(['showId','startsAt','endsAt','sourceZone','localDate','seriesId','status','revision'].filter(key=>row.value[key]!==undefined).map(key=>[key,row.value[key]])),checked=occurrenceSchema.safeParse(input);if(!checked.success||checked.data.status!=='published')continue;
 const value=checked.data;if(!shows.has(value.showId)){const show=await repository.get('shows',value.showId);shows.set(value.showId,show?await projectContent('shows',value.showId,show,refs):null)}
 const show=shows.get(value.showId);if(show)data.push({id:row.id,startsAt:value.startsAt,endsAt:value.endsAt,sourceZone:value.sourceZone,localDate:value.localDate,show:{slug:show['slug'],title:show['title']}});
 }
 res.json({data,page:{hasMore:false,nextCursor:null}});
 }catch(error){next(error)}});
}
