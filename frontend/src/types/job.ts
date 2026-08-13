type JobStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'failed';

type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';

export interface JobResult {
  url: string;
  status: UrlStatus;
  httpStatusCode?: number;
  error?: string;
  startedAt?: string;
  finishedAt?: string;
  duration?: number;
}

export interface JobStats {
  success: number;
  error: number;
}

export interface JobSummary {
  id: string;
  createdAt: string;
  status: JobStatus;
  urlsCount: number;
  stats: JobStats;
}

export interface JobDetails {
  id: string;
  status: JobStatus;
  createdAt: string;
  results: JobResult[];
}
