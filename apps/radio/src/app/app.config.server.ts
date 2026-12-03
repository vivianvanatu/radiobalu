import {mergeApplicationConfig,type ApplicationConfig} from '@angular/core';
import {provideServerRendering,withRoutes} from '@angular/ssr';
import {appConfig} from './app.config';
import {serverRoutes} from './app.routes.server';
import {API_BASE} from './api-base';
import {serverApiBase} from '../../../../libs/contracts/src/hosting';
const base=serverApiBase(process.env);
const serverConfig:ApplicationConfig={providers:[provideServerRendering(withRoutes(serverRoutes)),{provide:API_BASE,useValue:base}]};
export const config=mergeApplicationConfig(appConfig,serverConfig);

