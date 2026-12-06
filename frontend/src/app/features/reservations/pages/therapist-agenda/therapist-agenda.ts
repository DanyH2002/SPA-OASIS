import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Reservations } from '../../services/reservations';
import { Reservation } from '../../models/reservation.interface';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-therapist-agenda',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    TagModule,
    ButtonModule,
    SelectModule,
    FormsModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './therapist-agenda.html',
  styleUrl: './therapist-agenda.scss',
})
export class TherapistAgenda implements OnInit {
  reservations: Reservation[] = [];
  loading = true;

  // El terapeuta solo puede marcar como Pagado o Cancelado
  statusOptions = [
    { label: 'No Pagado', value: 'No Pagado' },
    { label: 'Pagado', value: 'Pagado' },
    { label: 'Cancelado', value: 'Cancelado' }
  ];

  constructor(
    private reservationsService: Reservations,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.loadAgenda();
  }

  loadAgenda() {
    this.reservationsService.getTherapistReservations().subscribe({
      next: (res: any) => {
        this.reservations = res.data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
      }
    });
  }

  onStatusChange(reservation: Reservation, newStatus: any) {
    // Aquí hacemos la petición PUT a Laravel
    // (Debes crear el método updateTherapistReservation en tu servicio)
    this.reservationsService.updateTherapistReservation(reservation.id, { status: newStatus }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Estatus cambiado' });
        if (newStatus === 'Cancelado') {
          this.loadAgenda(); // Recargar si se canceló y reasignó
        } else {
          reservation.status = newStatus;
        }
      }
    });

  }

  getSeverity(status: string) {
    switch (status) {
      case 'Pagado': return 'success';
      case 'No Pagado': return 'warn';
      case 'Cancelado': return 'danger';
      default: return 'info';
    }
  }
}
