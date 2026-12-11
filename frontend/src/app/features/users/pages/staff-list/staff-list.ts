import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Users } from '../../services/users';
import { UserI } from '../../models/user.interface';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-staff-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TableModule, TagModule, ButtonModule, ToastModule],
  providers: [MessageService],
  templateUrl: './staff-list.html',
  styleUrls: ['./staff-list.scss']
})
export class StaffList implements OnInit {
  users: UserI[] = [];
  loading = true;

  constructor(
    private usersService: Users,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.usersService.getUsers().subscribe({
      next: (res: any) => {
        this.users = res.data || res.usuarios || [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los usuarios.' });
      }
    });
  }

  disable(user: UserI) {
    if (confirm(`¿Estás seguro de desactivar a ${user.name}?`)) {
      this.usersService.disableUser(user.id).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Desactivado', detail: 'Usuario desactivado.' });
          this.loadUsers(); // Recargar tabla
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo desactivar.' });
        }
      });
    }
  }
}
