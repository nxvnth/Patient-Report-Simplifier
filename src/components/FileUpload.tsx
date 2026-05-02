'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileUp, AlertCircle, Loader2, KeyRound } from 'lucide-react';
import { motion } from 'framer-motion';

interface FileUploadProps {
  onUpload: (file: File) => void;
  isProcessing: boolean;
  error: string | null;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}

export default function FileUpload({ onUpload, isProcessing, error, apiKey, onApiKeyChange }: FileUploadProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onUpload(acceptedFiles[0]);
      }
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isProcessing || !apiKey.trim(),
  });

  const isReady = apiKey.trim().length > 0;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-semibold text-slate-800 mb-4">Understand Your Blood Test</h2>
        <p className="text-slate-600 max-w-lg mx-auto">
          Upload your lab report PDF to get a plain-language summary of your results, without the medical jargon.
        </p>
      </div>

      {/* API Key Input */}
      <div className="w-full mb-5">
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          OpenRouter API Key <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <KeyRound className="w-4 h-4 text-slate-400" />
          </div>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => onApiKeyChange(e.target.value)}
            placeholder="sk-or-v1-..."
            className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            disabled={isProcessing}
            autoComplete="off"
          />
        </div>
        <p className="mt-1.5 text-xs text-slate-500">
          Your key is used only for this session and is never stored. Get one at{' '}
          <a
            href="https://openrouter.ai/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            openrouter.ai/keys
          </a>
          .
        </p>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`w-full p-12 border-2 border-dashed rounded-2xl transition-all duration-200 flex flex-col items-center justify-center bg-white shadow-sm
          ${!isReady ? 'opacity-50 cursor-not-allowed border-slate-200' : 'cursor-pointer hover:shadow-md'}
          ${isDragActive && isReady ? 'border-blue-500 bg-blue-50/50' : 'border-slate-300'}
          ${(isDragReject || error) && isReady ? 'border-red-400 bg-red-50/50' : ''}
          ${isProcessing ? 'opacity-70 pointer-events-none' : ''}
        `}
      >
        <input {...getInputProps()} />

        {isProcessing ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="text-lg font-medium text-slate-700">Analyzing your report...</p>
            <p className="text-sm text-slate-500 mt-2 text-center max-w-xs">
              Our AI Health Literacy Specialist is carefully reading your results. This usually takes 10–20 seconds.
            </p>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
              <FileUp className="w-8 h-8" />
            </div>
            <p className="text-xl font-medium text-slate-800 mb-2">
              {isDragActive ? 'Drop your PDF here' : 'Drag & drop your report'}
            </p>
            <p className="text-slate-500 mb-6">
              {isReady ? 'or click to browse from your device' : 'Enter your API key above to enable upload'}
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
              <span>PDF only</span>
              <span>•</span>
              <span>Max 10MB</span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-start gap-3 w-full"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </motion.div>
      )}

      <div className="mt-12 p-6 bg-slate-50 rounded-2xl w-full border border-slate-100">
        <h3 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider">Privacy First</h3>
        <p className="text-sm text-slate-600">
          Your health data is private. Reports are analyzed securely and are <strong>never stored</strong> or shared
          beyond this active session. Your API key is sent only to our server to make the AI request — it is never
          logged or persisted. Once you close this window, your data is gone.
        </p>
      </div>
    </div>
  );
}
