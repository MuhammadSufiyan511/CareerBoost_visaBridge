export interface Application {
  id: number;
  job_id: number;
  applicant_id: number;
  status: 'pending' | 'reviewed' | 'interview' | 'accepted' | 'rejected';
  cover_letter?: string;
  resume_url?: string;
  answers?: any;
  notes?: string;
  applied_at: string;
  updated_at: string;
  // Joined fields
  job_title?: string;
  job_location?: string;
  job_type?: string;
  is_remote?: boolean;
  company_name?: string;
  company_logo?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  applicant_title?: string;
  bio?: string;
  skills?: string[];
  experience_years?: number;
  linkedin_url?: string;
}

export interface ApplicationListResponse {
  applications: Application[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalApplications: number;
    limit: number;
  };
}