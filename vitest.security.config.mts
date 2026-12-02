import {defineConfig} from 'vitest/config';
if(process.env.GCLOUD_PROJECT!=='demo-radiobalu'||!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Security tests require isolated demo emulators');
export default defineConfig({test:{include:['tests/security/**/*.spec.ts'],environment:'node',fileParallelism:false,testTimeout:30000}});

