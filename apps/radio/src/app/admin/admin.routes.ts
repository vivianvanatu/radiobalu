import type {Routes} from '@angular/router';import {adminGuard} from './admin-auth.service';import {AdminShellComponent} from './admin-shell.component';
export const adminRoutes:Routes=[{path:'',component:AdminShellComponent,children:[
 {path:'content',canActivate:[adminGuard],loadComponent:()=>import('./content-editor.page').then(module=>module.ContentEditorPage)},
 {path:'schedule',canActivate:[adminGuard],loadComponent:()=>import('./schedule-editor.page').then(module=>module.ScheduleEditorPage)},
 {path:'media',canActivate:[adminGuard],loadComponent:()=>import('./media.page').then(module=>module.AdminMediaPage)},
 {path:'requests',canActivate:[adminGuard],loadComponent:()=>import('./requests.page').then(module=>module.AdminRequestsPage)}
]}];
