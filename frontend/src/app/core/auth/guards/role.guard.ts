
import {
  Injectable,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import {
  CanActivate,
  Router,
  ActivatedRouteSnapshot
} from '@angular/router';

import { AuthService } from '../services/auth';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  canActivate(route: ActivatedRouteSnapshot): boolean {

    // Evitar errores durante SSR.
    // La validación se realiza en el navegador.
    if (!isPlatformBrowser(this.platformId)) {
      return true;
    }

    const allowedRoles: string[] = route.data['roles'] ?? [];
    const userRole = this.authService.getRole();

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return false;
    }

    if (!allowedRoles.includes(userRole ?? '')) {
      this.router.navigate(['/home']);
      return false;
    }

    return true;
  }
}
