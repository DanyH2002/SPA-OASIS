import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Maintenance } from '../../services/maintenance';
import { MaintenanceI } from '../../models/maintenance.interface';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-maintenance-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TableModule, ButtonModule, ToastModule],
  providers: [MessageService],
  templateUrl: './maintenance-list.html',
  styleUrl: './maintenance-list.scss',
})
export class MaintenanceList implements OnInit {
  records: MaintenanceI[] = [];
  loading = true;

  constructor(
    private maintenanceService: Maintenance,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.loadRecords();
  }

  loadRecords() {
    this.loading = true;
    this.maintenanceService.getMaintenance().subscribe({
      next: (res) => {
        this.records = res.data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el historial.' });
      }
    });
  }

  // Abrir el archivo
  viewFile(id: number) {
    this.maintenanceService.viewFile(id).subscribe(blob => {
      const fileURL = URL.createObjectURL(blob);
      window.open(fileURL, '_blank');
    });
  }

  // Descargar el archivo
  downloadFile(id: number, description: string) {
    this.maintenanceService.downloadFile(id).subscribe(blob => {
      const fileURL = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = fileURL;
      link.download = `inventario_${description}.pdf`;
      link.click();
      URL.revokeObjectURL(fileURL);
    });
  }
}
