export const DAY=86400000;
export type Clock=()=>number;
export const systemClock:Clock=()=>Date.now();
export function submissionExpiry(createdAt:number,closedAt?:number,previous?:number):number{return Math.min(createdAt+180*DAY,closedAt===undefined?Infinity:closedAt+90*DAY,previous??Infinity);}
export function isExpired(expiresAt:number,now:number):boolean{return now>=expiresAt;}

