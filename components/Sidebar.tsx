'use client';

import { useState, useEffect } from 'react';

interface SidebarProps {
  onUploadSuccess: (fileName: string) => void;
  onFileSelect: (fileName: string | null) => void;
  selectedFile: string | null;
}

export default function Sidebar({ onUploadSuccess, onFileSelect, selectedFile }: SidebarProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [error, setError] = useState<string>('');

  // Load files from localStorage on mount, then sync with server
  useEffect(() => {
    const stored = localStorage.getItem('uploadedFiles');
    if (stored) {
      try {
        const files = JSON.parse(stored);
        setUploadedFiles(files);
      } catch (err) {
        console.error('Error loading from localStorage:', err);
      }
    }
    fetchUploadedFiles();
  }, []);

  const fetchUploadedFiles = async () => {
    try {
      const response = await fetch('/api/documents');
      const data = await response.json();
      if (response.ok && data.files) {
        setUploadedFiles(data.files);
        // Save to localStorage whenever we get updated list from server
        localStorage.setItem('uploadedFiles', JSON.stringify(data.files));
      }
    } catch (err) {
      console.error('Error fetching files:', err);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      const updatedFiles = [...uploadedFiles, data.fileName];
      setUploadedFiles(updatedFiles);
      // Save to localStorage after successful upload
      localStorage.setItem('uploadedFiles', JSON.stringify(updatedFiles));
      onUploadSuccess(data.fileName);

      // Reset input
      e.target.value = '';
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileName: string) => {
    try {
      const response = await fetch('/api/documents', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete file');
      }

      const updatedFiles = uploadedFiles.filter(f => f !== fileName);
      setUploadedFiles(updatedFiles);
      // Update localStorage after deletion
      localStorage.setItem('uploadedFiles', JSON.stringify(updatedFiles));
      if (selectedFile === fileName) {
        onFileSelect(null);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="w-80 bg-gray-900 border-r border-gray-700 flex flex-col">
      <div className="p-6 border-b border-gray-700 h-[156px]">
        <h2 className="text-xl font-bold text-white mb-4">Research Papers</h2>

        <label className="block">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
            id="file-upload"
          />
          <div className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg text-center font-medium transition-colors">
            {uploading ? 'Uploading...' : '+ Upload PDF'}
          </div>
        </label>

        {error && (
          <div className="mt-3 p-3 bg-red-500/10 border border-red-500 rounded text-red-400 text-sm">
            {error}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-400">
            Uploaded Papers ({uploadedFiles.length})
          </h3>
          {selectedFile && (
            <button
              onClick={() => onFileSelect(null)}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              Search All
            </button>
          )}
        </div>

        {uploadedFiles.length === 0 ? (
          <p className="text-gray-500 text-sm">No papers uploaded yet</p>
        ) : (
          <div className="space-y-2">
            {uploadedFiles.map((fileName, idx) => (
              <div
                key={idx}
                onClick={() => onFileSelect(selectedFile === fileName ? null : fileName)}
                className={`bg-gray-800 p-3 rounded-lg border transition-all cursor-pointer ${
                  selectedFile === fileName
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="flex items-start gap-2">
                  <svg
                    className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                      selectedFile === fileName ? 'text-blue-400' : 'text-red-400'
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{fileName}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {selectedFile === fileName ? 'Selected for search' : 'PDF Document'}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFile(fileName);
                    }}
                    className="text-gray-400 hover:text-red-400 transition-colors"
                    title="Delete document"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
