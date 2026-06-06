import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportService } from '../../../core/services/report.service';
import { BookingService } from '../../../core/services/booking.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class AdminDashboardComponent {
  reportService = inject(ReportService);
  bookingService = inject(BookingService);

  // Signals
  analytics = signal<any | null>(null);
  bookings = signal<any[]>([]);
  occupancy = signal<any | null>(null);
  loading = signal(false);

  constructor() {
    this.fetchData();
  }

  fetchData() {
    this.loading.set(true);

    this.reportService.getAnalytics().subscribe({
      next: (data) => this.analytics.set(data),
      error: (err) => console.error(err)
    });

    this.bookingService.getAllBookings().subscribe({
      next: (data) => {
        // Show only first 5 recent bookings
        this.bookings.set(data.slice(0, 5));
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.reportService.getOccupancy().subscribe({
      next: (data) => this.occupancy.set(data),
      error: (err) => console.error(err)
    });
  }
}
