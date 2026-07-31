import { useState } from 'react';
import UploadForm from './components/UploadForm';
import MatchResults from './components/MatchResults';

export default function App() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async (file, jobDescription) => {
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('candidateResume', file);
    formData.append('jobDescription', jobDescription);

    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'An error occurred');
      }

      setResults({ ...data, jobDescription });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setError(null);
  };

  if (results) {
    return <MatchResults results={results} onReset={handleReset} />;
  }

  return <UploadForm onAnalyze={handleAnalyze} loading={loading} error={error} />;
}
