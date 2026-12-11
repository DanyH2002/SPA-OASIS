import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Menu } from '../../services/menu';
import { MenuItem } from '../../models/menu.interface';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-menu-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TableModule, TagModule, ButtonModule, ToastModule],
  providers: [MessageService],
  templateUrl: './menu-list.html',
  styleUrl: './menu-list.scss',
})
export class MenuList implements OnInit {
  menuItems: MenuItem[] = [];
  loading = true;
  imageBaseUrl = 'http://localhost:8080/storage/';

  constructor(
    private menuService: Menu,
    private router: Router,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.loadMenu();
  }

  loadMenu() {
    this.loading = true;
    this.menuService.getMenuAdmin().subscribe(res => {
      this.menuItems = res.data;
      this.loading = false;
    });
  }

  toggleStatus(item: MenuItem) {
    if (item.active) {
      this.menuService.deleteMenu(item.id).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Desactivado', detail: 'Producto inactivo.' });
        this.loadMenu();
      });
    } else {
      this.menuService.restoreMenu(item.id).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Restaurado', detail: 'Producto activo.' });
        this.loadMenu();
      });
    }
  }

}
