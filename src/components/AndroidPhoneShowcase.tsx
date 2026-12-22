import { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  QrCode,
  RefreshCw,
  Settings,
  ShieldCheck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';

interface AndroidPhoneShowcaseProps {
  darkMode: boolean;
}

type SimulatorTab = 'launcher' | 'exam' | 'proctor';
type DisruptionScenario = 'pinning' | 'offline' | 'menu' | 'wifi';

const TAB_META: Record<SimulatorTab, { heading: string; subtitle: string }> = {
  launcher: {
    heading: 'Layar Beranda (Launcher)',
    subtitle: 'Zen Academic Kiosk · Zero-Scroll · PIN Pengawas',
  },
  exam: {
    heading: 'Layar Saat Ujian (Exam View)',
    subtitle: 'Top Bar 38dp · Jam & Titik Sinyal · Universal Pinning',
  },
  proctor: {
    heading: 'Layar Gangguan & Pengawas',
    subtitle: 'Pinning Gate · Offline Auto-Retry · Menu PIN 2026',
  },
};

export function AndroidPhoneShowcase({ darkMode }: AndroidPhoneShowcaseProps) {
  const [activeTab, setActiveTab] = useState<SimulatorTab>('launcher');
  const [manualOpen, setManualOpen] = useState(false);
  const [manualUrl, setManualUrl] = useState('https://ujian.sman1.sch.id');
  const [savedPortalHost, setSavedPortalHost] = useState('sman1.sch.id');
  const [selectedAnswer, setSelectedAnswer] = useState<'A' | 'B' | 'C' | 'D'>('B');
  const [isOnline, setIsOnline] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [proctorMenuOpen, setProctorMenuOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [scenario, setScenario] = useState<DisruptionScenario>('pinning');
  const [qrFlashOn, setQrFlashOn] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const phoneDark = darkMode;
  const meta = TAB_META[activeTab];

  const triggerNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleOpenProctorPin = () => {
    setPinInput('');
    setPinError(null);
    setPinModalOpen(true);
  };

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (cleaned === '2026') {
      setFailedAttempts(0);
      setPinModalOpen(false);
      setPinError(null);
      setProctorMenuOpen(true);
      return;
    }
    const nextFailed = failedAttempts + 1;
    setFailedAttempts(nextFailed);
    if (nextFailed >= 5) {
      setPinError('Salah 5x: jeda pengaman aktif 15 detik (Progressive Delay).');
    } else if (nextFailed >= 3) {
      setPinError('Salah 3x: jeda pengaman aktif 5 detik (Progressive Delay).');
    } else {
      setPinError(`PIN salah (${nextFailed}x). Gunakan PIN default 2026 untuk simulasi.`);
    }
  };

  const handleLaunchManual = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualUrl.trim();
    if (!cleaned) return;
    try {
      const normalized = cleaned.startsWith('http') ? cleaned : `https://${cleaned}`;
      const parsed = new URL(normalized);
      setSavedPortalHost(parsed.host.replace(/^www\./, ''));
      setManualUrl(parsed.toString());
    } catch {
      // Keep existing host if free-form
    }
    setActiveTab('exam');
    triggerNotice('Membuka sesi ujian dalam Mode Screen Pinning');
  };

  return (
    <section
      aria-label="Simulator HP Android SafeDidik 1:1"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4"
    >
      {/* Showcase Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Simulator HP Android 1:1
          </p>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {meta.heading}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {meta.subtitle}
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
          {phoneDark ? 'Night' : 'Day'}
        </span>
      </div>

      {/* 3 Screen Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Pilih tab layar simulator Android"
        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'launcher'}
          onClick={() => setActiveTab('launcher')}
          className={`px-2 py-1.5 text-[11px] font-semibold rounded-lg leading-tight transition-colors ${
            activeTab === 'launcher'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs border border-slate-200/80 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Layar Beranda (Launcher)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'exam'}
          onClick={() => setActiveTab('exam')}
          className={`px-2 py-1.5 text-[11px] font-semibold rounded-lg leading-tight transition-colors ${
            activeTab === 'exam'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs border border-slate-200/80 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Layar Saat Ujian (Exam View)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'proctor'}
          onClick={() => setActiveTab('proctor')}
          className={`px-2 py-1.5 text-[11px] font-semibold rounded-lg leading-tight transition-colors ${
            activeTab === 'proctor'
              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs border border-slate-200/80 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Layar Gangguan &amp; Pengawas
        </button>
      </div>

      {/* Android Device Bezel */}
      <div className="mx-auto max-w-[330px] rounded-[2.2rem] border-[6px] border-slate-900 dark:border-slate-700 bg-slate-900 shadow-lg overflow-hidden">
        <div
          className={`relative flex flex-col min-h-[540px] ${
            phoneDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
          }`}
        >
          {/* Android System Status Bar */}
          <div
            className={`flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-semibold tabular-nums ${
              activeTab === 'exam'
                ? 'bg-slate-900 text-slate-200'
                : phoneDark
                  ? 'bg-slate-950 text-slate-300'
                  : 'bg-slate-50 text-slate-700'
            }`}
          >
            <span>08:30</span>
            <div className="flex items-center gap-1.5">
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-red-500" aria-hidden="true" />
              )}
              <span>88%</span>
            </div>
          </div>

          {/* Inline Notification Toast inside Phone */}
          {statusNotice && (
            <div className="mx-3 mt-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] font-medium text-center shadow-sm">
              {statusNotice}
            </div>
          )}

          {/* TAB 1: LAUNCHER */}
          {activeTab === 'launcher' && (
            <div className="flex-1 flex flex-col justify-between px-4 py-3 space-y-3">
              {/* Top App Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo-default.png"
                    alt="SafeDidik"
                    className="w-8 h-8 rounded-lg object-contain"
                  />
                  <p className="text-sm font-bold tracking-tight">SafeDidik</p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenProctorPin}
                  aria-label="Pengaturan PIN Pengawas"
                  className={`p-2 rounded-lg transition-colors ${
                    phoneDark
                      ? 'text-slate-300 hover:bg-slate-800'
                      : 'text-slate-500 hover:bg-slate-200/70'
                  }`}
                >
                  <Settings className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Hero Scan QR Card */}
              <div className="rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-950 p-4 text-center shadow-sm border border-emerald-700/40">
                <button
                  type="button"
                  onClick={() => {
                    setQrFlashOn((prev) => !prev);
                    triggerNotice(
                      !qrFlashOn
                        ? 'Kamera QR aktif · Arahkan ke kartu/tautan ujian'
                        : 'Kamera QR siap · Senter nonaktif'
                    );
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm transition-colors"
                >
                  <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Scan QR Code Ujian</span>
                </button>
                <p className="mt-2.5 text-[11px] font-medium text-emerald-100">
                  Arahkan kamera ke QR Code Ujian
                </p>
              </div>

              {/* Saved School Portal Card */}
              <div
                className={`rounded-2xl border p-3.5 space-y-2.5 ${
                  phoneDark
                    ? 'bg-slate-900 border-slate-800'
                    : 'bg-white border-slate-200 shadow-2xs'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Portal Sekolah Terhubung</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setManualOpen(true)}
                    className="text-[11px] font-semibold text-slate-500 hover:text-emerald-700 dark:text-slate-400"
                  >
                    Ganti
                  </button>
                </div>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
                  {savedPortalHost}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('exam');
                    triggerNotice(`Memulai Mode Kiosk ke ${savedPortalHost}`);
                  }}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-bold border transition-colors ${
                    phoneDark
                      ? 'bg-emerald-950/70 border-emerald-700 text-emerald-200 hover:bg-emerald-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  Lanjutkan ke Portal
                </button>
              </div>

              {/* Manual URL Accordion */}
              <div
                className={`rounded-xl border ${
                  phoneDark
                    ? 'bg-slate-900 border-slate-800'
                    : 'bg-white border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setManualOpen((prev) => !prev)}
                  aria-expanded={manualOpen}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold"
                >
                  <span>Buka via Tautan Manual / Riwayat Ujian</span>
                  {manualOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  )}
                </button>

                {manualOpen && (
                  <form onSubmit={handleLaunchManual} className="px-3.5 pb-3 space-y-2">
                    <input
                      type="url"
                      value={manualUrl}
                      onChange={(e) => setManualUrl(e.target.value)}
                      placeholder="https://ujian.sekolah.sch.id"
                      className={`w-full px-2.5 py-1.5 text-[11px] rounded-lg border font-mono ${
                        phoneDark
                          ? 'bg-slate-950 border-slate-700 text-slate-100'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                    <button
                      type="submit"
                      className="w-full py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold"
                    >
                      Mulai Ujian (Otomatis HTTPS)
                    </button>
                  </form>
                )}
              </div>

              {/* Footer UU PDP */}
              <div className="pt-1 flex items-center justify-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="hover:underline"
                >
                  © 2026 SapaDidik • Dilindungi UU PDP
                </button>
                <span aria-hidden="true">•</span>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="font-mono hover:underline"
                >
                  v1.0.3
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: EXAM VIEW */}
          {activeTab === 'exam' && (
            <div className="flex-1 flex flex-col">
              {/* 38dp Top Bar Simulation */}
              <div className="h-[38px] bg-slate-900 border-b border-slate-800 px-3 flex items-center justify-between gap-2 text-white">
                <div className="flex items-center gap-1.5 min-w-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span className="text-[11px] font-bold text-emerald-400 truncate">
                    Mode Ujian Aman
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOnline((prev) => !prev);
                      triggerNotice(!isOnline ? 'Koneksi kembali Online' : 'Simulasi koneksi Offline');
                    }}
                    title="Klik untuk simulasi status jaringan"
                    aria-label={isOnline ? 'Status Jaringan Online' : 'Status Jaringan Offline'}
                    className="p-1 flex items-center justify-center"
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isOnline ? 'bg-emerald-500' : 'bg-red-500'
                      }`}
                    />
                  </button>
                  <span className="text-[11px] font-semibold tabular-nums text-slate-100">
                    08:34
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setReloadCount((c) => c + 1);
                      triggerNotice(`Memuat ulang aman (#${reloadCount + 1})`);
                    }}
                    aria-label="Muat Ulang Halaman Ujian"
                    className="w-7 h-7 rounded-md hover:bg-slate-800 flex items-center justify-center text-slate-100"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenProctorPin}
                    aria-label="Buka Menu Pengawas"
                    className="w-7 h-7 rounded-md bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-amber-400"
                  >
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* WebView Content or Offline Recovery */}
              {!isOnline ? (
                <div className="flex-1 flex flex-col items-center justify-center p-5 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                    <WifiOff className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-bold">Koneksi Internet Terputus</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Jawaban Anda tetap tersimpan di IndexedDB perangkat. Mencoba memuat ulang otomatis setiap 3 detik...
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsOnline(true)}
                    className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                  >
                    Pulihkan Koneksi Sekarang
                  </button>
                </div>
              ) : (
                <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    <span className="font-mono truncate">{savedPortalHost}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                      Screen Pinning Aktif
                    </span>
                  </div>

                  <div
                    className={`rounded-xl border p-3.5 space-y-3 ${
                      phoneDark
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      Soal 12 dari 40 · FLAG_SECURE Aktif
                    </p>
                    <p className="text-xs leading-relaxed font-medium">
                      Prinsip menjaga kejujuran selama evaluasi berlangsung sesuai nilai amanah adalah...
                    </p>
                    <div className="space-y-1.5">
                      {(
                        [
                          ['A', 'Mengandalkan catatan tersembunyi'],
                          ['B', 'Mengerjakan mandiri dengan jujur dan teliti'],
                          ['C', 'Membuka aplikasi lain saat ujian'],
                          ['D', 'Menunggu jawaban dari teman'],
                        ] as const
                      ).map(([opt, label]) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedAnswer(opt)}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-[11px] flex items-center gap-2 transition-colors ${
                            selectedAnswer === opt
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold'
                              : phoneDark
                                ? 'border-slate-800 hover:bg-slate-800'
                                : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <span className="font-mono font-bold">{opt}.</span>
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DISRUPTION & PROCTOR */}
          {activeTab === 'proctor' && (
            <div className="flex-1 flex flex-col p-3.5 space-y-3">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['pinning', 'Tirai Pinning Gate'],
                    ['offline', 'Overlay Offline'],
                    ['menu', 'Menu Pengawas'],
                    ['wifi', 'Wi-Fi Darurat'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setScenario(key)}
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-semibold border transition-colors ${
                      scenario === key
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : phoneDark
                          ? 'bg-slate-900 border-slate-800 text-slate-300'
                          : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div
                className={`flex-1 rounded-2xl border p-4 flex flex-col justify-center space-y-3 ${
                  phoneDark
                    ? 'bg-slate-900 border-slate-800'
                    : 'bg-white border-slate-200'
                }`}
              >
                {scenario === 'pinning' && (
                  <div className="text-center space-y-2.5">
                    <div className="w-11 h-11 mx-auto rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center">
                      <Lock className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-xs font-bold">Wajib Sematkan Layar (Universal Gate)</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Berlaku di semua mode ujian (Portal, Google Form, &amp; CBT Web). Siswa wajib menekan &ldquo;Ya / Mengerti&rdquo; pada dialog sistem Android sebelum soal tampil.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('exam');
                        triggerNotice('Screen Pinning dikonfirmasi aktif');
                      }}
                      className="w-full py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                    >
                      Aktifkan Screen Pinning
                    </button>
                  </div>
                )}

                {scenario === 'offline' && (
                  <div className="text-center space-y-2.5">
                    <div className="w-11 h-11 mx-auto rounded-full bg-red-500/15 text-red-500 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-xs font-bold">Pemulihan Offline &amp; HTTP 502–504</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Saat Wi-Fi putus atau server sibuk, WebView tidak menutup sesi secara paksa dan melakukan auto-retry tiap 3 detik agar jawaban lokal aman.
                    </p>
                  </div>
                )}

                {scenario === 'menu' && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                      <span>Menu Pengawas (PIN 2026)</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Dilengkapi Progressive Delay offline (salah 3x = jeda 5 dtk, salah 5x = jeda 15 dtk).
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenProctorPin}
                      className="w-full py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                    >
                      Uji Input PIN Pengawas
                    </button>
                  </div>
                )}

                {scenario === 'wifi' && (
                  <div className="text-center space-y-2.5">
                    <div className="w-11 h-11 mx-auto rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                      <Wifi className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-xs font-bold">Jeda Wi-Fi Darurat Pengawas</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Membuka panel Wi-Fi/Hotspot Android secara sementara dengan pengecualian focus-blur, lalu otomatis mengunci layar kembali saat siswa kembali ke ujian.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PIN Verification Dialog Overlay */}
          {pinModalOpen && (
            <div className="absolute inset-0 z-20 bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center p-4">
              <form
                onSubmit={handleVerifyPin}
                className={`w-full rounded-2xl p-4 border space-y-3 shadow-xl ${
                  phoneDark
                    ? 'bg-slate-900 border-slate-700 text-slate-100'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold">Verifikasi PIN Pengawas</h3>
                  <button
                    type="button"
                    onClick={() => setPinModalOpen(false)}
                    aria-label="Tutup dialog PIN"
                    className="p-1 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Masukkan PIN Pengawas (default simulasi: <span className="font-mono font-bold">2026</span>).
                </p>
                <input
                  type="password"
                  inputMode="numeric"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="PIN 4-6 digit"
                  autoFocus
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${
                    phoneDark
                      ? 'bg-slate-950 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
                {pinError && (
                  <p className="text-[11px] font-medium text-red-500">{pinError}</p>
                )}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPinModalOpen(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold"
                  >
                    Verifikasi
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Proctor Menu Modal Overlay */}
          {proctorMenuOpen && (
            <div className="absolute inset-0 z-20 bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center p-4">
              <div
                className={`w-full rounded-2xl p-4 border space-y-2.5 shadow-xl ${
                  phoneDark
                    ? 'bg-slate-900 border-slate-700 text-slate-100'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                    <span>Menu Pengawas Aktif</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setProctorMenuOpen(false)}
                    aria-label="Tutup menu pengawas"
                    className="p-1 text-slate-400"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProctorMenuOpen(false);
                    setActiveTab('launcher');
                    triggerNotice('Keluar aman dari sesi ujian');
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-red-600 text-white text-xs font-bold text-left"
                >
                  Keluar Aman ke Beranda
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProctorMenuOpen(false);
                    triggerNotice('Panel Wi-Fi Pengawas dibuka sementara');
                  }}
                  className="w-full py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-left"
                >
                  Pengaturan Wi-Fi / Hotspot
                </button>
                <button
                  type="button"
                  onClick={() => setProctorMenuOpen(false)}
                  className="w-full py-1.5 text-xs font-semibold text-slate-500"
                >
                  Tutup
                </button>
              </div>
            </div>
          )}

          {/* Privacy Modal */}
          {privacyOpen && (
            <div className="absolute inset-0 z-20 bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center p-4">
              <div
                className={`w-full rounded-2xl p-4 border space-y-2.5 shadow-xl ${
                  phoneDark
                    ? 'bg-slate-900 border-slate-700 text-slate-100'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <h3 className="text-xs font-bold">SafeDidik v1.0.3 · UU PDP</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Hanya menggunakan izin minimal ujian (Kamera QR, Mikrofon saat tugas hafalan, &amp; Status Sinyal). Bebas pelacakan lokasi, kontak, atau penyimpanan pribadi.
                </p>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(false)}
                  className="w-full py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold"
                >
                  Mengerti
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Interactive Hint */}
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        Uji interaksi langsung di dalam HP: buka accordion Beranda, ketuk tombol Muat Ulang atau ikon Pengawas di top bar ujian (PIN 2026), atau simulasi Wi-Fi Pengawas.
      </p>
    </section>
  );
}
