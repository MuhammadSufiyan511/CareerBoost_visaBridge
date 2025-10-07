import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { JobService } from '../../services/job.service';
import { Job, JobFilters } from '../../models/job.model';
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    HeaderComponent,
    FooterComponent,
    PaginationComponent,
    LoadingSpinnerComponent
  ],
  templateUrl: './job-list.component.html',
  styleUrls: ['./job-list.component.scss']
})
export class JobListComponent implements OnInit {
  jobs: Job[] = [];
  loading = false;
  filterForm: FormGroup;
  
  pagination = {
    currentPage: 1,
    totalPages: 1,
    totalJobs: 0,
    limit: 10
  };

  jobTypes = [
    { value: '', label: 'All Types' },
    { value: 'full_time', label: 'Full Time' },
    { value: 'part_time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'freelance', label: 'Freelance' }
  ];

  constructor(
    private jobService: JobService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      location: [''],
      jobType: [''],
      isRemote: [false]
    });
  }

  ngOnInit(): void {
    this.loadJobs();
    
    // Subscribe to form changes with debounce
    this.filterForm.valueChanges.subscribe(() => {
      this.pagination.currentPage = 1;
      this.loadJobs();
    });
  }

  loadJobs(): void {
    this.loading = true;
    
    const filters: JobFilters = {
      page: this.pagination.currentPage,
      limit: this.pagination.limit,
      ...this.filterForm.value
    };

    // Remove empty values
    Object.keys(filters).forEach(key => {
      if (filters[key as keyof JobFilters] === '' || filters[key as keyof JobFilters] === null) {
        delete filters[key as keyof JobFilters];
      }
    });

    this.jobService.getAllJobs(filters).subscribe({
      next: (response) => {
        this.jobs = response.jobs;
        this.pagination = response.pagination;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading jobs:', err);
        this.loading = false;
      }
    });
  }

  onPageChange(page: number): void {
    this.pagination.currentPage = page;
    this.loadJobs();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  clearFilters(): void {
    this.filterForm.reset({
      search: '',
      location: '',
      jobType: '',
      isRemote: false
    });
  }

  getJobTypeLabel(type: string): string {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  formatSalary(min?: number, max?: number, currency?: string): string {
    if (!min && !max) return 'Salary not specified';
    const curr = currency || 'USD';
    if (min && max) {
      return `${curr} ${min.toLocaleString()} - ${max.toLocaleString()}`;
    }
    if (min) return `${curr} ${min.toLocaleString()}+`;
    if (max) return `Up to ${curr} ${max.toLocaleString()}`;
    return '';
  }

  getTimeAgo(date: string): string {
    const now = new Date();
    const posted = new Date(date);
    const diffMs = now.getTime() - posted.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  }
}