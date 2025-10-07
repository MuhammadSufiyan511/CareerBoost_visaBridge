import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';
import { Application, ApplicationListResponse } from '../models/application.model';

@Injectable({
  providedIn: 'root'
})
export class ApplicationService {
  private readonly API_URL = `${environment.apiUrl}/applications`;

  constructor(private http: HttpClient) {}

  applyToJob(jobId: number, data: {
    coverLetter?: string;
    resumeUrl?: string;
    answers?: any;
  }): Observable<{ message: string; application: Application }> {
    return this.http.post<{ message: string; application: Application }>(
      `${this.API_URL}/apply/${jobId}`,
      data
    );
  }

  getMyApplications(filters: {
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Observable<ApplicationListResponse> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof typeof filters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<ApplicationListResponse>(`${this.API_URL}/my-applications`, { params });
  }

  getJobApplications(jobId: number, filters: {
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Observable<ApplicationListResponse> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof typeof filters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<ApplicationListResponse>(`${this.API_URL}/job/${jobId}`, { params });
  }

  getApplicationById(id: number): Observable<{ application: Application }> {
    return this.http.get<{ application: Application }>(`${this.API_URL}/${id}`);
  }

  updateApplicationStatus(id: number, data: {
    status: string;
    notes?: string;
  }): Observable<{ message: string; application: Application }> {
    return this.http.put<{ message: string; application: Application }>(
      `${this.API_URL}/${id}/status`,
      data
    );
  }

  withdrawApplication(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/${id}`);
  }
}