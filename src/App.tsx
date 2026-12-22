import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Download,
  FolderTree,
  Moon,
  Palette,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  ANDROID_PROJECT_FILES,
  getProjectFileMap,
  type ProjectCategory,
} from './utils/projectFiles';
import { runTahap1Audit } from './utils/specAudit';
import { createZipBlob } from './utils/zipBuilder';
import { AndroidPhoneShowcase } from './components/AndroidPhoneShowcase';
import { CodeViewer } from './components/CodeViewer';
import { AuditPanel } from './components/AuditPanel';
import { ThemePalettePanel } from './components/ThemePalettePanel';

type RightPanelTab = 'code' | 'audit' | 'theme';

const CATEGORY_ORDER: ProjectCategory[] = [
  'Beranda, QR & Release (Tahap 4)',
  'Anti-Korban & Pengawas (Tahap 3)',
  'WebView & JS Bridge (Tahap 2)',
  'Kotlin Kiosk Engine',
  'Manifest & Resources',
  'Gradle & Build',
];

function BrandShieldLogo() {
  return (
    <img
      src="/logo-default.png"
      alt="SafeDidik"
      className="w-9 h-9 shrink-0 object-contain rounded-xl shadow-xs"
    />
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<RightPanelTab>('code');
  const [selectedPath, setSelectedPath] = useState<string>(ANDROID_PROJECT_FILES[0].path);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const auditChecks = useMemo(() => runTahap1Audit(getProjectFileMap()), []);
  const passedChecks = auditChecks.filter((c) => c.passed).length;
  const allChecksPassed = passedChecks === auditChecks.length;

  const filteredFiles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return ANDROID_PROJECT_FILES;
    return ANDROID_PROJECT_FILES.filter(
      (file) =>
        file.path.toLowerCase().includes(query) ||
        file.name.toLowerCase().includes(query) ||
        file.summary.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const activeFile = useMemo(
    () =>
      ANDROID_PROJECT_FILES.find((file) => file.path === selectedPath) ??
      ANDROID_PROJECT_FILES[0],
    [selectedPath]
  );

  const handleDownloadZip = () => {
    const zipEntries = ANDROID_PROJECT_FILES.map((file) => ({
      path: `SafeDidik/${file.path}`,
      content: file.binaryBytes ?? file.content,
    }));
    const blob = createZipBlob(zipEntries);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'SafeDidik-Final-AndroidStudio.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportMessage(`Berhasil mengunduh ${ANDROID_PROJECT_FILES.length} berkas proyek Android Studio.`);
    window.setTimeout(() => setExportMessage(null), 4000);
  };

  const handleInspectFile = (filePath: string) => {
    setSelectedPath(filePath);
    setActiveTab('code');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Showcase Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 min-h-16 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('code');
              }}
              className="flex items-center gap-2.5 shrink-0"
            >
              <BrandShieldLogo />
              <div>
                <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
                  SafeDidik APK
                </span>
                <span className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-tight">
                  com.sapadidik.safedidik
                </span>
              </div>
            </a>

            <div className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/80 dark:border-emerald-800/80 text-xs font-medium text-emerald-800 dark:text-emerald-300 tabular-nums">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                v1.0.3 • Android Native ~3 MB •{' '}
                {allChecksPassed
                  ? `Audit ${passedChecks}/${auditChecks.length} Lolos`
                  : `Audit ${passedChecks}/${auditChecks.length}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                  <span>Gelap</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 transition-colors shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Download SafeDidik-Final-AndroidStudio.zip</span>
              <span className="sm:hidden">Download .zip</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-Column Showcase Workspace */}
      <main id="top" className="flex-1 max-w-[1480px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Compact Status Banner (visible on smaller viewports + export feedback) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              v1.0.3 • Android Native ~3 MB • Audit {passedChecks}/{auditChecks.length} Lolos
            </span>
            <span aria-hidden="true">·</span>
            <span>minSdk 26 / targetSdk 34</span>
            <span aria-hidden="true">·</span>
            <span>{ANDROID_PROJECT_FILES.length} berkas siap Android Studio Sync</span>
          </div>

          {exportMessage && (
            <p
              role="status"
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400"
            >
              {exportMessage}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* KOLOM KIRI: Interactive Android Phone Showcase */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
            <AndroidPhoneShowcase darkMode={darkMode} />
          </div>

          {/* KOLOM KANAN: Panel Audit & Code Explorer 28 Berkas */}
          <div className="lg:col-span-7 xl:col-span-8 min-w-0 space-y-4">
            {/* Right Panel Tab Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2">
              <div
                role="tablist"
                aria-label="Panel kode dan audit SafeDidik"
                className="flex flex-wrap items-center gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'code'}
                  onClick={() => setActiveTab('code')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    activeTab === 'code'
                      ? 'bg-emerald-700 dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Code Explorer ({ANDROID_PROJECT_FILES.length} Berkas)</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'audit'}
                  onClick={() => setActiveTab('audit')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    activeTab === 'audit'
                      ? 'bg-emerald-700 dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    Audit Teknis ({passedChecks}/{auditChecks.length})
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'theme'}
                  onClick={() => setActiveTab('theme')}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    activeTab === 'theme'
                      ? 'bg-emerald-700 dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tema DayNight</span>
                </button>
              </div>
            </div>

            {activeTab === 'code' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                {/* File Tree Explorer */}
                <aside
                  aria-label="Penjelajah berkas proyek Android"
                  className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
                >
                  <div className="p-3.5 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      <FolderTree
                        className="w-4 h-4 text-emerald-700 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>Struktur Proyek ({ANDROID_PROJECT_FILES.length})</span>
                    </div>

                    <div className="mt-2.5 relative">
                      <label htmlFor="file-search" className="sr-only">
                        Cari berkas proyek
                      </label>
                      <Search
                        className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="file-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari .kt, .xml, gradle..."
                        className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>

                  <div className="p-2 max-h-[600px] overflow-y-auto space-y-3.5">
                    {filteredFiles.length === 0 ? (
                      <div className="px-3 py-8 text-center">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          Tidak ada berkas yang cocok dengan &ldquo;{searchQuery}&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                        >
                          Tampilkan semua berkas
                        </button>
                      </div>
                    ) : (
                      CATEGORY_ORDER.map((category) => {
                        const group = filteredFiles.filter((file) => file.category === category);
                        if (group.length === 0) return null;
                        return (
                          <div key={category}>
                            <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              {category}
                            </p>
                            <ul className="mt-0.5 space-y-0.5">
                              {group.map((file) => {
                                const isSelected = file.path === activeFile.path;
                                return (
                                  <li key={file.path}>
                                    <button
                                      type="button"
                                      onClick={() => setSelectedPath(file.path)}
                                      aria-current={isSelected ? 'true' : undefined}
                                      className={`w-full text-left px-2.5 py-1.5 rounded-lg transition-colors ${
                                        isSelected
                                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-semibold'
                                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                                      }`}
                                    >
                                      <span className="block text-xs font-mono truncate">
                                        {file.name}
                                      </span>
                                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                                        {file.lineCount} baris · {file.path}
                                      </span>
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        );
                      })
                    )}
                  </div>
                </aside>

                {/* Code Inspector */}
                <div className="xl:col-span-8 min-w-0">
                  <CodeViewer file={activeFile} />
                </div>
              </div>
            )}

            {activeTab === 'audit' && (
              <AuditPanel checks={auditChecks} onInspectFile={handleInspectFile} />
            )}

            {activeTab === 'theme' && <ThemePalettePanel />}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 px-4 sm:px-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-[1480px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>Copyright (c) 2026 SapaDidik. All rights reserved.</span>
          <span>SafeDidik APK v1.0.3 · Interactive Showcase &amp; Android Studio Ready</span>
        </div>
      </footer>
    </div>
  );
}
