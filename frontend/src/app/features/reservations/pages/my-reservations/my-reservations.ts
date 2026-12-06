import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Reservations } from '../../services/reservations';
import { Reservation } from '../../models/reservation.interface';

// PrimeNG
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    TagModule,
    ButtonModule,
    ConfirmDialogModule,
    ToastModule],
  providers: [
    ConfirmationService,
    MessageService],
  templateUrl: './my-reservations.html',
  styleUrls: ['./my-reservations.scss']
})
export class MyReservations implements OnInit {
  reservations: Reservation[] = [];
  loading = true;

  constructor(
    private reservationsService: Reservations,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.loadReservations();
  }

  loadReservations() {
    this.loading = true;
    this.reservationsService.getMyReservations().subscribe({
      next: (res) => {
        console.log('Reservaciones obtenidas:', res.data);
        this.reservations = res.data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  // Confirmación antes de cancelar
  confirmCancel(reservation: Reservation) {
    this.confirmationService.confirm({
      message: '¿Estás seguro de que deseas cancelar esta reservación?',
      header: 'Confirmar Cancelación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, cancelar',
      rejectLabel: 'No',
      accept: () => {
        this.cancelReservation(reservation.id);
      }
    });
  }

  cancelReservation(id: number) {
    this.reservationsService.cancelReservation(id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Cancelada', detail: 'La reservación ha sido cancelada.' });
        this.loadReservations(); // Recargar la tabla
      },
      error: (err) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo cancelar.' });
      }
    });
  }

  // Helper para el color de la etiqueta según el status
  getSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' {
    switch (status) {
      case 'Pagado':
        return 'success';

      case 'No Pagado':
        return 'warn';

      case 'Cancelado':
        return 'danger';

      default:
        return 'info';
    }
  }
}
