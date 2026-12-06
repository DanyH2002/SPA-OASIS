import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Menu } from '../../../menu/services/menu';
import { Orders } from '../../services/orders';
import { MenuItem } from '../../../menu/models/menu.interface';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../../core/auth/services/auth';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-menu-order',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    InputNumberModule,
    FormsModule,
    ToastModule,
    InputTextModule
  ],
  providers: [MessageService],
  templateUrl: './menu-order.html',
  styleUrl: './menu-order.scss',
})
export class MenuOrder implements OnInit {
  menuItems: MenuItem[] = [];
  quantities: { [key: number]: number } = {};
  imageBaseUrl = 'http://localhost:8080/storage/';
  loading = true;
  isBar = false;
  clientEmail = '';

  constructor(
    private menuService: Menu,
    private ordersService: Orders,
    private messageService: MessageService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.isBar = this.authService.getRole() === 'Barra';
    this.loadMenu();
  }

  loadMenu() {
    this.loading = true;
    this.menuService.getMenu().subscribe({
      next: (res: any) => {
        this.menuItems = res.data || res || [];
        if (this.menuItems && this.menuItems.length > 0) {
          this.menuItems.forEach(item => this.quantities[item.id] = 1);
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando el menú:', err);
        this.loading = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el menú.' });
      }
    });
  }

  addToOrder(item: MenuItem) {
    const qty = this.quantities[item.id];

    if (!qty || qty < 1) {
      this.messageService.add({ severity: 'warn', summary: 'Cantidad inválida', detail: 'Selecciona una cantidad mayor a cero.' });
      return;
    }

    if (this.isBar) {
      if (!this.clientEmail) {
        this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Ingresa el correo del cliente.' });
        return;
      }

      const cart = [{ id_menu: item.id, quantity: qty }];
      this.ordersService.createBarOrder(cart, this.clientEmail).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Agregado', detail: `Pedido para ${this.clientEmail} creado.` });
        },
        error: (err: any) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo crear.' });
        }
      });
    } else {
      const orderData = { id_menu: item.id, quantity: qty };

      this.ordersService.createOrder(orderData).subscribe({
        next: (res) => {
          this.messageService.add({ severity: 'success', summary: 'Orden creada', detail: `${qty}x ${item.name} agregado a tus pedidos.` });
          this.quantities[item.id] = 1;
        },
        error: (err: HttpErrorResponse) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'No se pudo crear el pedido.' });
        }
      });
    }
  }
}
