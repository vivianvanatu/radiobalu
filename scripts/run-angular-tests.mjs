import {spawn} from 'node:child_process';
const chrome=process.env.CHROME_BIN || (process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined);
const child=spawn(process.execPath,['node_modules/@angular/cli/bin/ng.js','test','--watch=false','--browsers=ChromeHeadless','--include=apps/radio/src/app/services/stream.service.spec.ts','--include=apps/radio/src/app/components/player/player.component.spec.ts'],{stdio:'inherit',env:{...process.env,...(chrome?{CHROME_BIN:chrome}:{})}});
child.on('exit',code=>process.exit(code??1));
