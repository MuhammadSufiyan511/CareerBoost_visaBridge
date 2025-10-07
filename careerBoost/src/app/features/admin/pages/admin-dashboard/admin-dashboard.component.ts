import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="admin-dashboard">
      <h1>Admin Dashboard</h1>
      <div class="dashboard-stats">
        <div class="stat-card">
          <h3>Total Users</h3>
          <p class="stat-number">{{ totalUsers }}</p>
        </div>
        <div class="stat-card">
          <h3>Total Jobs</h3>
          <p class="stat-number">{{ totalJobs }}</p>
        </div>
        <div class="stat-card">
          <h3>Active Employers</h3>
          <p class="stat-number">{{ activeEmployers }}</p>
        </div>
        <div class="stat-card">
          <h3>Job Seekers</h3>
          <p class="stat-number">{{ jobSeekers }}</p>
        </div>
      </div>
      <div class="recent-activity">
        <h2>Recent Activity</h2>
        <p>Dashboard content goes here...</p>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      padding: 2rem;
    }
    .dashboard-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin: 2rem 0;
    }
    .stat-card {
      background: #f8f9fa;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .stat-card h3 {
      margin: 0 0 0.5rem 0;
      color: #666;
      font-size: 0.9rem;
      text-transform: uppercase;
    }
    .stat-number {
      font-size: 2rem;
      font-weight: bold;
      color: #333;
      margin: 0;
    }
    .recent-activity {
      margin-top: 2rem;
    }
  `]
})
export class AdminDashboardComponent {
  totalUsers = 0;
  totalJobs = 0;
  activeEmployers = 0;
  jobSeekers = 0;
}