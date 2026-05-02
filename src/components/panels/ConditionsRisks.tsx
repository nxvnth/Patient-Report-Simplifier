import { ShieldAlert, Info } from 'lucide-react';

interface ConditionGroup {
  group_name: string;
  risk_level: 'monitor' | 'see_doctor_soon';
  summary: string;
  what_to_do: string;
  contributing_tests: string[];
}

interface ConditionsRisksProps {
  groups: ConditionGroup[];
}

export default function ConditionsRisks({ groups }: ConditionsRisksProps) {
  if (!groups || groups.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-xl font-semibold text-slate-800">Conditions & Risks</h3>
        <p className="text-sm text-slate-500 mt-1">Areas that may need attention based on your results</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groups.map((group, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col gap-3 p-5 rounded-xl border ${
              group.risk_level === 'see_doctor_soon' 
                ? 'bg-red-50/50 border-red-100' 
                : 'bg-amber-50/50 border-amber-100'
            }`}
          >
            <div className="flex justify-between items-start">
              <h4 className="font-semibold text-slate-800 flex items-center gap-2">
                <ShieldAlert className={`w-4 h-4 ${group.risk_level === 'see_doctor_soon' ? 'text-red-500' : 'text-amber-500'}`} />
                {group.group_name}
              </h4>
              <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                group.risk_level === 'see_doctor_soon' 
                  ? 'bg-red-100 text-red-700' 
                  : 'bg-amber-100 text-amber-700'
              }`}>
                {group.risk_level === 'see_doctor_soon' ? 'See Doctor Soon' : 'Monitor'}
              </span>
            </div>
            
            <p className="text-sm text-slate-700">{group.summary}</p>
            
            <div className="mt-auto pt-3 border-t border-slate-200/50 flex flex-col gap-2">
              <div className="flex gap-2 items-start">
                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-sm font-medium text-slate-800">{group.what_to_do}</p>
              </div>
              
              <div className="mt-1">
                <span className="text-xs text-slate-500 block mb-1">Based on these tests:</span>
                <div className="flex flex-wrap gap-1">
                  {group.contributing_tests.map((test, tidx) => (
                    <span key={tidx} className="text-xs bg-white/60 border border-slate-200/60 px-2 py-0.5 rounded text-slate-600">
                      {test}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
