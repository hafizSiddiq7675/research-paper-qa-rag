'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import SearchBar from '@/components/SearchBar';
import Results from '@/components/Results';

interface QueryResult {
  answer: string;
  sources: Array<{ fileName: string; chunkIndex: number }>;
  relevantChunks: Array<{ text: string; fileName: string }>;
  query: string;
}

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [error, setError] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  const handleUploadSuccess = (fileName: string) => {
    console.log('File uploaded:', fileName);
    // Could add a toast notification here
  };

  const handleFileSelect = (fileName: string | null) => {
    setSelectedFile(fileName);
    setResult(null); // Clear previous results when changing filter
  };

  const handleSearch = async (query: string) => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          filterFileName: selectedFile
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Query failed');
      }

      setResult({
        ...data,
        query,
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-950">
      <Sidebar
        onUploadSuccess={handleUploadSuccess}
        onFileSelect={handleFileSelect}
        selectedFile={selectedFile}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="border-b border-gray-700 bg-gray-900 p-6 h-[156px]">
          <h1 className="text-xl font-bold text-white mb-4">
            Research Paper Q&A
          </h1>
          <SearchBar onSearch={handleSearch} loading={loading} />
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="max-w-4xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500 rounded-lg text-red-400">
              {error}
            </div>
          )}

          {result && (
            <div className="max-w-4xl mx-auto">
              <Results
                answer={result.answer}
                sources={result.sources}
                relevantChunks={result.relevantChunks}
                query={result.query}
              />
            </div>
          )}

          {!result && !error && !loading && (
            <div className="max-w-4xl mx-auto text-center py-20">
              <svg
                className="w-20 h-20 mx-auto text-gray-700 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h2 className="text-2xl font-semibold text-gray-400 mb-2">
                Upload papers and start asking questions
              </h2>
              <p className="text-gray-500">
                Upload your research papers in the sidebar and use the search bar to ask questions
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
