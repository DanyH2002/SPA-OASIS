import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Dashboard {
  private apiUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) { }

  getClientsByMonth(): Observable<any> { return this.http.get(`${this.apiUrl}/clients-by-month`); }

  getStaffTotals(): Observable<any> { return this.http.get(`${this.apiUrl}/staff-totals`); }

  getTopServices(): Observable<any> { return this.http.get(`${this.apiUrl}/top-services`); }

  getTopMenu(): Observable<any> { return this.http.get(`${this.apiUrl}/top-menu`); }

  getInventoryTotals(): Observable<any> { return this.http.get(`${this.apiUrl}/inventory-totals`); }

  getMaintenanceTotals(): Observable<any> { return this.http.get(`${this.apiUrl}/maintenance-totals`); }
}
