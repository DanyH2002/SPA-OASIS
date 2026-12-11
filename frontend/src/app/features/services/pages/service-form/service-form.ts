import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SpaServices } from '../../services/spa-services';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { FileUploadModule } from 'primeng/fileupload';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-service-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, InputNumberModule, FileUploadModule, ToastModule],
  providers: [MessageService],
  templateUrl: './service-form.html',
  styleUrl: './service-form.scss',
})
export class ServiceForm implements OnInit {
  serviceId: number | null = null;
  name = '';
  description = '';
  price: number | null = null;
  selectedFile: File | null = null;

  loading = false;
  imagePreview: string | null = null;
  imageBaseUrl = 'http://localhost:8080/storage/';

  constructor(
    private spaServices: SpaServices,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.serviceId = +idParam;
      this.loadServiceData();
    }
  }

  loadServiceData() {
    this.spaServices.getServicesAdmin().subscribe(res => {
      const item = res.data.find(s => s.id === this.serviceId);
      if (item) {
        this.name = item.name;
        this.description = item.description;
        this.price = Number(item.price);
        this.imagePreview = this.imageBaseUrl + item.image;
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.imagePreview = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    if (!this.name || !this.price || !this.description) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Llena los campos obligatorios.' });
      return;
    }

    const formData = new FormData();
    formData.append('name', this.name);
    formData.append('description', this.description);
    formData.append('price', this.price.toString());
    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    this.loading = true;

    if (this.serviceId) {
      formData.append('_method', 'PUT'); // Laravel necesita esto para FormData en PUT
      this.spaServices.updateService(this.serviceId, formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Servicio actualizado.' });
          setTimeout(() => this.router.navigate(['/admin/services']), 1000);
        },
        error: (err) => {
          this.loading = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo actualizar.' });
        }
      });
    } else {
      this.spaServices.addService(formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Servicio creado.' });
          setTimeout(() => this.router.navigate(['/admin/services']), 1000);
        },
        error: (err) => {
          this.loading = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo crear.' });
        }
      });
    }
  }
}
