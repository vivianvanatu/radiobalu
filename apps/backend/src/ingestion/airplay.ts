import {createHash} from 'node:crypto';
import {airplaySchema,AIRPLAY_RETENTION_MS,type Airplay} from '../../../../libs/contracts/src/airplay.js';
import {type ProviderTrack} from '../../../../libs/contracts/src/station.js';
import {normalizeProvider} from '../../../../libs/station/src/normalize.js';
import {prefixes} from '../../../../libs/station/src/search.js';
export function airplayIdentity(stationId:string,at:number,title:string):string{return createHash('sha256').update(JSON.stringify([stationId,at,title.trim()])).digest('hex')}
export function makeAirplay(track:ProviderTrack,now:number,sign:(payload:{stationId:'balu';eventHash:string;playedAt:number})=>string):Airplay{
 const ms=track.at*1000;
 if(!Number.isSafeInteger(track.at)||track.at<=0||!Number.isSafeInteger(ms)||ms<=now-AIRPLAY_RETENTION_MS||ms>now+5*60000)throw Error('Invalid provider play time');
 const snapshot=normalizeProvider({song:track.title},now).snapshot;
 if(!snapshot.rawTitle)throw Error('Invalid provider title');
 const id=airplayIdentity('balu',track.at,snapshot.rawTitle);
 return airplaySchema.parse({id,stationId:'balu',playedAt:new Date(ms).toISOString(),rawTitle:snapshot.rawTitle,artist:snapshot.artist,title:snapshot.title,kind:/^jingle\b/i.test(snapshot.rawTitle)?'jingle':snapshot.artist?'music':'unknown',artwork:snapshot.artwork,wordPrefixes:prefixes(snapshot.rawTitle),observedAt:new Date(now).toISOString(),expiresAt:new Date(ms+AIRPLAY_RETENTION_MS).toISOString(),shareReference:sign({stationId:'balu',eventHash:id,playedAt:track.at})});
}
