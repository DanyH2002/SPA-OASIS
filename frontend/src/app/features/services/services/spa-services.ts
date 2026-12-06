import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Service } from '../models/service.interface';

@Injectable({
  providedIn: 'root',
})
export class SpaServices {
  private apiUrl = `${environment.apiUrl}/services`;

  constructor(private http: HttpClient) { }

  // Obtener todos los servicios
  getServices(): Observable<{ status: number, message: string, data: Service[] }> {
    return this.http.get<{ status: number, message: string, data: Service[] }>(this.apiUrl);
  }

  // Obtener servicios para el admin
  getServicesAdmin(): Observable<{ status: number, message: string, data: Service[] }> {
    return this.http.get<{ status: number, message: string, data: Service[] }>(`${environment.apiUrl}/admin/services`);
  }

  // Crear un servicio
  addService(formData: FormData): Observable<any> {
    return this.http.post(`${environment.apiUrl}/admin/services`, formData);
  }

  // Actualizar un servicio
  updateService(id: number, formData: FormData): Observable<any> {
    return this.http.put(`${environment.apiUrl}/admin/services/${id}`, formData);
  }

  // Desactivar
  deleteService(id: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/admin/services/${id}`);
  }

  // Restaurar un servicio inactivo
  restoreService(id: number): Observable<any> {
    return this.http.put(`${environment.apiUrl}/admin/services/${id}/restore`, {});
  }
}
