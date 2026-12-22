interface ColorToken {
  name: string;
  dayHex: string;
  nightHex: string;
  usage: string;
}

const PALETTE_TOKENS: ColorToken[] = [
  {
    name: 'emerald_primary',
    dayHex: '#047857',
    nightHex: '#34D399',
    usage: 'Aksi utama Scan QR, ikon pelindung, & highlight tab aktif',
  },
  {
    name: 'emerald_soft_bg',
    dayHex: '#ECFDF5',
    nightHex: '#052E2B',
    usage: 'Permukaan kartu portal terhubung & banner selesai ujian',
  },
  {
    name: 'gold_accent',
    dayHex: '#B45309',
    nightHex: '#FBBF24',
    usage: 'Aksen tombol Scan QR, indikator baterai lemah, & kunci pengawas',
  },
  {
    name: 'slate_bg',
    dayHex: '#F8FAFC',
    nightHex: '#0B1120',
    usage: 'Latar belakang utama Beranda Zen Academic Kiosk',
  },
  {
    name: 'slate_surface',
    dayHex: '#FFFFFF',
    nightHex: '#0F172A',
    usage: 'Kartu portal sekolah, dialog pengawas, & panel aplikasi',
  },
  {
    name: 'status_error',
    dayHex: '#B91C1C',
    nightHex: '#F87171',
    usage: 'Overlay gangguan koneksi, titik sinyal offline, & error PIN',
  },
];

export function ThemePalettePanel() {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Palet Material3 DayNight (Android &amp; Web 1:1)
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Disinkronkan langsung dengan <code className="font-mono">values/colors.xml</code> dan{' '}
          <code className="font-mono">values-night/colors.xml</code>.
        </p>
      </div>

      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        {PALETTE_TOKENS.map((token) => (
          <div
            key={token.name}
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100">
                {token.name}
              </span>
              <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <span>Day {token.dayHex}</span>
                <span>·</span>
                <span>Night {token.nightHex}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200">
                <span
                  className="w-5 h-5 rounded-md border border-slate-300 shrink-0"
                  style={{ backgroundColor: token.dayHex }}
                />
                <span className="text-[11px] font-mono text-slate-700">{token.dayHex}</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-700">
                <span
                  className="w-5 h-5 rounded-md border border-slate-600 shrink-0"
                  style={{ backgroundColor: token.nightHex }}
                />
                <span className="text-[11px] font-mono text-slate-200">{token.nightHex}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">{token.usage}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
