import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  // States
  formData = {
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: ''
  };
  loading = signal(false);
  errorMessage = signal('');

  onSubmit() {
    this.errorMessage.set('');
    const { username, email, password, first_name, last_name } = this.formData;
    
    if (!username || !email || !password || !first_name || !last_name) {
      this.errorMessage.set('All fields with * are required.');
      return;
    }

    if (password.length < 6) {
      this.errorMessage.set('Password must be at least 6 characters.');
      return;
    }

    this.loading.set(true);
    this.authService.register(this.formData).subscribe({
      next: () => {
        this.loading.set(false);
        alert('Account created successfully! Please sign in.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Registration failed.');
        this.loading.set(false);
      }
    });
  }
}
