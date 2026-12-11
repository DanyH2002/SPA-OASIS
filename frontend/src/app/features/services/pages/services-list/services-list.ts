import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SpaServices } from '../../services/spa-services';
import { Service } from '../../models/service.interface';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-services-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TableModule, TagModule, ButtonModule, ToastModule],
  providers: [MessageService],
  templateUrl: './services-list.html',
  styleUrl: './services-list.scss',
})
export class ServicesList implements OnInit {
  services: Service[] = [];
  loading = true;
  imageBaseUrl = 'http://localhost:8080/storage/';

  constructor(
    private spaServices: SpaServices,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.loadServices();
  }

  loadServices() {
    this.loading = true;
    this.spaServices.getServicesAdmin().subscribe(res => {
      this.services = res.data;
      this.loading = false;
    });
  }

  toggleStatus(service: Service) {
    if (service.status === 'Activo') {
      this.spaServices.deleteService(service.id).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Desactivado', detail: 'Servicio inactivo.' });
        this.loadServices();
      });
    } else {
      this.spaServices.restoreService(service.id).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Restaurado', detail: 'Servicio activo.' });
        this.loadServices();
      });
    }
  }
}
