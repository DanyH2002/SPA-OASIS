import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SpaServices } from '../../../services/services/spa-services';
import { Service } from '../../../services/models/service.interface';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { DatePickerModule } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-reservation-create',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePickerModule,
    ButtonModule
  ],
  templateUrl: './reservation-create.html',
  styleUrls: ['./reservation-create.scss']
})
export class ReservationCreate implements OnInit {
  service: Service | null = null;
  selectedDate: Date | null = null;
  minDate: Date = new Date();
  errorMessage = '';
  successMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private spaServices: SpaServices,
    private http: HttpClient
  ) { }

  ngOnInit() {
    // Leemos el ID del servicio desde la URL
    const serviceId = this.route.snapshot.queryParamMap.get('serviceId');

    if (serviceId) {
      // Buscamos los servicios para obtener los datos
      this.spaServices.getServices().subscribe(res => {
        this.service = res.data.find(s => s.id === Number(serviceId)) || null;
      });
    } else {
      this.router.navigate(['/reservations']);
    }
  }

  onSubmit() {
    if (!this.selectedDate) {
      this.errorMessage = 'Por favor, selecciona una fecha y hora.';
      return;
    }

    // Formateamos la fecha a 'YYYY-MM-DD HH:mm:ss'
    const year = this.selectedDate.getFullYear();
    const month = ('0' + (this.selectedDate.getMonth() + 1)).slice(-2);
    const day = ('0' + this.selectedDate.getDate()).slice(-2);
    const hours = ('0' + this.selectedDate.getHours()).slice(-2);
    const minutes = ('0' + this.selectedDate.getMinutes()).slice(-2);
    const seconds = '00';
    const dateString = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    const body = {
      id_services: this.service?.id,
      date: dateString
    };

    console.log('Enviando reserva:', body);

    // Hacemos la petición
    this.http.post(`${environment.apiUrl}/reservations`, body).subscribe({
      next: (res: any) => {
        this.successMessage = '¡Reserva creada con éxito!';
        setTimeout(() => this.router.navigate(['/my-reservations']), 1500);
      },
      error: (err: { error: { message: string; }; }) => {
        console.error(err);
        this.errorMessage = err.error.message || 'Error al crear la reserva. Intenta de nuevo.';
      }
    });
  }

  goBack() {
    this.router.navigate(['/reservations']);
  }
}
