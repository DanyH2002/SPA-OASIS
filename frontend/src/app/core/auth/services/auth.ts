import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  // Propiedad para saber si estamos en el navegador
  private isBrowser: boolean;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // isPlatformBrowser devuelve true si estamos en el navegador
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
      tap((res: any) => {
        if (this.isBrowser) {
          // Guardamos los datos solo si estamos en el navegador
          localStorage.setItem('token', res.token);
          const role = typeof res.rol === 'string'
            ? res.rol
            : res.rol?.name;

          if (role) {
            localStorage.setItem('role', role);
          }
          localStorage.setItem('user_id', res.id);
          localStorage.setItem('user_name', res.name);
        }
      })
    );
  }

  register(userData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData).pipe(
      tap((res: any) => {
        if (this.isBrowser) {
          // Guardamos los datos solo si estamos en el navegador
          localStorage.setItem('token', res.token);
          const role = typeof res.rol === 'string'
            ? res.rol
            : res.rol?.name;

          if (role) {
            localStorage.setItem('role', role);
          }
          localStorage.setItem('user_id', res.id);
          localStorage.setItem('user_name', res.name);
        }
      })
    );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}).pipe(
      tap(() => {
        this.clearSession();
      })
    );
  }

  clearSession() {
    if (this.isBrowser) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('user_id');
      localStorage.removeItem('user_name');
    }
  }

  getRole(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem('role');
    }
    return null;
  }

  getToken(): string | null {
    return this.isBrowser
      ? localStorage.getItem('token')
      : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
