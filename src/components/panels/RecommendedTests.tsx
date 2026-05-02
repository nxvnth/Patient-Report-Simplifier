import { Stethoscope } from 'lucide-react';

interface RecommendedTest {
  test_name: string;
  reason: string;
}

interface RecommendedTestsProps {
  tests: RecommendedTest[];
}

export default function RecommendedTests({ tests }: RecommendedTestsProps) {
  if (!tests || tests.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
          <Stethoscope className="w-5 h-5 text-blue-600" />
          Recommended Follow-Up
        </h3>
        <p className="text-sm text-slate-500 mt-1">Tests your doctor may suggest based on these results</p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {tests.map((test, idx) => (
          <div key={idx} className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col md:flex-row md:items-center gap-3">
            <div className="md:w-1/3 font-semibold text-slate-800">{test.test_name}</div>
            <div className="md:w-2/3 text-sm text-slate-600">{test.reason}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
