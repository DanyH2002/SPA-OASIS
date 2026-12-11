import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { UserI } from '../models/user.interface';

@Injectable({
  providedIn: 'root',
})
export class Users {
  private apiUrl = `${environment.apiUrl}/admin/users`;

  constructor(private http: HttpClient) { }

  getUsers(): Observable<{ status: number, data: UserI[] }> {
    return this.http.get<{ status: number, data: UserI[] }>(this.apiUrl);
  }

  // Crear Terapeuta o Barra
  createStaff(userData: FormData): Observable<any> {
    return this.http.post(this.apiUrl, userData);
  }

  // Desactivar usuario
  disableUser(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/disable`, {});
  }
}
