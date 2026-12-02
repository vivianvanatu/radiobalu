import {contentSchemas,assetReference,type ContentType,type AssetReference} from '../../../../libs/contracts/src/content.js';
import {slugSchema,text} from '../../../../libs/contracts/src/common.js';
interface References{presenter(id:string):Promise<Record<string,unknown>|null>;media(reference:AssetReference):Promise<{url:string;source:string}|null>}
export async function projectContent(type:ContentType,id:string,record:Record<string,unknown>,refs:References):Promise<Record<string,unknown>|null>{
 if(record['status']!=='published')return null;
 const schema=contentSchemas[type],selected=Object.fromEntries(Object.keys(schema.shape).filter(key=>record[key]!==undefined).map(key=>[key,record[key]])),parsed=schema.safeParse(selected);
 if(!parsed.success)return null;
 const value=parsed.data as Record<string,unknown>;
 const media=async(reference:unknown)=>{const checked=assetReference.safeParse(reference);return checked.success?refs.media(checked.data):null};
 if(type==='shows'){
 const presenters=[];
 for(const presenterId of value['presenterIds'] as string[]){
 const person=await refs.presenter(presenterId);
 if(person?.['status']!=='published')continue;
 const slug=slugSchema.safeParse(person['slug']),name=text(1,120).safeParse(person['displayName']);
 if(slug.success&&name.success)presenters.push({slug:slug.data,displayName:name.data,...(person['biography']&&text(1,4000,true).safeParse(person['biography']).success?{biography:person['biography']}:{})});
 }
 return {id,slug:value['slug'],title:value['title'],summary:value['summary'],blocks:value['blocks'],presenters,image:await media(value['image'])};
 }
 if(type==='articles'){
 const approvedMedia=[];for(const reference of value['approvedMedia'] as unknown[]){const image=await media(reference);if(image)approvedMedia.push(image)}
 return {id,slug:value['slug'],title:value['title'],excerpt:value['excerpt'],blocks:value['blocks'],featured:value['featured'],artistName:value['artistName']||null,approvedMedia};
 }
 if(type==='pages')return {id,key:value['key'],title:value['title'],blocks:value['blocks']};
 return {id,slug:value['slug'],displayName:value['displayName'],biography:value['biography'],image:await media(value['approvedImage'])};
}
