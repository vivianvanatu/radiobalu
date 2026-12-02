import {beforeAll,afterAll,it,expect} from 'vitest';
import {initializeApp,deleteApp} from 'firebase-admin/app';import {getFirestore} from 'firebase-admin/firestore';
import {withLease} from '../../apps/backend/src/security/lease';
const app=initializeApp({projectId:'demo-radiobalu'},'lease-tests'),db=getFirestore(app);
afterAll(()=>deleteApp(app));
it('prevents overlap, releases after failure, and permits retry',async()=>{let release!:()=>void;const gate=new Promise<void>(r=>release=r);let entered!:()=>void;const started=new Promise<void>(r=>entered=r);
const first=withLease(db,'test-lock',async()=>{entered();await gate});await started;
expect(await withLease(db,'test-lock',async()=>{throw Error('overlapped')})).toBe(false);release();expect(await first).toBe(true);
await expect(withLease(db,'test-lock',async()=>{throw Error('failure')})).rejects.toThrow('failure');expect(await withLease(db,'test-lock',async()=>{})).toBe(true);
});

