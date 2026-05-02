'use client';

import { useState, useRef } from 'react';
import { Download, Mail } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import ReportSummary from './panels/ReportSummary';
import TestResults from './panels/TestResults';
import ConditionsRisks from './panels/ConditionsRisks';
import RecommendedTests from './panels/RecommendedTests';
import Disclaimer from './panels/Disclaimer';
import FollowUpChat from './FollowUpChat';

interface DashboardProps {
  data: any;
  apiKey: string;
}

export default function Dashboard({ data, apiKey }: DashboardProps) {
  const [isExporting, setIsExporting] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!printRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      const fileName = `${data.patient?.name?.replace(/\s+/g, '_') || 'Patient'}_Report_Summary.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Failed to generate PDF', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 pb-12">
      {/* Action Buttons */}
      <div className="flex justify-end gap-3 mb-2 print:hidden">
        <button 
          onClick={handleDownload}
          disabled={isExporting}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          {isExporting ? 'Preparing PDF...' : 'Download PDF'}
        </button>
        <button 
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
          onClick={() => alert('Email functionality coming soon!')}
        >
          <Mail className="w-4 h-4" />
          Email
        </button>
      </div>

      {/* Printable Report Area */}
      <div ref={printRef} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 md:p-8 flex flex-col gap-8">
          <ReportSummary 
            patient={data.patient} 
            overview={data.overview_paragraph}
            status={data.overall_status} 
          />
          
          {data.condition_groups && data.condition_groups.length > 0 && (
            <>
              <hr className="border-slate-100" />
              <ConditionsRisks groups={data.condition_groups} />
            </>
          )}

          <hr className="border-slate-100" />
          <TestResults results={data.test_results} />
          
          {data.recommended_tests && data.recommended_tests.length > 0 && (
            <>
              <hr className="border-slate-100" />
              <RecommendedTests tests={data.recommended_tests} />
            </>
          )}

          <hr className="border-slate-100" />
          <Disclaimer />
        </div>
      </div>

      {/* Inline Chat Section */}
      <FollowUpChat reportContext={data} apiKey={apiKey} />
    </div>
  );
}
