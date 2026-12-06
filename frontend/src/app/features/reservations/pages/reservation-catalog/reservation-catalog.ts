import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SpaServices } from '../../../services/services/spa-services';
import { Service } from '../../../services/models/service.interface';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { AuthService } from '../../../../core/auth/services/auth';
import { Reservations } from '../../services/reservations';

@Component({
  selector: 'app-reservation-catalog',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    FormsModule,
    DatePickerModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './reservation-catalog.html',
  styleUrls: ['./reservation-catalog.scss']
})
export class ReservationCatalog implements OnInit {
  services: Service[] = [];
  loading = true;
  // URL de imagenes en Laravel
  imageBaseUrl = 'http://localhost:8080/storage/';

  isTherapist = false;
  displayModal = false;

  selectedService: Service | null = null;
  clientEmail = '';
  selectedDate: Date | null = null;
  minDate: Date = new Date();

  constructor(
    private spaServices: SpaServices,
    private router: Router,
    private authService: AuthService,
    private messageService: MessageService,
    private reservationsService: Reservations,
  ) { }

  ngOnInit() {
    this.isTherapist = this.authService.getRole() === 'Terapeuta';
    this.loadServices();
  }

  loadServices() {
    this.spaServices.getServices().subscribe({
      next: (res) => {
        this.services = res.data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando servicios', err);
        this.loading = false;
      }
    });
  }

  onSelectService(service: Service) {
    if (this.isTherapist) {
      this.selectedService = service;
      this.displayModal = true;
    } else {
      this.router.navigate(['/reservations/create'], { queryParams: { serviceId: service.id } });
    }
  }

  // Método para guardar la reserva desde el modal del terapeuta
  saveTherapistReservation() {
    if (!this.clientEmail || !this.selectedDate) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Llena todos los campos.' });
      return;
    }

    // Formateamos la fecha
    const year = this.selectedDate.getFullYear();
    const month = ('0' + (this.selectedDate.getMonth() + 1)).slice(-2);
    const day = ('0' + this.selectedDate.getDate()).slice(-2);
    const hours = ('0' + this.selectedDate.getHours()).slice(-2);
    const minutes = ('0' + this.selectedDate.getMinutes()).slice(-2);
    const dateString = `${year}-${month}-${day} ${hours}:${minutes}:00`;

    const data = {
      client_email: this.clientEmail,
      id_services: this.selectedService!.id,
      date: dateString
    };

    this.reservationsService.createTherapistReservation(data).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Cita agendada correctamente.' });
        this.displayModal = false;
        this.clientEmail = '';
        this.selectedDate = null;
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo agendar la cita.' });
      }
    });
  }
}
