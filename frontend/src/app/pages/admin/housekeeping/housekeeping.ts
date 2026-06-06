import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HousekeepingService } from '../../../core/services/housekeeping.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-housekeeping',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './housekeeping.html',
  styleUrl: './housekeeping.css'
})
export class AdminHousekeepingComponent {
  housekeepingService = inject(HousekeepingService);
  private http = inject(HttpClient);

  // States
  tasks = signal<any[]>([]);
  cleaners = signal<any[]>([]);
  loading = signal(false);

  // Inspection states
  selectedTask = signal<any | null>(null);
  inspectionStatus = signal('Passed');
  inspectionNotes = signal('');

  constructor() {
    this.fetchData();
  }

  fetchData() {
    this.loading.set(true);
    
    // Fetch cleaning logs
    this.housekeepingService.getTasks().subscribe({
      next: (data) => this.tasks.set(data),
      error: (err) => console.error(err)
    });

    // Fetch cleaners list from staff API
    this.http.get<any[]>('http://localhost:5000/api/staff?role=housekeeping').subscribe({
      next: (data) => {
        this.cleaners.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  assignCleaner(taskId: number, staffIdStr: string) {
    if (!staffIdStr) return;
    const staffId = parseInt(staffIdStr);
    this.housekeepingService.assignTask(taskId, staffId).subscribe({
      next: () => this.fetchData(),
      error: (err) => alert(err.error?.message || 'Assignment failed.')
    });
  }

  updateCleaning(taskId: number, status: string) {
    this.housekeepingService.updateStatus(taskId, status, 'Cleaning status update.').subscribe({
      next: () => this.fetchData(),
      error: (err) => alert(err.error?.message || 'Update failed.')
    });
  }

  openInspection(task: any) {
    this.selectedTask.set(task);
    this.inspectionStatus.set('Passed');
    this.inspectionNotes.set('');
  }

  closeInspection() {
    this.selectedTask.set(null);
  }

  submitInspection() {
    if (!this.selectedTask()) return;
    
    this.housekeepingService.submitInspection(
      this.selectedTask().id,
      this.inspectionStatus(),
      this.inspectionNotes()
    ).subscribe({
      next: () => {
        this.closeInspection();
        this.fetchData();
      },
      error: (err) => alert(err.error?.message || 'Inspection failed.')
    });
  }
}
