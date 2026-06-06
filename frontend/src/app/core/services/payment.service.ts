import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = 'http://localhost:5000/api/payments';

  constructor(private http: HttpClient) {}

  recordPayment(paymentData: { booking_id: number; amount: number; payment_method: string }): Observable<any> {
    return this.http.post(this.apiUrl, paymentData);
  }

  getPaymentHistory(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/history`);
  }

  getInvoice(bookingId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/invoice/${bookingId}`);
  }
}
