import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-staff',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './staff.html',
  styleUrl: './staff.css'
})
export class AdminStaffComponent {
  private http = inject(HttpClient);

  // States
  staffList = signal<any[]>([]);
  loading = signal(false);

  // Modal / Form States
  showStaffModal = signal(false);
  modalTitle = signal('Add Staff Account');
  
  staffForm = {
    id: null as number | null,
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'housekeeping' as 'receptionist' | 'housekeeping' | 'manager' | 'security',
    shift_start: '09:00:00',
    shift_end: '17:00:00',
    status: 'active'
  };

  constructor() {
    this.fetchData();
  }

  fetchData() {
    this.loading.set(true);
    this.http.get<any[]>('http://localhost:5000/api/staff').subscribe({
      next: (data) => {
        this.staffList.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  openAddStaff() {
    this.modalTitle.set('Add Staff Account');
    this.staffForm = {
      id: null,
      username: '',
      email: '',
      password: '',
      first_name: '',
      last_name: '',
      role: 'housekeeping',
      shift_start: '09:00:00',
      shift_end: '17:00:00',
      status: 'active'
    };
    this.showStaffModal.set(true);
  }

  openEditStaff(staff: any) {
    this.modalTitle.set('Edit Shift ' + staff.first_name);
    this.staffForm = {
      id: staff.id,
      username: staff.username,
      email: staff.email,
      password: '', // Password is not edit-exposed directly
      first_name: staff.first_name,
      last_name: staff.last_name,
      role: staff.role,
      shift_start: staff.shift_start || '09:00:00',
      shift_end: staff.shift_end || '17:00:00',
      status: staff.status
    };
    this.showStaffModal.set(true);
  }

  closeStaffModal() {
    this.showStaffModal.set(false);
  }

  saveStaff() {
    const { first_name, last_name, role } = this.staffForm;
    if (!first_name || !last_name || !role) {
      alert('First name, last name, and role are required.');
      return;
    }

    if (this.staffForm.id) {
      // Update Shift info
      this.http.put(`http://localhost:5000/api/staff/${this.staffForm.id}`, this.staffForm).subscribe({
        next: () => {
          this.closeStaffModal();
          this.fetchData();
        },
        error: (err) => alert(err.error?.message || 'Update failed.')
      });
    } else {
      // Add brand new staff login
      if (!this.staffForm.username || !this.staffForm.email) {
        alert('Login credentials (username, email) are required for new accounts.');
        return;
      }

      this.http.post('http://localhost:5000/api/staff', this.staffForm).subscribe({
        next: () => {
          this.closeStaffModal();
          this.fetchData();
        },
        error: (err) => alert(err.error?.message || 'Add staff failed.')
      });
    }
  }

  deleteStaff(id: number) {
    if (confirm('Are you sure you want to delete this staff member? Cascade delete will remove their user login.')) {
      this.http.delete(`http://localhost:5000/api/staff/${id}`).subscribe({
        next: () => this.fetchData(),
        error: (err) => alert(err.error?.message || 'Delete failed.')
      });
    }
  }
}
