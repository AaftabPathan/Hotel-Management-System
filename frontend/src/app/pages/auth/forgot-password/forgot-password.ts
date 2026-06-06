import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPasswordComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  // States
  email = '';
  resetToken = '';
  newPassword = '';
  step = signal(1); // 1: Enter email, 2: Enter reset code & new password
  loading = signal(false);
  message = signal('');
  errorMessage = signal('');

  onRequestCode() {
    this.errorMessage.set('');
    this.message.set('');
    if (!this.email) {
      this.errorMessage.set('Please enter your email.');
      return;
    }

    this.loading.set(true);
    this.authService.forgotPassword(this.email).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.step.set(2);
        this.message.set('Reset code sent! Code is: ' + res.resetToken); // Display code directly for testing ease
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Email not found.');
        this.loading.set(false);
      }
    });
  }

  onResetPassword() {
    this.errorMessage.set('');
    this.message.set('');
    if (!this.resetToken || !this.newPassword) {
      this.errorMessage.set('Please fill out all fields.');
      return;
    }

    if (this.newPassword.length < 6) {
      this.errorMessage.set('New password must be at least 6 characters.');
      return;
    }

    this.loading.set(true);
    this.authService.resetPassword({
      email: this.email,
      resetToken: this.resetToken,
      newPassword: this.newPassword
    }).subscribe({
      next: () => {
        this.loading.set(false);
        alert('Password has been reset successfully! Please log in.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to reset password.');
        this.loading.set(false);
      }
    });
  }
}
