import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Menu } from '../../services/menu';
import { MenuItem } from '../../models/menu.interface';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { FileUploadModule } from 'primeng/fileupload';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-menu-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, InputNumberModule, FileUploadModule, ToastModule],
  providers: [MessageService],
  templateUrl: './menu-form.html',
  styleUrl: './menu-form.scss',
})
export class MenuForm implements OnInit {
  menuId: number | null = null;
  name = '';
  price: number | null = null;
  selectedFile: File | null = null;

  loading = false;
  imagePreview: string | null = null;
  imageBaseUrl = 'http://localhost:8080/storage/';

  constructor(
    private menuService: Menu,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.menuId = +idParam;
      this.loadMenuData();
    }
  }
  loadMenuData() {
    // Buscamos el menú en la lista de admin
    this.menuService.getMenuAdmin().subscribe(res => {
      const item = res.data.find(m => m.id === this.menuId);
      if (item) {
        this.name = item.name;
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
    if (!this.name || !this.price) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Nombre y precio son obligatorios.' });
      return;
    }

    const formData = new FormData();
    formData.append('name', this.name);
    formData.append('price', this.price.toString());

    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    this.loading = true;

    if (this.menuId) {
      // Edicion
      formData.append('_method', 'PUT');
      this.menuService.updateMenu(this.menuId, formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Menú actualizado.' });
          setTimeout(() => this.router.navigate(['/admin/menu']), 1000);
        },
        error: (err) => {
          this.loading = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo actualizar.' });
        }
      });
    } else {
      // Creacion
      this.menuService.addMenu(formData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Menú creado.' });
          setTimeout(() => this.router.navigate(['/admin/menu']), 1000);
        },
        error: (err) => {
          this.loading = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo crear.' });
        }
      });
    }
  }

  cancelar() {
    this.router.navigate(['/admin/menu']);
  }
}
