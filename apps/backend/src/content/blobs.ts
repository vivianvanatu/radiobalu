import type {Storage} from 'firebase-admin/storage';
import {MAX_IMAGE_BYTES} from './image.js';
import {ApiError} from '../../../../libs/contracts/src/common.js';
export interface BlobStore{put(path:string,bytes:Buffer,contentType:string):Promise<void>;get(path:string):Promise<Buffer>}
export function mediaBlobs(storage:Storage):BlobStore{
 const bucket=storage.bucket();
 async function get(path:string){const stream=bucket.file(path).createReadStream(),chunks:Buffer[]=[];let size=0;for await(const chunk of stream){const bytes=Buffer.from(chunk);size+=bytes.length;if(size>MAX_IMAGE_BYTES){stream.destroy();throw new ApiError(404,'NOT_FOUND','This image is unavailable')}chunks.push(bytes)}return Buffer.concat(chunks)}
 return {get,put:async(path,bytes,contentType)=>{try{await bucket.file(path).save(bytes,{resumable:false,validation:'crc32c',preconditionOpts:{ifGenerationMatch:0},metadata:{contentType,cacheControl:'no-store'}})}catch(error){if([409,412].includes((error as {code:number}).code)){if((await get(path)).equals(bytes))return;throw new ApiError(409,'UPLOAD_CONFLICT','Start a new upload for changed image bytes')}throw error}}};
}
