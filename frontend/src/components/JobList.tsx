import { useEffect } from 'react';
import { useJobStore } from '../store/useJobStore';

export function JobList() {
  const fetchJobs = useJobStore((state) => state.fetchJobs);
  const isLoadingJobs = useJobStore((state) => state.isLoadingJobs);
  const error = useJobStore((state) => state.error);
  const jobs = useJobStore((state) => state.jobs);
  const activeJobId = useJobStore((state) => state.activeJobId);
  const setActiveJob = useJobStore((state) => state.setActiveJob);

  useEffect(() => {
    void fetchJobs();
  }, [fetchJobs]);

  return (
    <section style={{ marginTop: '2rem' }}>
      <div>
        <h2>Job List</h2>
        <button onClick={fetchJobs} disabled={isLoadingJobs}>
          {isLoadingJobs ? 'Загрузка...' : 'Обновить'}
        </button>
      </div>
      {error && <p>{error}</p>}
      {jobs.length === 0 && !isLoadingJobs ? (
        <p>No jobs found</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Status</th>
              <th>Urls Count</th>
              <th>Success</th>
              <th>Error</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => {
              const isActive = job.id === activeJobId;
              return (
                <tr
                  key={job.id}
                  onClick={() => setActiveJob(job.id)}
                  style={{
                    cursor: 'pointer',
                    background: isActive ? '#aa3bff' : '',
                  }}
                >
                  <td>{job.id}</td>
                  <td>{job.status}</td>
                  <td>{job.urlsCount}</td>
                  <td>{job.stats.success}</td>
                  <td>{job.stats.error}</td>
                  <td>{job.createdAt}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
