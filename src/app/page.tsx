'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import Dashboard from '@/components/Dashboard';

export default function Home() {
  const [reportData, setReportData] = useState<any | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string>('');

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('apiKey', apiKey);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to analyze report.');
      }

      const data = await response.json();
      setReportData(data);
    } catch (err: any) {
      setError(err.message || 'Something went wrong while analyzing your report. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setReportData(null);
    setError(null);
  };

  return (
    <main className="flex-1 w-full flex flex-col">
      {/* Header */}
      <header className="w-full bg-white shadow-sm py-4 px-6 md:px-12 flex justify-between items-center z-10 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
            +
          </div>
          <h1 className="text-xl font-semibold text-slate-800">ClearHealth Report</h1>
        </div>
        {reportData && (
          <button
            onClick={handleReset}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            Upload New Report
          </button>
        )}
      </header>

      {/* Main Content Area */}
      <div className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8 flex flex-col items-center justify-center">
        {!reportData ? (
          <FileUpload
            onUpload={handleFileUpload}
            isProcessing={isProcessing}
            error={error}
            apiKey={apiKey}
            onApiKeyChange={setApiKey}
          />
        ) : (
          <Dashboard data={reportData} apiKey={apiKey} />
        )}
      </div>
    </main>
  );
}
