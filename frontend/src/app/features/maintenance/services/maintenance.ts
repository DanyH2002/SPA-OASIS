import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { MaintenanceI } from '../models/maintenance.interface';

@Injectable({
  providedIn: 'root',
})
export class Maintenance {
  private apiUrl = `${environment.apiUrl}/admin/maintenance`;

  constructor(private http: HttpClient) { }

  // Obtener todos los registros
  getMaintenance(): Observable<{ status: number, data: MaintenanceI[] }> {
    return this.http.get<{ status: number, data: MaintenanceI[] }>(this.apiUrl);
  }

  // Crear un nuevo registro (con archivo)
  addMaintenance(formData: FormData): Observable<any> {
    return this.http.post(this.apiUrl, formData);
  }

  // Obtener la URL para ver el archivo en el navegador (inline)
  viewFile(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/view`, { responseType: 'blob' });
  }

  // Obtener la URL para descargar el archivo
  downloadFile(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/download`, { responseType: 'blob' });
  }
}
