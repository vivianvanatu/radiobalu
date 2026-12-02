import {DateTime,IANAZone} from 'luxon';import {createHash} from 'node:crypto';
import {scheduleSeriesSchema,occurrenceSchema} from '../../../../libs/contracts/src/content.js';
export function localInstant(date:string,time:string,zone:string,offsetMinutes?:number):string{
 if(!IANAZone.isValidZone(zone))throw Error('Use a valid IANA time zone');
 const input=date+'T'+time,local=DateTime.fromISO(input,{zone});
 if(!local.isValid||local.toFormat("yyyy-MM-dd'T'HH:mm")!==input)throw Error('This local time does not exist');
 const choices=local.getPossibleOffsets();
 if(choices.length>1&&offsetMinutes===undefined)throw Error('Choose an explicit UTC offset for this ambiguous local time');
 const selected=offsetMinutes===undefined?choices[0]:choices.find(value=>value.offset===offsetMinutes);
 if(!selected)throw Error('The UTC offset does not match this local time');
 return selected.toUTC().toISO()!;
}
export function materializeSeries(id:string,input:unknown,fromDate:string,days=90){
 const series=scheduleSeriesSchema.parse(input);
 if(!Number.isInteger(days)||days<1||days>90)throw Error('Materialization must cover 1–90 days');
 if(!IANAZone.isValidZone(series.zone))throw Error('Use a valid IANA time zone');
 const start=DateTime.fromISO(fromDate,{zone:'UTC'});
 if(!start.isValid||start.toISODate()!==fromDate)throw Error('Invalid local date');
 for(const exception of series.exceptions){const date=DateTime.fromISO(exception.localDate,{zone:'UTC'});if(!date.isValid||date.toISODate()!==exception.localDate)throw Error('Invalid exception date')}
 const occurrences=[];
 for(let day=0;day<days;day++){
 const date=start.plus({days:day}),localDate=date.toISODate()!,exception=series.exceptions.find(value=>value.localDate===localDate);
 if(!series.weekdays.includes(date.weekday)||exception?.cancelled)continue;
 const startsAt=localInstant(localDate,exception?.localStart||series.localStart,series.zone,exception?.offsetMinutes),endsAt=new Date(Date.parse(startsAt)+(exception?.durationMinutes||series.durationMinutes)*60000).toISOString();
 occurrences.push({id:createHash('sha256').update(JSON.stringify([id,localDate])).digest('hex'),...occurrenceSchema.parse({showId:series.showId,startsAt,endsAt,sourceZone:series.zone,localDate,seriesId:id,status:'published',revision:series.revision})});
 }
 return occurrences;
}
