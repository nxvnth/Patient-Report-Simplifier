'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileUp, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface FileUploadProps {
  onUpload: (file: File) => void;
  isProcessing: boolean;
  error: string | null;
}

export default function FileUpload({ onUpload, isProcessing, error }: FileUploadProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isProcessing,
  });

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-semibold text-slate-800 mb-4">Understand Your Blood Test</h2>
        <p className="text-slate-600 max-w-lg mx-auto">
          Upload your lab report PDF to get a plain-language summary of your results, without the medical jargon.
        </p>
      </div>

      <div
        {...getRootProps()}
        className={`w-full p-12 border-2 border-dashed rounded-2xl transition-all duration-200 cursor-pointer flex flex-col items-center justify-center bg-white shadow-sm hover:shadow-md ${
          isDragActive ? 'border-blue-500 bg-blue-50/50' : 'border-slate-300'
        } ${isDragReject || error ? 'border-red-400 bg-red-50/50' : ''} ${
          isProcessing ? 'opacity-70 pointer-events-none' : ''
        }`}
      >
        <input {...getInputProps()} />
        
        {isProcessing ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center"
          >
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="text-lg font-medium text-slate-700">Analyzing your report...</p>
            <p className="text-sm text-slate-500 mt-2 text-center max-w-xs">
              Our AI Health Literacy Specialist is carefully reading your results. This usually takes 10-20 seconds.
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
            <p className="text-slate-500 mb-6">or click to browse from your device</p>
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
          Your health data is private. Reports are analyzed securely and are <strong>never stored</strong> or shared beyond this active session. Once you close this window, your data is gone.
        </p>
      </div>
    </div>
  );
}
