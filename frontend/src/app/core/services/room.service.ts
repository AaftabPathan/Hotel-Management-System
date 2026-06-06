import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  private apiUrl = 'http://localhost:5000/api/rooms';

  constructor(private http: HttpClient) {}

  getRooms(status?: string, roomTypeId?: number): Observable<any[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    if (roomTypeId) params = params.set('room_type_id', roomTypeId.toString());
    return this.http.get<any[]>(this.apiUrl, { params });
  }

  getRoomTypes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/types`);
  }

  addRoom(room: any): Observable<any> {
    return this.http.post(this.apiUrl, room);
  }

  updateRoom(id: number, room: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, room);
  }

  deleteRoom(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  searchRooms(checkIn: string, checkOut: string, capacity?: number): Observable<any[]> {
    let params = new HttpParams()
      .set('check_in', checkIn)
      .set('check_out', checkOut);
    if (capacity) {
      params = params.set('capacity', capacity.toString());
    }
    return this.http.get<any[]>(`${this.apiUrl}/search`, { params });
  }

  addRoomType(type: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/types`, type);
  }
}
