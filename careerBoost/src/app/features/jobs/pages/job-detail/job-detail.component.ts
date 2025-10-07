import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { JobService } from '../../services/job.service';
import { AuthService } from '@core/services/auth.service';
import { SavedJobService } from '../../../job-seeker/services/saved-job.service';
import { Job } from '../../models/job.model';
import { HeaderComponent } from '@shared/components/header/header.component';
import { FooterComponent } from '@shared/components/footer/footer.component';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    HeaderComponent,
    FooterComponent,
    LoadingSpinnerComponent
  ],
  templateUrl: './job-detail.component.html',
  styleUrls: ['./job-detail.component.scss']
})
export class JobDetailComponent implements OnInit {
  job: Job | null = null;
  loading = true;
  isSaved = false;
  savingJob = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private jobService: JobService,
    private authService: AuthService,
    private savedJobService: SavedJobService
  ) {}

  ngOnInit(): void {
    const jobId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadJob(jobId);
    this.checkIfSaved(jobId);
  }

  loadJob(id: number): void {
    this.loading = true;
    this.jobService.getJobById(id).subscribe({
      next: (response) => {
        this.job = response.job;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading job:', err);
        this.loading = false;
        this.router.navigate(['/jobs']);
      }
    });
  }

  checkIfSaved(jobId: number): void {
    if (!this.isJobSeeker) return;
    
    this.savedJobService.checkIfJobSaved(jobId).subscribe({
      next: (response) => {
        this.isSaved = response.isSaved;
      },
      error: () => {
        this.isSaved = false;
      }
    });
  }

  toggleSaveJob(): void {
    if (!this.isAuthenticated) {
      this.router.navigate(['/auth/login'], { 
        queryParams: { returnUrl: this.router.url } 
      });
      return;
    }

    if (!this.job) return;

    this.savingJob = true;

    if (this.isSaved) {
      this.savedJobService.unsaveJob(this.job.id).subscribe({
        next: () => {
          this.isSaved = false;
          this.savingJob = false;
        },
        error: () => {
          this.savingJob = false;
        }
      });
    } else {
      this.savedJobService.saveJob(this.job.id).subscribe({
        next: () => {
          this.isSaved = true;
          this.savingJob = false;
        },
        error: () => {
          this.savingJob = false;
        }
      });
    }
  }

  applyToJob(): void {
    if (!this.isAuthenticated) {
      this.router.navigate(['/auth/login'], { 
        queryParams: { returnUrl: this.router.url } 
      });
      return;
    }

    if (this.job) {
      this.router.navigate(['/applications/apply', this.job.id]);
    }
  }

  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  get isJobSeeker(): boolean {
    return this.authService.hasRole(['job_seeker']);
  }

  get isEmployer(): boolean {
    return this.authService.hasRole(['employer']);
  }

  get canEdit(): boolean {
    return this.isEmployer && this.job?.employer_id === this.authService.currentUserValue?.id;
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