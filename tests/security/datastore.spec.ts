import {beforeAll,afterAll,it,expect} from 'vitest';
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing';
import {readFileSync} from 'node:fs';
import {doc,getDoc,setDoc} from 'firebase/firestore';
import {ref,getBytes,uploadBytes} from 'firebase/storage';
let env:Awaited<ReturnType<typeof initializeTestEnvironment>>;
beforeAll(async()=>{env=await initializeTestEnvironment({projectId:'demo-radiobalu',firestore:{rules:readFileSync('firebase/firestore.rules','utf8')},storage:{rules:readFileSync('firebase/storage.rules','utf8')}})});
afterAll(async()=>{await env?.cleanup()});
it('denies anonymous and authenticated direct private reads/writes',async()=>{for(const context of [env.unauthenticatedContext(),env.authenticatedContext('not-admin'),env.authenticatedContext('claimed-admin',{admin:true})]){
 await assertFails(getDoc(doc(context.firestore(),'submissions/private')));
 await assertFails(setDoc(doc(context.firestore(),'articles/forged'),{status:'published'}));
 await assertFails(getBytes(ref(context.storage(),'private/test.png')));
 await assertFails(uploadBytes(ref(context.storage(),'private/test.png'),new Uint8Array([0])));
}expect(true).toBe(true)});

