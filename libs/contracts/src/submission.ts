import {z} from 'zod';import {ApiError,text} from './common.js';
const optional=<T extends z.ZodType>(schema:T)=>z.preprocess(value=>value===''?undefined:value,schema.optional());
export const submissionInput=z.object({kind:z.enum(['request','dedication']),songText:text(1,200),message:optional(text(1,1000,true)),contactEmail:optional(z.string().trim().email('Enter a valid email address').max(254)),displayName:optional(text(1,80)),permissionToUse:z.boolean()}).strict();
export const submissionStatus=z.enum(['received','reviewed','selected','declined','closed']);
export type SubmissionStatus=z.infer<typeof submissionStatus>;
export type SubmissionInput=z.infer<typeof submissionInput>;
export function nextSubmissionState(current:SubmissionStatus,next:SubmissionStatus):SubmissionStatus{
 const allowed:Record<SubmissionStatus,SubmissionStatus[]>={received:['reviewed'],reviewed:['selected','declined','closed'],selected:['closed'],declined:['closed'],closed:['reviewed']};
 if(!allowed[current]?.includes(next))throw new ApiError(409,'INVALID_TRANSITION','Refresh this request and choose an allowed status change');return next;
}
export const moderationInput=z.object({expectedRevision:z.number().int().positive(),status:submissionStatus}).strict();
