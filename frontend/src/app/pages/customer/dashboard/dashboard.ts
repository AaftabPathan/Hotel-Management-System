import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { AuthService } from '../../../core/services/auth.service';
import { PaymentService } from '../../../core/services/payment.service';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class CustomerDashboardComponent {
  // Services
  bookingService = inject(BookingService);
  authService = inject(AuthService);
  paymentService = inject(PaymentService);

  // States
  bookings = signal<any[]>([]);
  loading = signal(false);
  
  // Profile Update Form
  profileForm = {
    first_name: '',
    last_name: '',
    phone: '',
    address: ''
  };
  updatingProfile = signal(false);

  // Invoice display details
  selectedInvoice = signal<any | null>(null);
  loadingInvoice = signal(false);

  // Selected checkin QR modal details
  activeQR = signal<{ token: string; roomNum: string } | null>(null);

  constructor() {
    this.fetchData();
  }

  fetchData() {
    this.loading.set(true);
    // Fetch profile details
    this.authService.getProfile().subscribe({
      next: (res: any) => {
        if (res.profile) {
          this.profileForm.first_name = res.profile.first_name || '';
          this.profileForm.last_name = res.profile.last_name || '';
          this.profileForm.phone = res.profile.phone || '';
          this.profileForm.address = res.profile.address || '';
        }
      }
    });

    // Fetch user booking list
    this.bookingService.getUserBookings().subscribe({
      next: (data) => {
        this.bookings.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  saveProfile() {
    this.updatingProfile.set(true);
    this.authService.updateProfile(this.profileForm).subscribe({
      next: () => {
        this.updatingProfile.set(false);
        alert('Profile details updated successfully!');
        this.fetchData(); // Reload
      },
      error: (err) => {
        alert(err.error?.message || 'Failed to update profile.');
        this.updatingProfile.set(false);
      }
    });
  }

  triggerCheckIn(booking: any) {
    this.bookingService.onlineCheckIn(booking.id).subscribe({
      next: (res) => {
        alert(res.message);
        this.fetchData(); // Refresh list
      },
      error: (err) => alert(err.error?.message || 'Check-in failed.')
    });
  }

  triggerCheckOut(booking: any) {
    this.bookingService.onlineCheckOut(booking.id).subscribe({
      next: (res) => {
        alert(res.message);
        this.fetchData(); // Refresh list
      },
      error: (err) => alert(err.error?.message || 'Check-out failed.')
    });
  }

  viewInvoice(bookingId: number) {
    this.loadingInvoice.set(true);
    this.paymentService.getInvoice(bookingId).subscribe({
      next: (invoice) => {
        this.selectedInvoice.set(invoice);
        this.loadingInvoice.set(false);
      },
      error: (err) => {
        alert(err.error?.message || 'Invoice details not generated yet.');
        this.loadingInvoice.set(false);
      }
    });
  }

  closeInvoice() {
    this.selectedInvoice.set(null);
  }

  showQR(booking: any) {
    this.activeQR.set({
      token: booking.qr_code_token,
      roomNum: booking.room_number
    });
  }

  closeQR() {
    this.activeQR.set(null);
  }

  // Print Invoice utility
  printInvoice() {
    window.print();
  }
}
