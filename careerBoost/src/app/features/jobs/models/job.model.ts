export interface Job {
  id: number;
  employer_id: number;
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  job_type: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
  status: 'active' | 'closed' | 'draft';
  location: string;
  is_remote: boolean;
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
  experience_level?: string;
  skills_required?: string[];
  benefits?: string;
  application_deadline?: string;
  positions_available?: number;
  views_count: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  employer_name?: string;
  company_name?: string;
  company_logo?: string;
  applications_count?: number;
}

export interface JobFilters {
  page?: number;
  limit?: number;
  search?: string;
  location?: string;
  jobType?: string;
  isRemote?: boolean;
  experienceLevel?: string;
  salaryMin?: number;
  salaryMax?: number;
}

export interface JobListResponse {
  jobs: Job[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalJobs: number;
    limit: number;
  };
}