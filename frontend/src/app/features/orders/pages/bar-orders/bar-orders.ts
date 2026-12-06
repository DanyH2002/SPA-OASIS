import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Orders } from '../../services/orders';
import { OrderI } from '../../models/order.interface';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-bar-orders',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    TagModule,
    ButtonModule,
    SelectModule,
    FormsModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './bar-orders.html',
  styleUrl: './bar-orders.scss',
})
export class BarOrders implements OnInit {
  orders: OrderI[] = [];
  loading = true;

  statusOptions = [
    { label: 'Pendiente', value: 'Pendiente' },
    { label: 'Entregada', value: 'Entregada' },
    { label: 'Cancelada', value: 'Cancelada' }
  ];

  constructor(
    private ordersService: Orders,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.ordersService.getBarOrders().subscribe({
      next: (res: any) => {
        console.log('Ordenes de barra:', res);
        this.orders = res.data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  onStatusChange(order: OrderI, newStatus: any) {
    if (order.status === newStatus) return;

    this.ordersService.updateOrderStatus(order.id, newStatus).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: 'Estatus cambiado' });
        order.status = newStatus;
      },
      error: (err: any) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cambiar' });
      }
    });
  }

  getSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' {
    switch (status) {
      case 'Entregada': return 'success';
      case 'Pendiente': return 'warn';
      case 'Cancelada': return 'danger';
      default: return 'info';
    }
  }
}
