import {mergeApplicationConfig,type ApplicationConfig} from '@angular/core';
import {provideServerRendering,withRoutes} from '@angular/ssr';
import {appConfig} from './app.config';
import {serverRoutes} from './app.routes.server';
import {API_BASE} from './api-base';
const origin=process.env['RADIO_API_ORIGIN']||'http://127.0.0.1:8787';
if(!/^https?:\/\//.test(origin))throw Error('Explicit API origin required');
const serverConfig:ApplicationConfig={providers:[provideServerRendering(withRoutes(serverRoutes)),{provide:API_BASE,useValue:origin+'/api/v1'}]};
export const config=mergeApplicationConfig(appConfig,serverConfig);

