import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { InventoryItem } from '../models/inventory.interface';

@Injectable({
  providedIn: 'root',
})
export class Inventory {
  private apiUrl = `${environment.apiUrl}/admin/inventory`;

  constructor(private http: HttpClient) { }

  // Obtener inventario por tipo (spa o cafe)
  getInventoryByType(type: 'spa' | 'cafe'): Observable<{ status: number, data: InventoryItem[] }> {
    return this.http.get<{ status: number, data: InventoryItem[] }>(`${this.apiUrl}/${type}`);
  }

  // Crear item (JSON normal, sin imágenes)
  addItem(type: 'spa' | 'cafe', data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/${type}`, data);
  }

  // Actualizar item
  updateItem(type: 'spa' | 'cafe', id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${type}/${id}`, data);
  }

  // Desactivar item
  deleteItem(type: 'spa' | 'cafe', id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${type}/${id}`);
  }

  // Restaurar item
  restoreItem(type: 'spa' | 'cafe', id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${type}/${id}/restore`, {});
  }
}
