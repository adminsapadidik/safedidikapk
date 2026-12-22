import { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import type { ProjectFileEntry } from '../utils/projectFiles';

interface CodeViewerProps {
  file: ProjectFileEntry;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function CodeViewer({ file }: CodeViewerProps) {
  const [copied, setCopied] = useState(false);

  const lines = file.content.split(/\r?\n/);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure in restricted iframes
    }
  };

  const handleDownloadSingle = () => {
    const blob = file.binaryBytes
      ? new Blob([new Uint8Array(file.binaryBytes)], { type: 'application/octet-stream' })
      : new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Header Metadata */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-start gap-2 min-w-0">
          <FileCode2
            className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <h3 className="text-sm font-mono font-bold text-slate-900 dark:text-slate-100 truncate">
            {file.path}
          </h3>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {file.summary}
        </p>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          <span>{file.category}</span>
          <span aria-hidden="true">·</span>
          <span>{file.lineCount} baris</span>
          <span aria-hidden="true">·</span>
          <span>{formatSize(file.sizeBytes)}</span>
          <span aria-hidden="true">·</span>
          <span>{file.language === 'binary' ? 'Binary' : 'UTF-8'}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salin Kode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadSingle}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Unduh File</span>
          </button>
        </div>
      </div>

      {/* Code Area */}
      <div className="bg-slate-950 text-slate-100 max-h-[540px] overflow-auto font-mono text-xs leading-6">
        <div className="min-w-max py-3">
          {lines.map((line, index) => (
            <div
              key={index}
              className="flex px-4 hover:bg-slate-900/80 transition-colors"
            >
              <span className="w-10 pr-4 text-right select-none text-slate-500 tabular-nums shrink-0">
                {index + 1}
              </span>
              <span className="whitespace-pre text-slate-100">
                {line.length > 0 ? line : ' '}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
