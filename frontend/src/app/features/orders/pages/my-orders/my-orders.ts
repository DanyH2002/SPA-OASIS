import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Orders } from '../../services/orders';
import { OrderI } from '../../models/order.interface';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    TagModule,
    ButtonModule,
    ConfirmDialogModule,
    ToastModule
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.scss',
})
export class MyOrders implements OnInit {
  orders: OrderI[] = [];
  loading = true;

  constructor(
    private ordersService: Orders,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;

    this.ordersService.getMyOrders().subscribe({
      next: (res) => {
        this.orders = res.data;
        this.loading = false;

        console.log('My orders:', this.orders);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error al cargar las órdenes:', err);
        this.loading = false;

        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar tus pedidos.'
        });
      }
    });
  }

  confirmCancel(order: OrderI): void {
    this.confirmationService.confirm({
      message: '¿Cancelar este pedido?',
      header: 'Confirmar cancelación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.ordersService.cancelOrder(order.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Cancelado',
              detail: 'Pedido cancelado correctamente.'
            });

            this.loadOrders();
          },
          error: (err: HttpErrorResponse) => {
            console.error('Error al cancelar la orden:', err);

            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: err.error?.message || 'No se pudo cancelar el pedido.'
            });
          }
        });
      }
    });
  }

  getSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' {
    switch (status) {
      case 'Entregada':
        return 'success';

      case 'Pendiente':
        return 'warn';

      case 'Cancelada':
      case 'Cancelado':
        return 'danger';

      default:
        return 'info';
    }
  }
}
