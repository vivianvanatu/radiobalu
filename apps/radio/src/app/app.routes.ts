import {inject,RESPONSE_INIT} from '@angular/core';
import {type Routes} from '@angular/router';
import {HomePage} from './pages/home/home.page';
import {EmptyPage} from './pages/content/empty.page';
import {historyResolver} from './pages/history/history.resolver';
import {trackResolver} from './pages/track/track.resolver';
import {contentResolver} from './pages/content/content.resolver';
import {SeoService} from './pages/content/seo.service';
const contentView=()=>import('./pages/content/content-view.component').then(module=>module.ContentViewComponent);
export const routes:Routes=[
 {path:'',component:HomePage},
 {path:'recently-played',loadComponent:()=>import('./pages/history/history.page').then(module=>module.HistoryPage),resolve:{history:historyResolver},runGuardsAndResolvers:'paramsOrQueryParamsChange'},
 {path:'tracks/:reference',loadComponent:()=>import('./pages/track/track.page').then(module=>module.TrackPage),resolve:{track:trackResolver}},
 {path:'shows',loadComponent:contentView,resolve:{editorial:contentResolver},runGuardsAndResolvers:'paramsOrQueryParamsChange',data:{collection:'shows',title:'Shows & schedule'}},
 {path:'shows/:slug',loadComponent:contentView,resolve:{editorial:contentResolver},data:{collection:'shows'}},
 {path:'discover',loadComponent:contentView,resolve:{editorial:contentResolver},runGuardsAndResolvers:'paramsOrQueryParamsChange',data:{collection:'articles',title:'Discover'}},
 {path:'discover/:slug',loadComponent:contentView,resolve:{editorial:contentResolver},data:{collection:'articles'}},
 ...[['about','about','About Radio Balu'],['contact','contact','Contact the station'],['listen','listening-help','Ways to listen'],['privacy','privacy','Privacy']].map(([path,pageKey,title])=>({path,loadComponent:contentView,resolve:{editorial:contentResolver},data:{collection:'pages',pageKey,title}})),
 {path:'requests',loadComponent:()=>import('./pages/requests/requests.page').then(module=>module.RequestsPage)},
 {path:'admin',loadChildren:()=>import('./admin/admin.routes').then(module=>module.adminRoutes)},
 {path:'**',component:EmptyPage,data:{title:'Page not found'},resolve:{status:()=>{const response=inject(RESPONSE_INIT,{optional:true});if(response)response.status=404;inject(SeoService).set('Page not found','Listen live to Radio Balu.','/',404);return 404}}}
];
