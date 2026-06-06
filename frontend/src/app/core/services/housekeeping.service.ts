import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HousekeepingService {
  private apiUrl = 'http://localhost:5000/api/housekeeping';

  constructor(private http: HttpClient) {}

  getTasks(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  assignTask(id: number, staffId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/assign`, { staff_id: staffId });
  }

  updateStatus(id: number, status: string, notes?: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/status`, { status, notes });
  }

  submitInspection(id: number, inspection_status: string, notes?: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/inspect`, { inspection_status, notes });
  }
}
