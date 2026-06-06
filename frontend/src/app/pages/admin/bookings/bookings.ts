import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { PaymentService } from '../../../core/services/payment.service';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bookings.html',
  styleUrl: './bookings.css'
})
export class AdminBookingsComponent {
  bookingService = inject(BookingService);
  paymentService = inject(PaymentService);

  // States
  bookings = signal<any[]>([]);
  filteredBookings = signal<any[]>([]);
  loading = signal(false);

  // Filter States
  statusFilter = signal('all');
  searchQuery = signal('');

  // Invoice display details
  selectedInvoice = signal<any | null>(null);
  loadingInvoice = signal(false);

  // QR Verification states
  qrToken = signal('');
  verifiedBooking = signal<any | null>(null);
  showQRModal = signal(false);
  qrError = signal('');

  constructor() {
    this.fetchData();
  }

  fetchData() {
    this.loading.set(true);
    this.bookingService.getAllBookings().subscribe({
      next: (data) => {
        this.bookings.set(data);
        this.applyFilters();
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  applyFilters() {
    let result = [...this.bookings()];

    // Status filter
    if (this.statusFilter() !== 'all') {
      result = result.filter(b => b.status === this.statusFilter());
    }

    // Search query
    if (this.searchQuery().trim()) {
      const q = this.searchQuery().toLowerCase().trim();
      result = result.filter(b => 
        (b.first_name + ' ' + b.last_name).toLowerCase().includes(q) ||
        b.phone.includes(q) ||
        b.room_number.includes(q)
      );
    }

    this.filteredBookings.set(result);
  }

  onFilterChange(status: string) {
    this.statusFilter.set(status);
    this.applyFilters();
  }

  onSearchChange() {
    this.applyFilters();
  }

  updateStatus(id: number, status: string) {
    if (confirm(`Are you sure you want to update booking status to ${status}?`)) {
      this.bookingService.updateBookingStatus(id, status).subscribe({
        next: () => {
          this.fetchData();
          if (this.verifiedBooking() && this.verifiedBooking().id === id) {
            this.verifiedBooking.set(null);
            this.showQRModal.set(false);
          }
        },
        error: (err) => alert(err.error?.message || 'Status update failed.')
      });
    }
  }

  viewInvoice(bookingId: number) {
    this.loadingInvoice.set(true);
    this.paymentService.getInvoice(bookingId).subscribe({
      next: (invoice) => {
        this.selectedInvoice.set(invoice);
        this.loadingInvoice.set(false);
      },
      error: (err) => {
        alert(err.error?.message || 'Invoice details not available.');
        this.loadingInvoice.set(false);
      }
    });
  }

  closeInvoice() {
    this.selectedInvoice.set(null);
  }

  openQRModal() {
    this.qrToken.set('');
    this.verifiedBooking.set(null);
    this.qrError.set('');
    this.showQRModal.set(true);
  }

  closeQRModal() {
    this.showQRModal.set(false);
  }

  verifyQR() {
    this.qrError.set('');
    this.verifiedBooking.set(null);
    if (!this.qrToken().trim()) {
      this.qrError.set('Please enter a verification token.');
      return;
    }

    this.bookingService.verifyQRCode(this.qrToken().trim()).subscribe({
      next: (res) => {
        if (res.isValid) {
          this.verifiedBooking.set(res.booking);
        } else {
          this.qrError.set('Invalid token.');
        }
      },
      error: (err) => {
        this.qrError.set(err.error?.message || 'Token verification failed.');
      }
    });
  }

  printInvoice() {
    window.print();
  }
}
