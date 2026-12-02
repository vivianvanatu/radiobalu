import type {Express} from 'express';
import {ApiError} from '../../../../libs/contracts/src/common.js';
import type {Airplay} from '../../../../libs/contracts/src/airplay.js';
import type {ShareReferences} from '../security/share-reference.js';
import {publicAirplay} from './history.js';
export async function trackDetail(reference:string,signer:ShareReferences,get:(id:string)=>Promise<Airplay|null>,now=Date.now()){
 let payload:ReturnType<ShareReferences['verify']>;
 try{payload=signer.verify(reference)}catch{throw new ApiError(404,'NOT_FOUND','This airplay is unavailable')}
 if(signer.isExpired(payload,now))throw new ApiError(410,'AIRPLAY_EXPIRED','This airplay link has expired. Listen live to Radio Balu');
 const value=await get(payload.eventHash);
 if(!value||value.stationId!==payload.stationId||Date.parse(value.playedAt)!==payload.playedAt*1000)throw new ApiError(404,'NOT_FOUND','This airplay is unavailable');
 return publicAirplay(value);
}
export function mountTracks(app:Express,signer:ShareReferences,get:(id:string)=>Promise<Airplay|null>,now=Date.now){app.get('/api/v1/tracks/:reference',(req,res,next)=>{trackDetail(req.params['reference']!,signer,get,now()).then(data=>res.json({data})).catch(next)})}
