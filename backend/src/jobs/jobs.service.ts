import { Injectable, Logger } from '@nestjs/common';
import {
  JobStatus,
  Job,
  JobDetails,
  JobSummary,
} from './interfaces/job.interface';
import { randomUUID } from 'crypto';

const CONCURRENCY_PER_JOB = 5;
const DELAY_MIN_MS = 0;
const DELAY_MAX_MS = 10_000;

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);
  private readonly jobs = new Map<string, Job>();

  createJob(urls: string[]): Job {
    const now = new Date();
    const job: Job = {
      id: randomUUID(),
      jobStatus: 'pending',
      urls,
      results: urls.map((url) => ({ url, status: 'pending' })),
      createdAt: now,
    };

    this.jobs.set(job.id, job);

    void this.processJob(job.id).catch((err) =>
      this.logger.error(`Job ${job.id} failed`, err),
    );
    return job;
  }

  findAll(): JobSummary[] {
    return Array.from(this.jobs.values()).map((job) => ({
      id: job.id,
      createdAt: job.createdAt,
      status: job.jobStatus,
      urlsCount: job.urls.length,
      stats: {
        success: job.results.filter((r) => r.status === 'success').length,
        error: job.results.filter((r) => r.status === 'error').length,
      },
    }));
  }

  findOne(id: string): JobDetails | undefined {
    const job = this.jobs.get(id);
    if (!job) {
      return undefined;
    }
    return {
      id: job.id,
      status: job.jobStatus,
      createdAt: job.createdAt,
      results: job.results,
    };
  }

  cancel(id: string): JobDetails | undefined {
    const job = this.jobs.get(id);
    if (!job) {
      return undefined;
    }
    const currentStatus = job.jobStatus;
    if (
      currentStatus !== 'cancelled' &&
      currentStatus !== 'completed' &&
      currentStatus !== 'failed'
    ) {
      job.jobStatus = 'cancelled';
      for (const res of job.results) {
        if (res.status === 'pending') {
          res.status = 'cancelled';
        }
      }
    }
    return {
      id: job.id,
      status: job.jobStatus,
      createdAt: job.createdAt,
      results: job.results,
    };
  }

  private async processJob(jobId: string) {
    const job = this.jobs.get(jobId);
    if (!job) {
      return;
    }
    job.jobStatus = 'in_progress';

    const indexes = job.urls.map((_, i) => i);

    await this.limitRequestsConcurrency(
      indexes,
      CONCURRENCY_PER_JOB,
      async (index) => await this.processUrl(job, index),
    );

    if ((job.jobStatus as JobStatus) !== 'cancelled') {
      job.jobStatus = job.results.some((r) => r.status === 'error')
        ? 'failed'
        : 'completed';
    }
  }

  private async limitRequestsConcurrency(
    indexes: number[],
    limit: number,
    worker: (i: number) => Promise<void>,
  ) {
    let index = 0;

    async function runOne() {
      while (index < indexes.length) {
        const current = index++;
        await worker(indexes[current]);
      }
    }
    await Promise.all(Array.from({ length: limit }, runOne));
  }

  private async processUrl(job: Job, index: number) {
    const result = job.results[index];
    if (!result || result.status === 'cancelled') {
      return;
    }
    result.status = 'in_progress';
    const startedAt = new Date();
    result.startedAt = startedAt;
    try {
      const response = await fetch(result.url, { method: 'HEAD' });
      console.log(response);
      await this.randomDelay();
      const finishedAt = new Date();
      result.status = response.ok ? 'success' : 'error';
      result.error = response.ok ? undefined : response.statusText;
      result.httpStatusCode = response.status;
      result.finishedAt = finishedAt;
      result.duration = finishedAt.getTime() - startedAt.getTime();
    } catch (e) {
      await this.randomDelay();
      const finishedAt = new Date();
      result.status = 'error';
      result.error = e instanceof Error ? e.message : 'Unknown error';
      result.finishedAt = finishedAt;
      result.duration = finishedAt.getTime() - startedAt.getTime();
    }
  }
  private async randomDelay(): Promise<void> {
    const ms =
      DELAY_MIN_MS + Math.floor(Math.random() * (DELAY_MAX_MS - DELAY_MIN_MS));
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
