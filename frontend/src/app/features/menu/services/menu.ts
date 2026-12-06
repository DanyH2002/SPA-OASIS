import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { MenuItem } from '../models/menu.interface';

@Injectable({
  providedIn: 'root',
})
export class Menu {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) { }

  // Obtener para clientes
  getMenu(): Observable<{ status: number, menu: MenuItem[] }> {
    return this.http.get<{ status: number, menu: MenuItem[] }>(`${this.apiUrl}/menu`);
  }
}
