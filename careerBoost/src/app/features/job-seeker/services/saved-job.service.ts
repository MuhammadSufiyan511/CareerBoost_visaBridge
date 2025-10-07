import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';
import { Job, JobListResponse } from '../../jobs/models/job.model';

@Injectable({
  providedIn: 'root'
})
export class SavedJobService {
  private readonly API_URL = `${environment.apiUrl}/saved-jobs`;

  constructor(private http: HttpClient) {}

  saveJob(jobId: number): Observable<{ message: string; savedJob: any }> {
    return this.http.post<{ message: string; savedJob: any }>(this.API_URL, { jobId });
  }

  getSavedJobs(filters: {
    page?: number;
    limit?: number;
  } = {}): Observable<{ savedJobs: any[]; pagination: any }> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof typeof filters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<{ savedJobs: any[]; pagination: any }>(this.API_URL, { params });
  }

  unsaveJob(jobId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/${jobId}`);
  }

  checkIfJobSaved(jobId: number): Observable<{ isSaved: boolean }> {
    return this.http.get<{ isSaved: boolean }>(`${this.API_URL}/check/${jobId}`);
  }
}