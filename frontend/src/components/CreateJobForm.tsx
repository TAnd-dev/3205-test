import { useState } from 'react';
import { useJobStore } from '../store/useJobStore';

function parseUrlsString(urls: string): string[] {
  return urls
    .split('\n')
    .map((url) => url.trim())
    .filter((url) => url !== '');
}

export function CreateJobForm() {
  const [urlsString, setUrlsString] = useState('');
  const [error, setError] = useState<string | null>(null);

  const createJob = useJobStore((state) => state.createJob);
  const isCreatingJob = useJobStore((state) => state.isCreatingJob);
  const storeError = useJobStore((state) => state.error);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const urls = parseUrlsString(urlsString);
    if (urls.length === 0) {
      setError('Urls should not be empty');
      return;
    }
    setError(null);

    try {
      await createJob(urls);
      setUrlsString('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const displayError = error ?? storeError;

  return (
    <form onSubmit={handleSubmit}>
      <p>
        <label htmlFor="urls">Urls to check - each on a new line</label>
      </p>
      <textarea
        name="urls"
        id="urls"
        value={urlsString}
        onChange={(e) => setUrlsString(e.target.value)}
      />
      {displayError && <p>{displayError}</p>}
      <button type="submit">
        {isCreatingJob ? 'Загрузка...' : 'Запустить проверку'}
      </button>
    </form>
  );
}
