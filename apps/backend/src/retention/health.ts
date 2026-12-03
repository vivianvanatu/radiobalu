import {Timestamp,type Firestore} from 'firebase-admin/firestore';
export function retentionSeverity(ageMs:number){return ageMs>=86400000?'breach':ageMs>=43200000?'critical':ageMs>=7200000?'warning':'ok'}
export async function recordPrivateHealth(db:Firestore,now:number,success:boolean,failed=false){
 const pending=await db.collection('submissions').where('expiresAt','<=',Timestamp.fromMillis(now)).orderBy('expiresAt').limit(1).get(),oldest=pending.docs[0]?.get('expiresAt') as Timestamp|undefined;
 const ageMs=oldest?Math.max(0,now-oldest.toMillis()):0,severity=retentionSeverity(ageMs);
 await db.doc('retentionHealth/submissions').set({lastAttemptAt:Timestamp.fromMillis(now),...(success?{lastSuccessAt:Timestamp.fromMillis(now)}:{}),oldestPendingAgeMs:ageMs,severity,...(severity==='breach'?{lastBreachAt:Timestamp.fromMillis(now)}:{}),...(failed||success?{lastErrorCode:failed?'CLEANUP_FAILED':null}:{})},{merge:true});
 if(severity!=='ok'||failed)console.error('PRIVATE_RETENTION_ALERT',{severity:failed?'cleanup_failed':severity,oldestPendingAgeMs:ageMs});
 return severity;
}
