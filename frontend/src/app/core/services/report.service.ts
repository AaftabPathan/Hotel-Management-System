import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = 'http://localhost:5000/api/reports';

  constructor(private http: HttpClient) {}

  getAnalytics(): Observable<any> {
    return this.http.get(`${this.apiUrl}/analytics`);
  }

  getTrends(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/trends`);
  }

  getRevenue(): Observable<any> {
    return this.http.get(`${this.apiUrl}/revenue`);
  }

  getOccupancy(): Observable<any> {
    return this.http.get(`${this.apiUrl}/occupancy`);
  }

  getStaffPerformance(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/staff-performance`);
  }
}
