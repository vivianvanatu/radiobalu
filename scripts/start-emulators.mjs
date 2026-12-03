import {launchEmulators} from './emulator-runtime.mjs';
try{launchEmulators('start')}catch(error){console.error(error.message);process.exitCode=1}
