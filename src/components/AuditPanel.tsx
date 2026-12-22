import { AlertCircle, ArrowUpRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { SpecAuditCheck } from '../utils/specAudit';

interface AuditPanelProps {
  checks: SpecAuditCheck[];
  onInspectFile: (filePath: string) => void;
}

export function AuditPanel({ checks, onInspectFile }: AuditPanelProps) {
  const passed = checks.filter((c) => c.passed).length;
  const allPassed = passed === checks.length;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Audit Spesifikasi Teknis v1.0.3
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verifikasi otomatis integritas keamanan Kiosk, White-Label, UU PDP, dan Build Android Studio
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-lg text-xs font-bold tabular-nums ${
            allPassed
              ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
          }`}
        >
          {passed}/{checks.length} Lolos
        </span>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[600px] overflow-y-auto">
        {checks.map((check) => (
          <div key={check.id} className="p-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              {check.passed ? (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  {check.stage}
                </p>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {check.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {check.description}
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                  {check.filePath}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onInspectFile(check.filePath)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
            >
              <span>Inspect</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
