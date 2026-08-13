import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/job.dto';
import type { JobDetails, JobSummary } from './interfaces/job.interface';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  createJob(@Body() dto: CreateJobDto): { jobId: string } {
    const job = this.jobsService.createJob(dto.urls);
    return { jobId: job.id };
  }

  @Get()
  findAll(): JobSummary[] {
    return this.jobsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): JobDetails {
    const job = this.jobsService.findOne(id);
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return job;
  }

  @Delete(':id')
  cancel(@Param('id') id: string) {
    const job = this.jobsService.cancel(id);
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return job;
  }
}
