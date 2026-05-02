import { AlertOctagon } from 'lucide-react';

export default function Disclaimer() {
  return (
    <div className="bg-slate-50 rounded-xl p-5 border-l-4 border-slate-400 mt-4">
      <div className="flex items-start gap-3">
        <AlertOctagon className="w-6 h-6 text-slate-500 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-slate-800 mb-1">Important Disclaimer</h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            This is a simplified explanation of your lab report created to help you understand your results. 
            It is <strong>not a medical diagnosis</strong>. Please share this summary with your doctor, 
            who can provide proper medical advice based on your full health history.
          </p>
        </div>
      </div>
    </div>
  );
}
