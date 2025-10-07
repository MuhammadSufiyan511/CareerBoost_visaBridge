import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';
import { Job, JobFilters, JobListResponse } from '../models/job.model';

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private readonly API_URL = `${environment.apiUrl}/jobs`;

  constructor(private http: HttpClient) {}

  getAllJobs(filters: JobFilters = {}): Observable<JobListResponse> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof JobFilters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<JobListResponse>(this.API_URL, { params });
  }

  getJobById(id: number): Observable<{ job: Job }> {
    return this.http.get<{ job: Job }>(`${this.API_URL}/${id}`);
  }

  createJob(jobData: Partial<Job>): Observable<{ message: string; job: Job }> {
    return this.http.post<{ message: string; job: Job }>(this.API_URL, jobData);
  }

  updateJob(id: number, jobData: Partial<Job>): Observable<{ message: string; job: Job }> {
    return this.http.put<{ message: string; job: Job }>(`${this.API_URL}/${id}`, jobData);
  }

  deleteJob(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/${id}`);
  }

  getMyJobs(filters: { status?: string; page?: number; limit?: number } = {}): Observable<JobListResponse> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof typeof filters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<JobListResponse>(`${this.API_URL}/my-jobs`, { params });
  }
}