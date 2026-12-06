import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SpaServices } from '../../../services/services/spa-services';
import { Service } from '../../../services/models/service.interface';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-reservation-catalog',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule
  ],
  templateUrl: './reservation-catalog.html',
  styleUrls: ['./reservation-catalog.scss']
})
export class ReservationCatalog implements OnInit {
  services: Service[] = [];
  loading = true;

  // URL de imagenes en Laravel
  imageBaseUrl = 'http://localhost:8080/storage/';

  constructor(
    private spaServices: SpaServices,
    private router: Router
  ) { }

  ngOnInit() {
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

  // Al darle clic a un servicio, decidimos a dónde ir
  onSelectService(service: Service) {
    // Aquí después validaremos el rol. Por ahora, los mandamos a crear la reserva.
    // Pasamos el ID del servicio por la URL para que el formulario sepa qué servicio es.
    this.router.navigate(['/reservations/create'], {
      queryParams: { serviceId: service.id }
    });
  }
}
