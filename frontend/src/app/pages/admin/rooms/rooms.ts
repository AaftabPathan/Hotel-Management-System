import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RoomService } from '../../../core/services/room.service';

@Component({
  selector: 'app-admin-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rooms.html',
  styleUrl: './rooms.css'
})
export class AdminRoomsComponent {
  roomService = inject(RoomService);

  // States
  rooms = signal<any[]>([]);
  roomTypes = signal<any[]>([]);
  loading = signal(false);

  // Modal / Dialogue States
  showRoomModal = signal(false);
  showTypeModal = signal(false);
  modalTitle = signal('Add Room');

  // Forms
  roomForm = {
    id: null as number | null,
    room_number: '',
    room_type_id: 1,
    status: 'Available'
  };

  typeForm = {
    name: '',
    base_price: 100,
    capacity: 2,
    description: '',
    amenities: '',
    images: ''
  };

  constructor() {
    this.fetchData();
  }

  fetchData() {
    this.loading.set(true);
    this.roomService.getRooms().subscribe({
      next: (data) => this.rooms.set(data),
      error: (err) => console.error(err)
    });

    this.roomService.getRoomTypes().subscribe({
      next: (data) => {
        this.roomTypes.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openAddRoom() {
    this.modalTitle.set('Add Room');
    this.roomForm = { id: null, room_number: '', room_type_id: this.roomTypes()[0]?.id || 1, status: 'Available' };
    this.showRoomModal.set(true);
  }

  openEditRoom(room: any) {
    this.modalTitle.set('Edit Room ' + room.room_number);
    this.roomForm = {
      id: room.id,
      room_number: room.room_number,
      room_type_id: room.room_type_id,
      status: room.status
    };
    this.showRoomModal.set(true);
  }

  closeRoomModal() {
    this.showRoomModal.set(false);
  }

  saveRoom() {
    if (!this.roomForm.room_number || !this.roomForm.room_type_id) {
      alert('Room number and type are required.');
      return;
    }

    if (this.roomForm.id) {
      // Update
      this.roomService.updateRoom(this.roomForm.id, this.roomForm).subscribe({
        next: () => {
          this.closeRoomModal();
          this.fetchData();
        },
        error: (err) => alert(err.error?.message || 'Update failed.')
      });
    } else {
      // Add
      this.roomService.addRoom(this.roomForm).subscribe({
        next: () => {
          this.closeRoomModal();
          this.fetchData();
        },
        error: (err) => alert(err.error?.message || 'Add failed.')
      });
    }
  }

  deleteRoom(id: number) {
    if (confirm('Are you sure you want to delete this room?')) {
      this.roomService.deleteRoom(id).subscribe({
        next: () => this.fetchData(),
        error: (err) => alert(err.error?.message || 'Delete failed.')
      });
    }
  }

  openTypeModal() {
    this.typeForm = { name: '', base_price: 100, capacity: 2, description: '', amenities: '', images: '' };
    this.showTypeModal.set(true);
  }

  closeTypeModal() {
    this.showTypeModal.set(false);
  }

  saveType() {
    if (!this.typeForm.name || !this.typeForm.base_price) {
      alert('Room category name and price are required.');
      return;
    }

    this.roomService.addRoomType(this.typeForm).subscribe({
      next: () => {
        this.closeTypeModal();
        this.fetchData();
      },
      error: (err) => alert(err.error?.message || 'Add category failed.')
    });
  }
}
