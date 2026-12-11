import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Reservations } from '../../services/reservations';
import { Reservation } from '../../models/reservation.interface';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-admin-reservations',
  standalone: true,
  imports: [CommonModule, TableModule, TagModule],
  templateUrl: './admin-reservations.html',
  styleUrl: './admin-reservations.scss',
})
export class AdminReservations implements OnInit {
  reservations: Reservation[] = [];
  loading = true;

  constructor(private reservationsService: Reservations) { }

  ngOnInit() {
    this.loadReservations();
  }

  loadReservations() {
    this.reservationsService.getAllReservations().subscribe({
      next: (res: any) => {
        console.log('Reservations:', res.data); // Log the data to see its structure
        this.reservations = res.data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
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
