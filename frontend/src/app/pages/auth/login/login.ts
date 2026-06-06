import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  // Services
  authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // States
  credentials = { username: '', password: '' };
  loading = signal(false);
  errorMessage = signal('');
  returnUrl = '/';

  constructor() {
    // Check if already logged in
    if (this.authService.isLoggedIn()) {
      this.redirectUser();
    }
    // Get return url from route parameters
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  onSubmit() {
    this.errorMessage.set('');
    if (!this.credentials.username || !this.credentials.password) {
      this.errorMessage.set('Please fill out all fields.');
      return;
    }

    this.loading.set(true);
    this.authService.login(this.credentials).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.redirectUser();
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Login failed. Please verify credentials.');
        this.loading.set(false);
      }
    });
  }

  private redirectUser() {
    const user = this.authService.currentUser();
    if (!user) {
      this.router.navigate(['/']);
      return;
    }

    if (user.role === 'admin' || user.role === 'manager' || user.role === 'receptionist') {
      this.router.navigate(['/admin']);
    } else {
      // If customer, redirect to booking page or previous requested url
      this.router.navigate([this.returnUrl === '/' ? '/customer' : this.returnUrl]);
    }
  }
}
