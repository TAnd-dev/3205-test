import { useEffect, useState } from 'react';
import { useJobStore } from '../store/useJobStore';

const NOT_PROCESSED_STATUSES = new Set(['pending', 'in_progress']);
const INTERAVL_TIME = 1000;

export function JobDetails() {
  const [isCanceling, setIsCanceling] = useState(false);

  const activeJobId = useJobStore((state) => state.activeJobId);
  const jobDetails = useJobStore(
    (state) => state.jobDetails[activeJobId ?? ''],
  );
  const isLoadingDetails = useJobStore((state) => state.isLoadingDetails);
  const fetchJobDetails = useJobStore((state) => state.fetchJobDetails);
  const cancelJob = useJobStore((state) => state.cancelJob);
  const error = useJobStore((state) => state.error);

  useEffect(() => {
    if (activeJobId) {
      fetchJobDetails(activeJobId);
    }
  }, [activeJobId, fetchJobDetails]);

  useEffect(() => {
    if (
      !activeJobId ||
      !jobDetails ||
      !NOT_PROCESSED_STATUSES.has(jobDetails.status)
    ) {
      return;
    }

    const interval = setInterval(() => {
      fetchJobDetails(activeJobId);
    }, INTERAVL_TIME);

    return () => clearInterval(interval);
  }, [activeJobId, fetchJobDetails, jobDetails]);

  if (!activeJobId) {
    return <p style={{ marginTop: '2rem' }}>Choose a job from the list</p>;
  }

  if (!jobDetails) {
    return <p>{isLoadingDetails ? 'Loading...' : 'Job not found'}</p>;
  }

  const total = jobDetails.results.length;
  const processed = jobDetails.results.filter(
    (r) => !NOT_PROCESSED_STATUSES.has(r.status),
  ).length;

  const canCancel = NOT_PROCESSED_STATUSES.has(jobDetails.status);

  const handleCancel = async () => {
    setIsCanceling(true);
    try {
      await cancelJob(activeJobId);
    } finally {
      setIsCanceling(false);
    }
  };

  return (
    <section style={{ marginTop: '2rem' }}>
      <h2>Job id: {activeJobId}</h2>
      <p>
        Status: {jobDetails.status} ({processed}/{total})
      </p>
      <button onClick={handleCancel} disabled={!canCancel || isCanceling}>
        {isCanceling ? 'Отмена...' : 'Отменить задание'}
      </button>

      {error && <p>{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Url</th>
            <th>Status</th>
            <th>HTTP</th>
            <th>Error</th>
          </tr>
        </thead>
        <tbody>
          {jobDetails.results.map((r, i) => (
            <tr key={`${r.url}-${i}`}>
              <th>{r.url}</th>
              <th>{r.status}</th>
              <th>{r.httpStatusCode ?? '-'}</th>
              <th>{r.error ?? '-'}</th>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
