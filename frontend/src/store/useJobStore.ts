import { create } from 'zustand';
import { cancelJob, createJob, getAllJobs, getJob } from '../api/jobsApi';
import type { JobDetails, JobSummary } from '../types/job';

interface JobState {
  jobs: JobSummary[];
  activeJobId: string | null;
  jobDetails: Record<string, JobDetails>;

  isLoadingJobs: boolean;
  isLoadingDetails: boolean;
  isCreatingJob: boolean;

  error: string | null;

  fetchJobs: () => Promise<void>;
  fetchJobDetails: (jobId: string) => Promise<void>;
  createJob: (urls: string[]) => Promise<string>;
  setActiveJob: (jobId: string) => void;
  cancelJob: (jobId: string) => Promise<void>;
}

let detailAbortController: AbortController | null = null;

function abortPendingDetails() {
  if (detailAbortController) {
    detailAbortController.abort();
  }
  detailAbortController = null;
}

export const useJobStore = create<JobState>((set, get) => ({
  jobs: [],
  activeJobId: null,
  jobDetails: {},
  isLoadingJobs: false,
  isLoadingDetails: false,
  isCreatingJob: false,
  error: null,

  fetchJobs: async () => {
    set({ isLoadingJobs: true, error: null });
    try {
      const jobs = await getAllJobs();
      set({ jobs, isLoadingJobs: false });
    } catch (e) {
      set({
        error:
          e instanceof Error
            ? e.message
            : 'Something went wrong while fetching jobs',
        isLoadingJobs: false,
      });
    }
  },

  fetchJobDetails: async (jobId: string) => {
    abortPendingDetails();
    const controller = new AbortController();
    detailAbortController = controller;

    set({ isLoadingDetails: true, error: null });
    try {
      const jobDetails = await getJob(jobId, controller.signal);
      if (controller.signal.aborted) {
        return;
      }
      set((state) => ({
        jobDetails: { ...state.jobDetails, [jobId]: jobDetails },
        isLoadingDetails: false,
      }));
    } catch (e) {
      if (controller.signal.aborted) {
        return;
      }
      set({
        error:
          e instanceof Error
            ? e.message
            : 'Something went wrong while fetching job details',
        isLoadingDetails: false,
      });
    }
  },

  createJob: async (urls: string[]) => {
    set({ isCreatingJob: true, error: null });
    try {
      const { jobId } = await createJob(urls);
      abortPendingDetails();
      set({ activeJobId: jobId, isCreatingJob: false });
      void get().fetchJobs();
      return jobId;
    } catch (e) {
      set({
        error:
          e instanceof Error
            ? e.message
            : 'Something went wrong while creating job',
        isCreatingJob: false,
      });
      throw e;
    }
  },

  setActiveJob: (jobId: string) => {
    abortPendingDetails();
    set({ activeJobId: jobId });
  },

  cancelJob: async (jobId: string) => {
    set({ error: null });
    try {
      const cancelledJob = await cancelJob(jobId);
      set((state) => ({
        jobDetails: { ...state.jobDetails, [jobId]: cancelledJob },
      }));
      void get().fetchJobs();
    } catch (e) {
      set({
        error:
          e instanceof Error
            ? e.message
            : 'Something went wrong while cancelling job',
      });
    }
  },
}));
