import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Inventory } from '../../services/inventory';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-inventory-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ButtonModule, InputTextModule, InputNumberModule, DatePickerModule, ToastModule],
  providers: [MessageService],
  templateUrl: './inventory-form.html',
  styleUrl: './inventory-form.scss',
})
export class InventoryForm implements OnInit {
  type: 'spa' | 'cafe' = 'spa';
  itemId: number | null = null;

  name = '';
  quantity: number | null = null;
  minimun_quantity: number | null = null;
  unit_price: number | null = null;
  purchase_date: Date | null = new Date();

  loading = false;

  constructor(
    private inventoryService: Inventory,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    // Detectamos el tipo desde la URL (spa o cafe)
    this.type = this.route.snapshot.paramMap.get('type') as 'spa' | 'cafe';

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.itemId = +idParam;
      this.loadItemData();
    }
  }

  loadItemData() {
    this.inventoryService.getInventoryByType(this.type).subscribe(res => {
      const item = res.data.find(i => i.id === this.itemId);
      if (item) {
        this.name = item.name;
        this.quantity = item.quantity;
        this.minimun_quantity = item.minimun_quantity;
        this.unit_price = Number(item.unit_price);
        this.purchase_date = new Date(item.purchase_date);
      }
    });
  }

  onSubmit() {
    if (!this.name || !this.quantity || !this.unit_price || !this.purchase_date) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Llena los campos obligatorios.' });
      return;
    }

    const data = {
      name: this.name,
      quantity: this.quantity,
      minimun_quantity: this.minimun_quantity || 0,
      unit_price: this.unit_price,
      purchase_date: this.purchase_date.toISOString().split('T')[0] // Formato YYYY-MM-DD
    };

    this.loading = true;

    if (this.itemId) {
      this.inventoryService.updateItem(this.type, this.itemId, data).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Producto actualizado.' });
          setTimeout(() => this.router.navigate(['/admin/inventory', this.type]), 1000);
        },
        error: (err) => {
          this.loading = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo actualizar.' });
        }
      });
    } else {
      this.inventoryService.addItem(this.type, data).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Producto creado.' });
          setTimeout(() => this.router.navigate(['/admin/inventory', this.type]), 1000);
        },
        error: (err) => {
          this.loading = false;
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo crear.' });
        }
      });
    }
  }
}
