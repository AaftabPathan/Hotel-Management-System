import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportService } from '../../../core/services/report.service';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class AdminReportsComponent {
  reportService = inject(ReportService);

  // States
  activeTab = signal<'revenue' | 'occupancy' | 'staff'>('revenue');
  loading = signal(false);

  // Report compilations
  revenueData = signal<any | null>(null);
  occupancyData = signal<any | null>(null);
  staffData = signal<any[]>([]);

  constructor() {
    this.loadRevenueReport();
  }

  switchTab(tab: 'revenue' | 'occupancy' | 'staff') {
    this.activeTab.set(tab);
    if (tab === 'revenue') this.loadRevenueReport();
    else if (tab === 'occupancy') this.loadOccupancyReport();
    else if (tab === 'staff') this.loadStaffReport();
  }

  loadRevenueReport() {
    this.loading.set(true);
    this.reportService.getRevenue().subscribe({
      next: (data) => {
        this.revenueData.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  loadOccupancyReport() {
    this.loading.set(true);
    this.reportService.getOccupancy().subscribe({
      next: (data) => {
        this.occupancyData.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  loadStaffReport() {
    this.loading.set(true);
    this.reportService.getStaffPerformance().subscribe({
      next: (data) => {
        this.staffData.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  printReport() {
    window.print();
  }

  exportExcel() {
    alert('Exporting data as CSV/Excel stylesheet document details...');
    // Real export script: formats data as csv string and triggers client download link
    let csvContent = "data:text/csv;charset=utf-8,";
    if (this.activeTab() === 'revenue') {
      csvContent += "Month,Revenue\n";
      this.revenueData()?.monthly.forEach((r: any) => {
        csvContent += `${r.month},${r.revenue}\n`;
      });
    } else if (this.activeTab() === 'staff') {
      csvContent += "Staff Name,Role,Total Tasks,Completed,Passed Inspections\n";
      this.staffData().forEach((s: any) => {
        csvContent += `"${s.first_name} ${s.last_name}",${s.role},${s.total_tasks},${s.completed_tasks},${s.passed_inspections}\n`;
      });
    } else {
      csvContent += "Occupancy Metric,Value\n";
      csvContent += `Total Rooms,${this.occupancyData()?.totalRooms}\n`;
      csvContent += `Occupied Rooms,${this.occupancyData()?.occupiedRooms}\n`;
      csvContent += `Occupancy Rate,${this.occupancyData()?.occupancyRate}%\n`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `hotel_${this.activeTab()}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
