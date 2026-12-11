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
  getMenu(): Observable<{ status: number, data: MenuItem[] }> {
    return this.http.get<{ status: number, data: MenuItem[] }>(`${this.apiUrl}/menu`);
  }

  // Administrador
  getMenuAdmin(): Observable<{ status: number, data: MenuItem[] }> {
    return this.http.get<{ status: number, data: MenuItem[] }>(`${this.apiUrl}/admin/menu`);
  }

  // Crear
  addMenu(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/menu`, formData);
  }

  // Actualizar (Usamos POST con _method=PUT)
  updateMenu(id: number, formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/menu/${id}`, formData);
  }

  // Desactivar
  deleteMenu(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/menu/${id}`);
  }

  // Restaurar
  restoreMenu(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/menu/${id}/restore`, {});
  }
}
