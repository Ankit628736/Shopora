import { Routes } from '@angular/router';

import { RegisterComponent } from './features/identity/pages/register/register.component';
import { LoginComponent } from './features/identity/pages/login/login.component';
import { DashboardComponent } from './features/admin/dashboard/dashboard.component';
import { DashboardComponent as UserDashboardComponent } from './features/shop/dashboard/dashboard.component';
import { UserListComponent } from './features/admin/users/pages/user-list/user-list.component';

import { authGuard } from './core/auth/auth.guard';
import { adminGuard } from './core/auth/admin.guard';

export const routes: Routes = [
  {
    path: 'register',
    component: RegisterComponent,
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'admin',
    component: DashboardComponent,
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'user',
    component: UserDashboardComponent,
    canActivate: [authGuard],
  },
  {
    path: 'admin/users',
    component: UserListComponent,
    canActivate: [authGuard, adminGuard],
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];
