export type JobStatus =
  'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';

type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';

export interface JobResult {
  url: string;
  status: UrlStatus;
  httpStatusCode?: number;
  error?: string;
  startedAt?: Date;
  finishedAt?: Date;
  duration?: number;
}

export interface Job {
  id: string;
  jobStatus: JobStatus;
  urls: string[];
  results: JobResult[];
  createdAt: Date;
}

export interface JobStats {
  success: number;
  error: number;
}

export interface JobSummary {
  id: string;
  createdAt: Date;
  status: JobStatus;
  urlsCount: number;
  stats: JobStats;
}

export interface JobDetails {
  id: string;
  status: JobStatus;
  createdAt: Date;
  results: JobResult[];
}
