import {z} from 'zod';
export const idSchema=z.string().regex(/^[A-Za-z0-9_-]{1,128}$/,'Invalid identifier');
export const slugSchema=z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Use lowercase words separated by hyphens').max(100);
export function text(min:number,max:number,multiline=false){return z.string().trim().superRefine((value,ctx)=>{
 const length=Array.from(value).length;
 if(length<min||length>max)ctx.addIssue({code:'custom',message:`Use between ${min} and ${max} characters`});
 if((multiline?/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/:/[\u0000-\u001f\u007f]/).test(value))ctx.addIssue({code:'custom',message:'Control characters are not allowed'});
});}
export class ApiError extends Error{constructor(public status:number,public code:string,message:string,public fields?:Record<string,string>){super(message);}}
export function parseRevision(value:unknown):number{
 if(typeof value!=='string'||!/^\d+$/.test(value)||!Number.isSafeInteger(Number(value)))throw new ApiError(400,'INVALID_REVISION','A numeric If-Match revision is required');
 return Number(value);
}
export function parse<T>(schema:z.ZodType<T,z.ZodTypeDef,unknown>,value:unknown):T{const result=schema.safeParse(value);if(!result.success)throw new ApiError(400,'INVALID_INPUT','Please check the highlighted fields',Object.fromEntries(result.error.issues.map(i=>[i.path.join('.')||'form',i.message])));return result.data;}

