import {RenderMode,type ServerRoute} from '@angular/ssr';
export const serverRoutes:ServerRoute[]=[{path:'admin',renderMode:RenderMode.Client,headers:{'X-Robots-Tag':'noindex','Cache-Control':'no-store'}},{path:'admin/**',renderMode:RenderMode.Client,headers:{'X-Robots-Tag':'noindex','Cache-Control':'no-store'}},{path:'**',renderMode:RenderMode.Server}];

