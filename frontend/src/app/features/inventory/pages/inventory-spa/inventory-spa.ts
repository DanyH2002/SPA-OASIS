import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Inventory } from '../../services/inventory';
import { InventoryItem } from '../../models/inventory.interface';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-inventory-spa',
  standalone: true,
  imports: [CommonModule, RouterModule, TableModule, TagModule, ButtonModule, ToastModule],
  providers: [MessageService],
  templateUrl: './inventory-spa.html',
  styleUrl: './inventory-spa.scss',
})
export class InventorySpa implements OnInit {
  items: InventoryItem[] = [];
  loading = true;
  type: 'spa' = 'spa';

  constructor(
    private inventoryService: Inventory,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.loadItems();
  }

  loadItems() {
    this.loading = true;
    this.inventoryService.getInventoryByType(this.type).subscribe(res => {
      this.items = res.data;
      this.loading = false;
    });
  }

  toggleStatus(item: InventoryItem) {
    if (item.active) {
      this.inventoryService.deleteItem(this.type, item.id).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Desactivado', detail: 'Item inactivo.' });
        this.loadItems();
      });
    } else {
      this.inventoryService.restoreItem(this.type, item.id).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Restaurado', detail: 'Item activo.' });
        this.loadItems();
      });
    }
  }
}
