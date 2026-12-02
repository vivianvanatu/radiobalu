import {ApiError} from '../../contracts/src/common.js';
export function words(value:string):string[]{return value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]}
export function prefixes(title:string):string[]{
 const result=new Set<string>();
 for(const word of words(title)){const chars=Array.from(word);for(let n=3;n<=Math.min(32,chars.length);n++)result.add(chars.slice(0,n).join(''))}
 if(result.size>8192)throw new ApiError(400,'INDEX_TOO_LARGE','This title exceeds the search index limit');
 return [...result];
}
export function queryWords(value:string):string[]{
 if(!value.trim())return [];
 const result=words(value);
 if(Array.from(value).length>80||!result.length||result.length>5||result.some(w=>Array.from(w).length<3||Array.from(w).length>32))
 throw new ApiError(400,'INVALID_SEARCH','Use up to five words, each 3–32 characters, and at most 80 characters in total',{q:'Search complete words or their beginnings; use 3–32 characters per word'});
 return [...new Set(result)];
}
export function matches(index:string[],query:string[]):boolean{return query.every(word=>index.includes(word))}
