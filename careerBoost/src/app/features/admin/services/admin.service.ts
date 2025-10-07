import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environment/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly API_URL = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.API_URL}/dashboard`);
  }

  getAllUsers(filters: {
    role?: string;
    search?: string;
    page?: number;
    limit?: number;
    isActive?: boolean;
  } = {}): Observable<any> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof typeof filters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get(`${this.API_URL}/users`, { params });
  }

  toggleUserStatus(userId: number): Observable<any> {
    return this.http.put(`${this.API_URL}/users/${userId}/toggle-status`, {});
  }

  deleteUser(userId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/users/${userId}`);
  }

  getAllJobs(filters: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}): Observable<any> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof typeof filters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get(`${this.API_URL}/jobs`, { params });
  }

  deleteJob(jobId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/jobs/${jobId}`);
  }

  getAllApplications(filters: {
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Observable<any> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof typeof filters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get(`${this.API_URL}/applications`, { params });
  }
}