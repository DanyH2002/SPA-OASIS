import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Maintenance } from '../../services/maintenance';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { FileUploadModule } from 'primeng/fileupload';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-maintenance-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ButtonModule, InputTextModule, FileUploadModule, DatePickerModule, ToastModule],
  providers: [MessageService],
  templateUrl: './maintenance-create.html',
  styleUrl: './maintenance-create.scss',
})
export class MaintenanceCreate {
  date: Date | null = new Date();
  description = '';
  selectedFile: File | null = null;
  loading = false;

  constructor(
    private maintenanceService: Maintenance,
    private router: Router,
    private messageService: MessageService
  ) { }

  onFileSelected(event: any) {
    this.selectedFile = event.files[0];
  }

  onSubmit() {
    if (!this.date || !this.description || !this.selectedFile) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Todos los campos son obligatorios.' });
      return;
    }

    const formData = new FormData();

    // Formateamos
    const dateStr = this.date.toISOString().split('T')[0];
    formData.append('date', dateStr);
    formData.append('description', this.description);
    formData.append('file', this.selectedFile);

    this.loading = true;
    this.maintenanceService.addMaintenance(formData).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Archivo subido correctamente.' });
        setTimeout(() => this.router.navigate(['/admin/maintenance']), 1000);
      },
      error: (err) => {
        this.loading = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo subir el archivo.' });
      }
    });
  }
}
