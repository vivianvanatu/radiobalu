import {defineConfig} from 'vitest/config';
export default defineConfig({test:{include:['libs/**/*.spec.ts','apps/backend/**/*.spec.ts','tests/deployment/**/*.spec.ts','tests/frontend/**/*.spec.ts'],exclude:['**/lib/**'],environment:'node',restoreMocks:true,testTimeout:15000}});
