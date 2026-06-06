import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RoomService } from '../../core/services/room.service';
import { BookingService } from '../../core/services/booking.service';
import { AuthService } from '../../core/services/auth.service';
import { PaymentService } from '../../core/services/payment.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent {
  // Services
  roomService = inject(RoomService);
  bookingService = inject(BookingService);
  authService = inject(AuthService);
  paymentService = inject(PaymentService);
  private router = inject(Router);

  // Signals for state
  rooms = signal<any[]>([]);
  loading = signal(false);
  searched = signal(false);
  errorMessage = signal('');

  // Search parameters
  searchParams = {
    check_in: new Date().toISOString().split('T')[0],
    check_out: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
    capacity: 2
  };

  // Booking Wizard states
  selectedRoom = signal<any | null>(null);
  couponCode = signal('');
  couponError = signal('');
  couponSuccess = signal('');
  discount = signal(0);
  finalPrice = signal(0);
  bookingSuccess = signal(false);
  bookingId = signal<number | null>(null);
  qrToken = signal('');

  // Payment states
  paymentMethod = signal('Credit Card');
  isPaying = signal(false);

  // Reviews mock (luxurious resort vibes)
  reviews = [
    { name: 'John Doe', rating: 5, comment: 'Exceptional hospitality. The Executive Room with its skyline views is top tier. Spotless and luxurious.', date: 'May 2026' },
    { name: 'Sophia Loren', rating: 5, comment: 'I spent my anniversary here. The suite room and balcony were incredible. Room service was remarkably prompt!', date: 'April 2026' },
    { name: 'Marcus Aurelius', rating: 4, comment: 'Clean rooms, modern amenities. Very easy checkout system. Highly recommend the poolside buffet.', date: 'June 2026' }
  ];

  constructor() {
    // Initial fetch of rooms to showcase
    this.fetchFeaturedRooms();
  }

  fetchFeaturedRooms() {
    this.loading.set(true);
    this.roomService.getRooms('Available').subscribe({
      next: (data) => {
        this.rooms.set(data.slice(0, 6)); // Show first 6 available rooms
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onSearch() {
    this.errorMessage.set('');
    if (!this.searchParams.check_in || !this.searchParams.check_out) {
      this.errorMessage.set('Please select check-in and check-out dates.');
      return;
    }

    const checkIn = new Date(this.searchParams.check_in);
    const checkOut = new Date(this.searchParams.check_out);
    if (checkIn >= checkOut) {
      this.errorMessage.set('Check-out date must be after check-in date.');
      return;
    }

    this.loading.set(true);
    this.searched.set(true);
    this.roomService.searchRooms(
      this.searchParams.check_in,
      this.searchParams.check_out,
      this.searchParams.capacity
    ).subscribe({
      next: (data) => {
        this.rooms.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Error occurred while searching rooms.');
        this.loading.set(false);
      }
    });
  }

  // Open checkout wizard
  selectRoom(room: any) {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.selectedRoom.set(room);
    this.discount.set(0);
    
    // Calculate total price based on dates
    const days = this.calculateDays();
    this.finalPrice.set(days * room.base_price);
    
    this.couponCode.set('');
    this.couponError.set('');
    this.couponSuccess.set('');
    this.bookingSuccess.set(false);
    this.isPaying.set(false);
  }

  closeWizard() {
    this.selectedRoom.set(null);
  }

  calculateDays(): number {
    const d1 = new Date(this.searchParams.check_in);
    const d2 = new Date(this.searchParams.check_out);
    const diff = Math.abs(d2.getTime() - d1.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) || 1;
  }

  applyCoupon() {
    this.couponError.set('');
    this.couponSuccess.set('');
    if (!this.couponCode()) {
      this.couponError.set('Please enter a coupon code.');
      return;
    }

    const baseTotal = this.calculateDays() * this.selectedRoom().base_price;

    this.httpPost('http://localhost:5000/api/discounts/validate', {
      code: this.couponCode().trim(),
      total_amount: baseTotal
    }).subscribe({
      next: (res: any) => {
        this.discount.set(res.discount);
        this.finalPrice.set(res.finalPrice);
        this.couponSuccess.set(`Coupon applied! Saved $${res.discount}`);
      },
      error: (err) => {
        this.couponError.set(err.error?.message || 'Invalid coupon code.');
        this.discount.set(0);
        this.finalPrice.set(baseTotal);
      }
    });
  }

  // Helper for custom HTTP post for coupon since it's in discount routes
  private httpPost(url: string, body: any) {
    const http = inject(HttpClient);
    return http.post(url, body);
  }

  confirmBooking() {
    this.isPaying.set(true);
    const bookingData = {
      room_id: this.selectedRoom().id,
      check_in_date: this.searchParams.check_in,
      check_out_date: this.searchParams.check_out,
      coupon_code: this.couponSuccess() ? this.couponCode().trim() : undefined
    };

    this.bookingService.createBooking(bookingData).subscribe({
      next: (bookingRes: any) => {
        // Mocking direct payment recording for customer booking completion
        this.paymentService.recordPayment({
          booking_id: bookingRes.bookingId,
          amount: this.finalPrice(),
          payment_method: this.paymentMethod()
        }).subscribe({
          next: (payRes: any) => {
            this.bookingId.set(bookingRes.bookingId);
            this.qrToken.set(bookingRes.qrToken);
            this.bookingSuccess.set(true);
            this.isPaying.set(false);
            
            // Refresh featured rooms
            this.fetchFeaturedRooms();
          },
          error: () => this.isPaying.set(false)
        });
      },
      error: (err) => {
        alert(err.error?.message || 'Failed to complete booking.');
        this.isPaying.set(false);
      }
    });
  }
}

// Quick fallback module imports helper (in standalone components, we must inject HttpClient)
import { HttpClient } from '@angular/common/http';
