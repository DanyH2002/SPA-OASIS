import { Routes } from '@angular/router';
import { AuthGuard } from './core/auth/guards/auth.guard';
import { RoleGuard } from './core/auth/guards/role.guard';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { MainLayout } from './layouts/main-layout/main-layout';

export const routes: Routes = [
  // AUTENTICACIÓN (Login y Registro)
  {
    path: '',
    component: AuthLayout,
    children: [
      { path: 'login', loadComponent: () => import('./features/auth/pages/login/login').then(m => m.Login) },
      { path: 'register', loadComponent: () => import('./features/auth/pages/register/register').then(m => m.Register) },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  // RUTAS PRIVADAS (Dashboard principal)
  {
    path: '',
    component: MainLayout,
    canActivate: [AuthGuard],
    children: [
      // --- CLIENTE Y MIEMBRO ---
      {
        path: 'home',
        canActivate: [RoleGuard],
        data: { roles: ['Cliente', 'Miembro'] },
        loadComponent: () => import('./features/home/pages/home/home').then(m => m.Home)
      },
      // Catálogo de Servicios
      {
        path: 'reservations',
        canActivate: [RoleGuard],
        data: { roles: ['Cliente', 'Miembro', 'Terapeuta'] },
        loadComponent: () => import('./features/reservations/pages/reservation-catalog/reservation-catalog').then(m => m.ReservationCatalog)
      },
      {
        path: 'my-reservations', // Mis reservas adquiridas
        canActivate: [RoleGuard],
        data: { roles: ['Cliente', 'Miembro'] },
        loadComponent: () => import('./features/reservations/pages/my-reservations/my-reservations').then(m => m.MyReservations)
      },
      // Catálogo de Cafetería
      {
        path: 'menu',
        canActivate: [RoleGuard],
        data: { roles: ['Cliente', 'Miembro', 'Barra'] },
        loadComponent: () => import('./features/orders/pages/menu-order/menu-order').then(m => m.MenuOrder)
      },
      {
        path: 'my-orders', // Mis pedidos
        canActivate: [RoleGuard],
        data: { roles: ['Cliente', 'Miembro'] },
        loadComponent: () => import('./features/orders/pages/my-orders/my-orders').then(m => m.MyOrders)
      },
      // Hacer reservas y pedidos
      {
        path: 'reservations',
        canActivate: [RoleGuard],
        data: { roles: ['Cliente', 'Miembro'] },
        loadComponent: () => import('./features/reservations/pages/reservation-catalog/reservation-catalog').then(m => m.ReservationCatalog)
      },
      {
        path: 'reservations/create',
        canActivate: [RoleGuard],
        data: { roles: ['Cliente', 'Miembro'] },
        loadComponent: () => import('./features/reservations/pages/reservation-create/reservation-create').then(m => m.ReservationCreate)
      },
      // --- TERAPEUTA ---
      {
        path: 'therapist/agenda',
        canActivate: [RoleGuard],
        data: { roles: ['Terapeuta'] },
        loadComponent: () => import('./features/reservations/pages/therapist-agenda/therapist-agenda').then(m => m.TherapistAgenda)
      },
      {
        path: 'therapist/reservations/create',
        canActivate: [RoleGuard],
        data: { roles: ['Terapeuta'], isTherapist: true },
        loadComponent: () => import('./features/reservations/pages/reservation-create/reservation-create').then(m => m.ReservationCreate)
      },
      {
        path: 'therapist/reservations/edit/:id',
        canActivate: [RoleGuard],
        data: { roles: ['Terapeuta'], isTherapist: true },
        loadComponent: () => import('./features/reservations/pages/reservation-create/reservation-create').then(m => m.ReservationCreate)
      },
      // --- BARRA ---
      {
        path: 'bar/orders',
        canActivate: [RoleGuard],
        data: { roles: ['Barra'] },
        loadComponent: () => import('./features/orders/pages/bar-orders/bar-orders').then(m => m.BarOrders)
      },
      {
        path: 'bar/orders/create',
        canActivate: [RoleGuard],
        data: { roles: ['Barra'], isBar: true }, // <-- Flag para barra
        loadComponent: () => import('./features/orders/pages/menu-order/menu-order').then(m => m.MenuOrder)
      },
      {
        path: 'bar/orders/edit/:id',
        canActivate: [RoleGuard],
        data: { roles: ['Barra'], isBar: true },
        loadComponent: () => import('./features/orders/pages/menu-order/menu-order').then(m => m.MenuOrder)
      },
      // --- ADMINISTRADOR ---
      // Dashboard
      {
        path: 'admin/dashboard',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/dashboard/pages/admin-dashboard/admin-dashboard').then(m => m.AdminDashboard)
      },
      // Equipo
      {
        path: 'admin/staff',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/users/pages/staff-list/staff-list').then(m => m.StaffList)
      },
      {
        path: 'admin/staff/create',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/users/pages/staff-create/staff-create').then(m => m.StaffCreate)
      },
      // Menú
      {
        path: 'admin/menu',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/menu/pages/menu-list/menu-list').then(m => m.MenuList)
      },
      {
        path: 'admin/menu/create',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/menu/pages/menu-form/menu-form').then(m => m.MenuForm)
      },
      {
        path: 'admin/menu/edit/:id',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/menu/pages/menu-form/menu-form').then(m => m.MenuForm)
      },
      // Servicios
      {
        path: 'admin/services',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/services/pages/services-list/services-list').then(m => m.ServicesList)
      },
      {
        path: 'admin/services',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/services/pages/services-list/services-list').then(m => m.ServicesList)
      },
      {
        path: 'admin/services/create',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/services/pages/service-form/service-form').then(m => m.ServiceForm)
      },
      {
        path: 'admin/services/edit/:id',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/services/pages/service-form/service-form').then(m => m.ServiceForm)
      },
      // Reservaciones Admin
      {
        path: 'admin/reservations',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/reservations/pages/admin-reservations/admin-reservations').then(m => m.AdminReservations)
      },
      // Inventario
      {
        path: 'admin/inventory',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/inventory/pages/inventory-dashboard/inventory-dashboard').then(m => m.InventoryDashboard)
      },
      {
        path: 'admin/inventory/spa',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/inventory/pages/inventory-spa/inventory-spa').then(m => m.InventorySpa)
      },
      {
        path: 'admin/inventory/cafe',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/inventory/pages/inventory-cafe/inventory-cafe').then(m => m.InventoryCafe)
      },
      {
        path: 'admin/inventory/:type/create',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/inventory/pages/inventory-form/inventory-form').then(m => m.InventoryForm)
      },
      {
        path: 'admin/inventory/:type/edit/:id',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/inventory/pages/inventory-form/inventory-form').then(m => m.InventoryForm)
      },
      // Mantenimiento
      {
        path: 'admin/maintenance',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/maintenance/pages/maintenance-list/maintenance-list').then(m => m.MaintenanceList)
      },
      {
        path: 'admin/maintenance/create',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/maintenance/pages/maintenance-create/maintenance-create').then(m => m.MaintenanceCreate)
      },
      {
        path: 'admin/maintenance/:id',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadComponent: () => import('./features/maintenance/pages/maintenance-detail/maintenance-detail').then(m => m.MaintenanceDetail)
      },

      // Redirección por defecto al entrar al sistema privado
      { path: '', redirectTo: 'home', pathMatch: 'full' }
    ]
  },

  // RUTA COMODÍN (Cualquier ruta no encontrada)
  { path: '**', redirectTo: 'login' }
];
