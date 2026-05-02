import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TestResult {
  medical_name: string;
  plain_name: string;
  plain_description: string;
  patient_value: string;
  unit: string;
  reference_range: string;
  flag: 'normal' | 'borderline' | 'abnormal';
  plain_explanation: string | null;
}

interface TestResultsProps {
  results: TestResult[];
}

export default function TestResults({ results }: TestResultsProps) {
  const [filter, setFilter] = useState<'all' | 'flagged'>('all');
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const getStatusColor = (flag: string) => {
    switch (flag) {
      case 'normal': return 'bg-green-100 text-green-800 border-green-200';
      case 'borderline': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'abnormal': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusLabel = (flag: string) => {
    switch (flag) {
      case 'normal': return 'Normal';
      case 'borderline': return 'Borderline';
      case 'abnormal': return 'Abnormal';
      default: return 'Unknown';
    }
  };

  const filteredResults = results.filter(r => 
    filter === 'all' ? true : r.flag !== 'normal'
  );

  // Sort abnormal first, then borderline, then normal
  const sortedResults = [...filteredResults].sort((a, b) => {
    const order = { abnormal: 0, borderline: 1, normal: 2 };
    return order[a.flag] - order[b.flag];
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-end mb-2">
        <div>
          <h3 className="text-xl font-semibold text-slate-800">Test Results</h3>
          <p className="text-sm text-slate-500 mt-1">Detailed breakdown of individual tests</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${filter === 'all' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
          >
            All Tests
          </button>
          <button
            onClick={() => setFilter('flagged')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${filter === 'flagged' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Flagged Only
          </button>
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="bg-slate-50 grid grid-cols-12 gap-4 p-4 border-b border-slate-200 font-semibold text-sm text-slate-600 hidden md:grid">
          <div className="col-span-4">Test Name</div>
          <div className="col-span-3">Result</div>
          <div className="col-span-3">Normal Range</div>
          <div className="col-span-2 text-right">Status</div>
        </div>

        <div className="divide-y divide-slate-100">
          {sortedResults.map((result, idx) => (
            <div key={idx} className="flex flex-col bg-white">
              <div 
                className={`grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center cursor-pointer hover:bg-slate-50 transition-colors ${expandedRow === idx ? 'bg-slate-50' : ''}`}
                onClick={() => setExpandedRow(expandedRow === idx ? null : idx)}
              >
                <div className="col-span-1 md:col-span-4">
                  <p className="font-medium text-slate-800">{result.plain_name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{result.medical_name}</p>
                </div>
                <div className="col-span-1 md:col-span-3 flex items-baseline gap-1">
                  <span className={`text-lg font-semibold ${result.flag === 'abnormal' ? 'text-red-600' : result.flag === 'borderline' ? 'text-amber-600' : 'text-slate-800'}`}>
                    {result.patient_value}
                  </span>
                  <span className="text-sm text-slate-500">{result.unit}</span>
                </div>
                <div className="col-span-1 md:col-span-3 text-sm text-slate-500 flex flex-col md:block">
                  <span className="md:hidden text-xs uppercase font-medium mr-2">Range:</span>
                  {result.reference_range}
                </div>
                <div className="col-span-1 md:col-span-2 flex items-center justify-between md:justify-end">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusColor(result.flag)}`}>
                    {getStatusLabel(result.flag)}
                  </span>
                  {result.flag !== 'normal' && (
                    <button className="text-slate-400 md:hidden ml-4">
                      {expandedRow === idx ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  )}
                </div>
              </div>
              
              <AnimatePresence>
                {expandedRow === idx && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden bg-slate-50/50"
                  >
                    <div className="p-4 md:px-8 md:py-5 border-t border-slate-100 flex flex-col gap-3">
                      <div>
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">What this measures</span>
                        <p className="text-sm text-slate-700">{result.plain_description}</p>
                      </div>
                      
                      {result.plain_explanation && (
                        <div className="mt-2 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">What this means</span>
                          <p className="text-sm text-slate-800 leading-relaxed">{result.plain_explanation}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
          {sortedResults.length === 0 && (
            <div className="p-8 text-center text-slate-500">
              No flagged results found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
