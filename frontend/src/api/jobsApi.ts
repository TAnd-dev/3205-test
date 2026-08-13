import type { JobDetails, JobSummary } from '../types/job';

const BASE_URL = '/api/jobs';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!response.ok) {
    throw new Error(response.statusText);
  }
  return await response.json();
}

export async function createJob(urls: string[]): Promise<{ jobId: string }> {
  return await request(BASE_URL, {
    method: 'POST',
    body: JSON.stringify({ urls }),
  });
}

export async function getAllJobs(): Promise<JobSummary[]> {
  return await request(BASE_URL);
}

export async function getJob(
  id: string,
  signal?: AbortSignal,
): Promise<JobDetails> {
  return await request(`${BASE_URL}/${id}`, {
    signal,
  });
}

export async function cancelJob(id: string): Promise<JobDetails> {
  return await request(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  });
}
