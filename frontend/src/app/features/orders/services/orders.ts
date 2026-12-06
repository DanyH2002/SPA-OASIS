import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { OrderI } from '../models/order.interface';

@Injectable({
  providedIn: 'root',
})
export class Orders {

  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) { }

  /// Crear una orden individual
  createOrder(orderData: { id_menu: number; quantity: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/orders`, orderData);
  }

  // Crear varias órdenes desde un carrito
  createClientOrder(cart: { id_menu: number; quantity: number }[]): Observable<any[]> {
    const requests = cart.map(item =>
      this.createOrder(item)
    );

    return forkJoin(requests);
  }

  // Obtener las órdenes del usuario autenticado
  getMyOrders(): Observable<{ status: number; data: OrderI[] }> {
    return this.http.get<{ status: number; data: OrderI[] }>(
      `${this.apiUrl}/orders`
    );
  }

  // Crear varias órdenes desde un carrito para un cliente específico (Bar)
  createBarOrder(cart: { id_menu: number; quantity: number }[], clientEmail: string): Observable<any[]> {
    const requests = cart.map(item =>
      this.http.post(`${this.apiUrl}/bar/orders`, {
        id_menu: item.id_menu,
        quantity: item.quantity,
        client_email: clientEmail
      })
    );
    return forkJoin(requests);
  }

  // Cancelar una orden
  cancelOrder(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/orders/${id}/cancel`, {});
  }

  // Obtener las órdenes de la barra
  getBarOrders(): Observable<{ status: number; data: OrderI[] }> {
    return this.http.get<{ status: number; data: OrderI[] }>(`${this.apiUrl}/bar/orders`);
  }

  // Actualizar el estatus de una orden
  updateOrderStatus(id: number, status: 'Pendiente' | 'Entregada' | 'Cancelada'): Observable<any> {
    return this.http.put(`${this.apiUrl}/bar/orders/${id}/status`, { status });
  }
}
