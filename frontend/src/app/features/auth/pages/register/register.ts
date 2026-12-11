import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/auth/services/auth';

import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { KeyObject } from 'crypto';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    InputTextModule,
    PasswordModule,
    ButtonModule
  ],
  templateUrl: './register.html',
  styleUrls: ['./register.scss']
})
export class Register {
  user = {
    name: '',
    last_name: '',
    second_last_name: '',
    email: '',
    password: '',
    phone: '',
    birth_date: '',
    gender: '',
    is_member: false
  };

  selectedFile: File | null = null;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  onSubmit() {
    console.log("Datos del formulario", this.user);
    if (!this.user.name || !this.user.email || !this.user.password) {
      this.errorMessage = 'Por favor, llena los campos obligatorios.';
      return;
    }

    const formData = new FormData();
    formData.append('name', this.user.name);
    formData.append('last_name', this.user.last_name);
    if (this.user.second_last_name) {
      formData.append('second_last_name', this.user.second_last_name);
    }
    formData.append('email', this.user.email);
    formData.append('password', this.user.password);
    formData.append('phone', this.user.phone);
    formData.append('birth_date', this.user.birth_date);
    formData.append('gender', this.user.gender);
    formData.append('is_member', this.user.is_member ? "1" : "0");
    if (this.selectedFile) {
      formData.append('profile_picture', this.selectedFile);
      console.log("Data enviada:", formData);
    }

    this.authService.register(formData).subscribe({
      next: (res) => {
        console.log('Registro exitoso', res);
        this.router.navigate(['/home']);
      },
      error: (err) => {
        console.error('Error en registro', err);
        if (err.error && err.error.errors) {
          const firstError = Object.values(err.error.errors)[0] as string[];
          this.errorMessage = firstError[0];
        } else {
          this.errorMessage = 'Ocurrió un error al registrarse. Intenta de nuevo.';
        }
      }
    });
  }
}
