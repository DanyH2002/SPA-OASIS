import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Users } from '../../services/users';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-staff-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ButtonModule, InputTextModule, PasswordModule, DatePickerModule, SelectModule, ToggleSwitchModule, ToastModule],
  providers: [MessageService],
  templateUrl: './staff-create.html',
  styleUrls: ['./staff-create.scss']
})
export class StaffCreate {
  user = {
    name: '', last_name: '', second_last_name: '',
    email: '', password: '', phone: '',
    birth_date: null as Date | null, gender: 'Femenino',
    is_bar: false // false = Terapeuta, true = Barra
  };
  loading = false;

  constructor(
    private usersService: Users,
    private router: Router,
    private messageService: MessageService
  ) { }

  onSubmit() {
    if (!this.user.name || !this.user.email || !this.user.password || !this.user.birth_date) {
      this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Llena los campos obligatorios.' });
      return;
    }

    const formData = new FormData();
    formData.append('name', this.user.name);
    formData.append('last_name', this.user.last_name);
    if (this.user.second_last_name) formData.append('second_last_name', this.user.second_last_name);
    formData.append('email', this.user.email);
    formData.append('password', this.user.password);
    formData.append('phone', this.user.phone);
    formData.append('birth_date', this.user.birth_date.toISOString().split('T')[0]);
    formData.append('gender', this.user.gender);
    formData.append('is_bar', this.user.is_bar ? '1' : '0');

    this.loading = true;
    this.usersService.createStaff(formData).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Usuario creado.' });
        setTimeout(() => this.router.navigate(['/admin/staff']), 1000);
      },
      error: (err) => {
        this.loading = false;
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error.message || 'No se pudo crear.' });
      }
    });
  }
}
