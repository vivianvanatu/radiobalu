import { provideIonicAngular } from '@ionic/angular/provide';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideIonicAngular(), provideClientHydration(withEventReplay()), provideRouter(routes), provideHttpClient(withFetch())]
};
