import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/auth/services/auth';

@Component({
  selector: 'app-login',
  imports: [
    FormsModule,
    CommonModule,
    InputTextModule,
    PasswordModule,
    ButtonModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  standalone: true,
})
export class Login {
  email = '';
  password = '';
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  onSubmit() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor, ingresa tu correo y contraseña.';
      return;
    }

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        console.log('Login exitoso', res);
        // Redirigir según el rol que nos devuelva el backend
        const role = res.rol.name || res.rol;

        if (role === 'Admin') {
          this.router.navigate(['/admin/dashboard']);
        } else if (role === 'Terapeuta') {
          this.router.navigate(['/therapist/agenda']);
        } else if (role === 'Barra') {
          this.router.navigate(['/bar/orders']);
        } else {
          // Clientes y Miembros van a Home
          this.router.navigate(['/home']);
        }
      },
      error: (err) => {
        console.error('Error en login', err);
        this.errorMessage = 'Credenciales incorrectas o usuario no encontrado.';
      }
    });
  }
}
