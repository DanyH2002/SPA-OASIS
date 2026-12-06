import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Reservation } from '../models/reservation.interface';

@Injectable({
  providedIn: 'root',
})
export class Reservations {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // CLIENTE / MIEMBRO

  // Ver reservas propias
  getMyReservations(): Observable<{ status: number, message: string, data: Reservation[] }> {
    return this.http.get<{ status: number, message: string, data: Reservation[] }>(`${this.apiUrl}/reservations`);
  }

  // Cancelar una reserva propia
  cancelReservation(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/reservations/${id}/cancel`, {});
  }

  //  TERAPEUTA
  getTherapistReservations(): Observable<any> {
    return this.http.get(`${this.apiUrl}/therapist/reservations`);
  }

  createTherapistReservation(data: { client_email: string, id_services: number, date: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/therapist/reservations`, data);
  }

  updateTherapistReservation(id: number, data: { status: 'Pagado' | 'Cancelado' }): Observable<any> {
    return this.http.put(`${this.apiUrl}/therapist/reservations/${id}`, data);
  }
  // Ver todas las reservas (solo para Admin)
  getAllReservations(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/reservations`);
  }
}
