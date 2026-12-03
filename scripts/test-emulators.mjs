import {launchEmulators} from './emulator-runtime.mjs';
try{launchEmulators('exec','node scripts/run-emulator-checks.mjs')}catch(error){console.error(error.message);process.exitCode=1}
