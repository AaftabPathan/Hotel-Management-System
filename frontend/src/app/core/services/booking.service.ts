import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private apiUrl = 'http://localhost:5000/api/bookings';

  constructor(private http: HttpClient) {}

  createBooking(bookingData: { room_id: number; check_in_date: string; check_out_date: string; coupon_code?: string }): Observable<any> {
    return this.http.post(this.apiUrl, bookingData);
  }

  getUserBookings(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/history`);
  }

  getAllBookings(status?: string): Observable<any[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<any[]>(`${this.apiUrl}/all`, { params });
  }

  updateBookingStatus(id: number, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/status`, { status });
  }

  onlineCheckIn(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/check-in`, {});
  }

  onlineCheckOut(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/check-out`, {});
  }

  verifyQRCode(token: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/verify/${token}`);
  }
}
