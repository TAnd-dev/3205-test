import './App.css';
import { CreateJobForm } from './components/CreateJobForm';
import { JobDetails } from './components/JobDetails';
import { JobList } from './components/JobList';

function App() {
  return (
    <>
      <CreateJobForm />
      <JobList />
      <JobDetails />
    </>
  );
}

export default App;
