import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {ApiError} from '../../../../libs/contracts/src/common.js';
export const MAX_IMAGE_BYTES=5*1024*1024;
const types={png:'image/png',jpeg:'image/jpeg',webp:'image/webp'} as const;
export async function normalizeImage(input:Buffer,declared:string){
 try{
 if(!input.length||input.length>MAX_IMAGE_BYTES)throw Error();
 const magic=input.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))?'png':input[0]===255&&input[1]===216&&input[2]===255?'jpeg':input.subarray(0,4).toString()==='RIFF'&&input.subarray(8,12).toString()==='WEBP'?'webp':null;
 if(!magic||types[magic]!==declared)throw Error();
 const image=sharp(input,{limitInputPixels:16000000,failOn:'warning'}),metadata=await image.metadata();
 if(metadata.format!==magic||!metadata.width||!metadata.height||(metadata.pages||1)>1)throw Error();
 const bytes=await image.rotate().toFormat(magic,magic==='png'?{compressionLevel:9}:{quality:85}).toBuffer();
 if(bytes.length>MAX_IMAGE_BYTES)throw Error();
 return {bytes,contentType:types[magic],checksum:createHash('sha256').update(bytes).digest('hex')};
 }catch{throw new ApiError(400,'INVALID_IMAGE','Choose a valid PNG, JPEG or WebP image up to 5 MiB and 16 million pixels')}
}
