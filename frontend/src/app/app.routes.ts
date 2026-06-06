import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/auth/register/register').then(m => m.RegisterComponent)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./pages/auth/forgot-password/forgot-password').then(m => m.ForgotPasswordComponent)
  },
  {
    path: 'customer',
    loadComponent: () => import('./pages/customer/dashboard/dashboard').then(m => m.CustomerDashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/admin/dashboard/dashboard').then(m => m.AdminDashboardComponent),
        canActivate: [roleGuard],
        data: { roles: ['admin', 'manager', 'receptionist'] }
      },
      {
        path: 'rooms',
        loadComponent: () => import('./pages/admin/rooms/rooms').then(m => m.AdminRoomsComponent),
        canActivate: [roleGuard],
        data: { roles: ['admin', 'manager', 'receptionist'] }
      },
      {
        path: 'bookings',
        loadComponent: () => import('./pages/admin/bookings/bookings').then(m => m.AdminBookingsComponent),
        canActivate: [roleGuard],
        data: { roles: ['admin', 'manager', 'receptionist'] }
      },
      {
        path: 'housekeeping',
        loadComponent: () => import('./pages/admin/housekeeping/housekeeping').then(m => m.AdminHousekeepingComponent),
        canActivate: [roleGuard],
        data: { roles: ['admin', 'manager', 'receptionist'] }
      },
      {
        path: 'staff',
        loadComponent: () => import('./pages/admin/staff/staff').then(m => m.AdminStaffComponent),
        canActivate: [roleGuard],
        data: { roles: ['admin', 'manager'] }
      },
      {
        path: 'reports',
        loadComponent: () => import('./pages/admin/reports/reports').then(m => m.AdminReportsComponent),
        canActivate: [roleGuard],
        data: { roles: ['admin', 'manager'] }
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
