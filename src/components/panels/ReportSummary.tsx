import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ReportSummaryProps {
  patient: {
    name: string;
    age?: string;
    gender?: string;
    report_date: string;
    laboratory: string;
    referring_doctor?: string;
  };
  overview: string;
  status: {
    normal_count: number;
    borderline_count: number;
    abnormal_count: number;
  };
}

export default function ReportSummary({ patient, overview, status }: ReportSummaryProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-800">{patient.name || 'Patient Report'}</h2>
          <div className="text-sm text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
            {patient.age && <span>{patient.age} years</span>}
            {patient.gender && <span>• {patient.gender}</span>}
            <span>• Report Date: {patient.report_date}</span>
            <span>• Lab: {patient.laboratory}</span>
          </div>
        </div>
      </div>

      <div className="bg-blue-50/50 p-5 rounded-xl border border-blue-100">
        <h3 className="text-sm font-semibold text-blue-900 mb-2 uppercase tracking-wide">Big Picture</h3>
        <p className="text-slate-700 leading-relaxed">{overview}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{status.normal_count}</p>
            <p className="text-xs font-medium text-slate-500 uppercase">Normal</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{status.borderline_count}</p>
            <p className="text-xs font-medium text-slate-500 uppercase">May Need Attention</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{status.abnormal_count}</p>
            <p className="text-xs font-medium text-slate-500 uppercase">Require Follow-up</p>
          </div>
        </div>
      </div>
    </div>
  );
}
