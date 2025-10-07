import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-jobs-management',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="jobs-management">
      <h1>Jobs Management</h1>
      <div class="filters">
        <input type="text" placeholder="Search jobs..." class="search-input">
        <select class="filter-select">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="closed">Closed</option>
        </select>
      </div>
      <div class="jobs-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Job Title</th>
              <th>Company</th>
              <th>Posted Date</th>
              <th>Status</th>
              <th>Applications</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let job of jobs">
              <td>{{ job.id }}</td>
              <td>{{ job.title }}</td>
              <td>{{ job.company }}</td>
              <td>{{ job.postedDate }}</td>
              <td>
                <span [class]="'status-badge ' + job.status">{{ job.status }}</span>
              </td>
              <td>{{ job.applications }}</td>
              <td>
                <button class="btn-action">View</button>
                <button class="btn-action">Approve</button>
                <button class="btn-action danger">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .jobs-management {
      padding: 2rem;
    }
    .filters {
      display: flex;
      gap: 1rem;
      margin: 1.5rem 0;
    }
    .search-input, .filter-select {
      padding: 0.5rem 1rem;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    .search-input {
      flex: 1;
      max-width: 400px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    th, td {
      padding: 1rem;
      text-align: left;
      border-bottom: 1px solid #eee;
    }
    th {
      background: #f8f9fa;
      font-weight: 600;
    }
    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
    }
    .status-badge.active {
      background: #d4edda;
      color: #155724;
    }
    .status-badge.pending {
      background: #fff3cd;
      color: #856404;
    }
    .status-badge.closed {
      background: #d1ecf1;
      color: #0c5460;
    }
    .btn-action {
      padding: 0.35rem 0.75rem;
      margin-right: 0.5rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      background: #007bff;
      color: white;
      font-size: 0.85rem;
    }
    .btn-action.danger {
      background: #dc3545;
    }
  `]
})
export class JobsManagementComponent {
  jobs = [
    { id: 1, title: 'Software Engineer', company: 'Tech Corp', postedDate: '2025-10-01', status: 'active', applications: 25 },
    { id: 2, title: 'Marketing Manager', company: 'Marketing Co', postedDate: '2025-10-03', status: 'pending', applications: 10 }
  ];
}