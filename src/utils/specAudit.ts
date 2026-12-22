import type { ProjectFileEntry } from './projectFiles';

export interface SpecAuditCheck {
  id: string;
  stage: string;
  title: string;
  description: string;
  filePath: string;
  passed: boolean;
}

function getFileContent(files: Record<string, ProjectFileEntry>, path: string): string {
  return files[path]?.content ?? '';
}

export async function computeDailyEmergencyPin(
  yyyyMmDd: string,
  schoolScope = ''
): Promise<string> {
  const cleanDate = yyyyMmDd.trim();
  const cleanScope = schoolScope.trim().toLowerCase();
  const input =
    cleanScope.length === 0
      ? `SAPADIDIK_SAFE_DAILY_V1:${cleanDate}`
      : `SAPADIDIK_SAFE_DAILY_V1:${cleanScope}:${cleanDate}`;

  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(hashBuffer);
  const unsigned32 =
    ((bytes[0] << 24) >>> 0) |
    ((bytes[1] << 16) >>> 0) |
    ((bytes[2] << 8) >>> 0) |
    (bytes[3] >>> 0);
  const sixDigits = (unsigned32 >>> 0) % 1_000_000;
  return String(sixDigits).padStart(6, '0');
}

export function runTahap1Audit(files: Record<string, ProjectFileEntry>): SpecAuditCheck[] {
  const manifest = getFileContent(files, 'app/src/main/AndroidManifest.xml');
  const appGradle = getFileContent(files, 'app/build.gradle.kts');
  const rootGradle = getFileContent(files, 'build.gradle.kts');
  const settingsGradle = getFileContent(files, 'settings.gradle.kts');
  const gradleProps = getFileContent(files, 'gradle.properties');
  const proguard = getFileContent(files, 'app/proguard-rules.pro');
  const kiosk = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/core/KioskSecurityManager.kt');
  const baseExam = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/ui/BaseExamActivity.kt');
  const examWeb = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/ui/ExamWebActivity.kt');
  const bridge = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/bridge/SafeBrowserBridge.kt');
  const urlClassifier = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/utils/UrlClassifier.kt');
  const pinHelper = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/utils/PinSecurityHelper.kt');
  const batteryReceiver = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/core/BatteryStateReceiver.kt');
  const launcher = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/ui/LauncherActivity.kt');
  const qrScanner = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/ui/QRScannerActivity.kt');
  const portalStore = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/utils/PortalHistoryStore.kt');
  const updateChecker = getFileContent(files, 'app/src/main/java/com/sibelajar/safebrowser/utils/AppUpdateChecker.kt');
  const versionJson = getFileContent(files, 'version.json');
  const examLayout = getFileContent(files, 'app/src/main/res/layout/activity_exam_web.xml');
  const launcherLayout = getFileContent(files, 'app/src/main/res/layout/activity_launcher.xml');
  const menuLayout = getFileContent(files, 'app/src/main/res/layout/dialog_supervisor_menu.xml');
  const stringsXml = getFileContent(files, 'app/src/main/res/values/strings.xml');
  const colorsDay = getFileContent(files, 'app/src/main/res/values/colors.xml');
  const colorsNight = getFileContent(files, 'app/src/main/res/values-night/colors.xml');
  const themesDay = getFileContent(files, 'app/src/main/res/values/themes.xml');
  const themesNight = getFileContent(files, 'app/src/main/res/values-night/themes.xml');
  const workflowYml = getFileContent(files, '.github/workflows/build-release-apk.yml');
  const dotOnline = getFileContent(files, 'app/src/main/res/drawable/bg_status_dot_online.xml');
  const dotOffline = getFileContent(files, 'app/src/main/res/drawable/bg_status_dot_offline.xml');

  const checks: SpecAuditCheck[] = [
    // Tahap 1: Manifest, UU PDP & Kiosk Engine
    {
      id: 'uupdp-permissions',
      stage: 'Tahap 1 · Manifest & UU PDP',
      title: 'Izin Minimal UU PDP & Bebas Izin Berbahaya',
      description: 'Menyertakan INTERNET, ACCESS_NETWORK_STATE, CAMERA, RECORD_AUDIO, HIDE_OVERLAY_WINDOWS, REQUEST_INSTALL_PACKAGES tanpa WAKE_LOCK, STORAGE, LOCATION, atau CONTACTS.',
      filePath: 'app/src/main/AndroidManifest.xml',
      passed:
        manifest.includes('android.permission.INTERNET') &&
        manifest.includes('android.permission.ACCESS_NETWORK_STATE') &&
        manifest.includes('android.permission.CAMERA') &&
        manifest.includes('android.permission.RECORD_AUDIO') &&
        manifest.includes('android.permission.HIDE_OVERLAY_WINDOWS') &&
        manifest.includes('android.permission.REQUEST_INSTALL_PACKAGES') &&
        !manifest.includes('WAKE_LOCK') &&
        !manifest.includes('READ_EXTERNAL_STORAGE') &&
        !manifest.includes('ACCESS_FINE_LOCATION') &&
        !manifest.includes('READ_CONTACTS'),
    },
    {
      id: 'cleartext-blocked',
      stage: 'Tahap 1 · Keamanan Jaringan',
      title: 'Pemblokiran HTTP Cleartext Global di Manifest',
      description: 'android:usesCleartextTraffic="false" aktif untuk memaksa komunikasi HTTPS terenkripsi.',
      filePath: 'app/src/main/AndroidManifest.xml',
      passed: manifest.includes('android:usesCleartextTraffic="false"'),
    },
    {
      id: 'no-backup',
      stage: 'Tahap 1 · Manifest & UU PDP',
      title: 'allowBackup=false & Bebas Referensi Mipmap',
      description: 'Menonaktifkan cloud backup otomatis untuk data ujian dan mengarahkan ikon ke @drawable/ic_launcher_safesibelajar.',
      filePath: 'app/src/main/AndroidManifest.xml',
      passed:
        manifest.includes('android:allowBackup="false"') &&
        !manifest.includes('@mipmap/') &&
        manifest.includes('@drawable/ic_launcher_safesibelajar'),
    },
    {
      id: 'deeplink-cross-level',
      stage: 'Tahap 1 · Deep Link Resmi SafeDidik',
      title: 'Skema Deep Link safedidik://exam',
      description: 'Mendukung skema tunggal safedidik menuju host exam sesuai kontrak Web SapaDidik.',
      filePath: 'app/src/main/AndroidManifest.xml',
      passed:
        manifest.includes('android:scheme="safedidik"') &&
        manifest.includes('android:host="exam"') &&
        !manifest.includes('android:scheme="sibelajarsma"') &&
        !manifest.includes('android:scheme="safesibelajar"'),
    },
    {
      id: 'flag-secure',
      stage: 'Tahap 1 · Kiosk Engine',
      title: 'Anti-Screenshot & Anti-Screen-Recording (FLAG_SECURE)',
      description: 'KioskSecurityManager menerapkan FLAG_SECURE pada window ujian.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/core/KioskSecurityManager.kt',
      passed: kiosk.includes('FLAG_SECURE'),
    },
    {
      id: 'lock-task',
      stage: 'Tahap 1 · Kiosk Engine',
      title: 'Screen Pinning Native (startLockTask / stopLockTask)',
      description: 'Mengunci navigasi sistem selama ujian dan melepas aman saat selesai/verifikasi pengawas.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/core/KioskSecurityManager.kt',
      passed: kiosk.includes('startLockTask()') && kiosk.includes('stopLockTask()'),
    },
    {
      id: 'anti-split-screen',
      stage: 'Tahap 1 · Kiosk Engine',
      title: 'Anti-Split-Screen & Multi-Window Lock',
      description: 'resizeableActivity="false" di Manifest dan pemeriksaan mode multi-window di BaseExamActivity.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/ui/BaseExamActivity.kt',
      passed:
        manifest.includes('android:resizeableActivity="false"') &&
        baseExam.includes('isInMultiWindowMode'),
    },
    {
      id: 'rescue-gesture-volume',
      stage: 'Tahap 1 · Kiosk Engine',
      title: 'Rescue Gesture Volume Bawah + 5 Ketukan Tanpa Memblokir Audio',
      description: 'BaseExamActivity melacak Volume Down untuk gestur pengawas sekaligus tetap mengizinkan kontrol volume soal listening.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/ui/BaseExamActivity.kt',
      passed:
        baseExam.includes('KEYCODE_VOLUME_DOWN') &&
        baseExam.includes('onRescueGestureTriggered') &&
        !baseExam.includes('return true // block volume'),
    },

    // Tahap 2: WebView & JS Bridge & Dynamic Trust
    {
      id: 'white-label-dynamic-trust',
      stage: 'Tahap 2 · Operation Iron Gate & White-Label',
      title: 'Dynamic Trust 100% White-Label (Bebas Hardcode Host)',
      description: 'UrlClassifier menghapus isSiBelajarHost dan memakai isSameOrSubdomain untuk portal sekolah apa pun.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/utils/UrlClassifier.kt',
      passed:
        !urlClassifier.includes('isSiBelajarHost') &&
        urlClassifier.includes('isSameOrSubdomain') &&
        urlClassifier.includes('isAuthorizedPortalOrigin'),
    },
    {
      id: 'dangerous-schemes-blocked',
      stage: 'Tahap 2 · WebView Security',
      title: 'Pemblokiran Skema Berbahaya (intent://, javascript:, file:)',
      description: 'UrlClassifier memfilter skema berbahaya dan hanya mengizinkan http/https untuk navigasi.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/utils/UrlClassifier.kt',
      passed:
        urlClassifier.includes('isDangerousExternalUrl') &&
        urlClassifier.includes('"intent"') &&
        urlClassifier.includes('"javascript"'),
    },
    {
      id: 'js-bridge-origin-check',
      stage: 'Tahap 2 · JS Bridge',
      title: 'Validasi Origin & Kontrak SafeDidikBrowser pada SafeBrowserBridge',
      description: 'Menyuntikkan __SAFEDIDIK_BROWSER__, mengekspos SafeDidikBrowser, mengirim safedidik:violation, dan memvalidasi origin portal aktif.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/bridge/SafeBrowserBridge.kt',
      passed:
        bridge.includes('@JavascriptInterface') &&
        bridge.includes('JS_INTERFACE_NAME = "SafeDidikBrowser"') &&
        bridge.includes('VIOLATION_EVENT_NAME = "safedidik:violation"') &&
        bridge.includes('window.__SAFEDIDIK_BROWSER__') &&
        bridge.includes('notifyExamFinished') &&
        bridge.includes('syncSupervisorConfig') &&
        bridge.includes('isAuthorizedPortalOrigin'),
    },
    {
      id: 'proguard-js-bridge',
      stage: 'Tahap 2 · ProGuard / R8',
      title: 'Aturan Keep SafeBrowserBridge di ProGuard R8',
      description: 'Menjaga anotasi @JavascriptInterface agar rilis R8 minify tidak memutus komunikasi portal sekolah.',
      filePath: 'app/proguard-rules.pro',
      passed:
        proguard.includes('SafeBrowserBridge') &&
        proguard.includes('JavascriptInterface'),
    },
    {
      id: 'indexeddb-dom-storage',
      stage: 'Tahap 2 · WebView & CBT',
      title: 'Preservasi IndexedDB & DOM Storage Untuk Jawaban Offline',
      description: 'domStorageEnabled aktif dan tidak membersihkan localStorage/IndexedDB saat sesi berakhir prematur.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/ui/ExamWebActivity.kt',
      passed:
        examWeb.includes('domStorageEnabled = true') &&
        !examWeb.includes('deleteAllData()'),
    },
    {
      id: 'file-chooser-audio',
      stage: 'Tahap 2 · WebView & CBT',
      title: 'Dukungan File Chooser Upload Tugas & Audio/Mikrofon WebRTC',
      description: 'Mendukung onShowFileChooser dan onPermissionRequest untuk tugas suara/foto tanpa memicu pelanggaran fokus.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/ui/ExamWebActivity.kt',
      passed:
        examWeb.includes('onShowFileChooser') &&
        examWeb.includes('onPermissionRequest') &&
        examWeb.includes('isFileChooserInProgress'),
    },
    {
      id: 'http-502-504-retry',
      stage: 'Tahap 2 · Ketahanan Jaringan',
      title: 'Penanganan HTTP 502-504 & Auto-Retry Offline 3 Detik',
      description: 'Main-frame error dan gateway timeout ditangani overlay pemulihan dengan retry otomatis.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/ui/ExamWebActivity.kt',
      passed:
        examWeb.includes('onReceivedHttpError') &&
        examWeb.includes('OFFLINE_RETRY_INTERVAL_MS') &&
        examWeb.includes('502'),
    },
    {
      id: 'universal-pinning-gate',
      stage: 'Tahap 2 · Operation Iron Gate',
      title: 'Tirai Wajib Sematkan Layar Universal Semua Mode Ujian',
      description: 'ExamWebActivity mewajibkan Screen Pinning di semua mode (Portal, Google Form, dan CBT Web).',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/ui/ExamWebActivity.kt',
      passed:
        examWeb.includes('overlayPinningGate') &&
        examWeb.includes('shouldShowStrictGate') &&
        !examWeb.includes('examMode == UrlClassifier.ExamMode.SIBELAJAR && !isPinned'),
    },
    {
      id: 'top-bar-clock-signal',
      stage: 'Tahap 2 · Top Bar 38dp',
      title: 'Jam Digital Lokal (TextClock HH:mm) & Titik Sinyal Real-Time',
      description: 'Top Bar 38dp menampilkan TextClock HH:mm, titik sinyal 8dp online/offline via ConnectivityManager.NetworkCallback, serta ikon vektor bebas emoji.',
      filePath: 'app/src/main/res/layout/activity_exam_web.xml',
      passed:
        examLayout.includes('38dp') &&
        examLayout.includes('clockExamTime') &&
        examLayout.includes('viewNetworkStatusDot') &&
        examWeb.includes('ConnectivityManager.NetworkCallback') &&
        dotOnline.includes('@color/emerald_primary_light') &&
        dotOffline.includes('@color/status_error_dark'),
    },
    {
      id: 'google-form-submit-banner',
      stage: 'Tahap 2 · Google Form Dual-Engine',
      title: 'Deteksi /formResponse & Banner Keluar Aman',
      description: 'Menangkap penyelesaian Google Form otomatis dan mengubah tombol pengawas menjadi Keluar Aman.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/utils/UrlClassifier.kt',
      passed:
        urlClassifier.includes('isGoogleFormSubmitted') &&
        urlClassifier.includes('/formresponse') &&
        examLayout.includes('bannerExamSubmitted'),
    },

    // Tahap 3: Anti-Korban & Pengawas
    {
      id: 'pin-salted-sha256',
      stage: 'Tahap 3 · Keamanan PIN Pengawas',
      title: 'PIN Pengawas Salted SHA-256 + Constant-Time Equals',
      description: 'Menyimpan hash PIN lokal dengan 16-byte SecureRandom salt dan pembandingan MessageDigest.isEqual.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/utils/PinSecurityHelper.kt',
      passed:
        pinHelper.includes('SHA-256') &&
        pinHelper.includes('SecureRandom') &&
        pinHelper.includes('MessageDigest.isEqual'),
    },
    {
      id: 'pin-two-layer-multischool',
      stage: 'Tahap 3 · Sistem 2-Lapis Multi-Sekolah',
      title: 'Synced School PIN + PIN Darurat Harian Per Sekolah',
      description: 'Mendukung SAPADIDIK_PIN_SYNC_V1 terisolasi per host portal & SAPADIDIK_SAFE_DAILY_V1 dengan mematikan PIN 2026 pasca sinkron.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/utils/PinSecurityHelper.kt',
      passed:
        pinHelper.includes('SAPADIDIK_PIN_SYNC_V1:') &&
        pinHelper.includes('SAPADIDIK_SAFE_DAILY_V1:') &&
        pinHelper.includes('isSchoolSynced'),
    },
    {
      id: 'pin-progressive-delay',
      stage: 'Tahap 3 · Operation Iron Gate',
      title: 'Progressive Delay PIN Offline (3x = 5 dtk, 5x = 15 dtk)',
      description: 'Mencegah brute-force PIN offline dengan SystemClock.elapsedRealtime() di Beranda maupun Layar Ujian.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/utils/PinSecurityHelper.kt',
      passed:
        pinHelper.includes('FIRST_COOLDOWN_MS = 5_000L') &&
        pinHelper.includes('SECOND_COOLDOWN_MS = 15_000L') &&
        pinHelper.includes('SystemClock.elapsedRealtime()') &&
        examWeb.includes('recordFailedPinAttempt') &&
        launcher.includes('recordFailedPinAttempt'),
    },
    {
      id: 'focus-blur-debounce',
      stage: 'Tahap 3 · Anti-Korban Siswa',
      title: 'Focus Blur Debounce 2.5 Detik & Pengecualian Pengawas',
      description: 'Notifikasi sistem singkat tidak langsung menghukum siswa; dialog pengawas & Wi-Fi dikecualikan.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/ui/ExamWebActivity.kt',
      passed:
        examWeb.includes('FOCUS_BLUR_DEBOUNCE_MS = 2_500L') &&
        examWeb.includes('isTransitioningSupervisorDialog'),
    },
    {
      id: 'battery-receiver',
      stage: 'Tahap 3 · Pemantau Baterai',
      title: 'BatteryStateReceiver <= 15% Tanpa WAKE_LOCK',
      description: 'Memberi indikator baterai lemah di Top Bar tanpa izin WAKE_LOCK.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/core/BatteryStateReceiver.kt',
      passed:
        batteryReceiver.includes('ACTION_BATTERY_CHANGED') &&
        examLayout.includes('tvLowBatteryIndicator'),
    },
    {
      id: 'supervisor-wifi-scrollview',
      stage: 'Tahap 3 · Menu Pengawas',
      title: 'Menu Pengawas ScrollView + Pengaturan Wi-Fi Aman',
      description: 'Dialog menu pengawas dibungkus ScrollView dengan tombol Wi-Fi darurat yang mengunci ulang otomatis.',
      filePath: 'app/src/main/res/layout/dialog_supervisor_menu.xml',
      passed:
        menuLayout.includes('<ScrollView') &&
        menuLayout.includes('btnSupervisorWifiSettings') &&
        examWeb.includes('handleReturnFromWifiSettings'),
    },

    // Tahap 4: Beranda, QR, Auto-Update & Build
    {
      id: 'launcher-host-isolation',
      stage: 'Tahap 4 · Beranda Akademik',
      title: 'Isolasi Host Portal & QR Kartu Login Siswa',
      description: 'Beranda meneruskan portalHost tersimpan saat verifikasi PIN dan QRScanner mendeteksi kartu login siswa.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/ui/LauncherActivity.kt',
      passed:
        launcher.includes('portalHost') &&
        urlClassifier.includes('isStudentLoginCardQr') &&
        portalStore.includes('SharedPreferences'),
    },
    {
      id: 'qr-camerax-mlkit',
      stage: 'Tahap 4 · Pemindai QR',
      title: 'QRScannerActivity ZXing Offline + Senter',
      description: 'Pemindaian QR cepat 100% offline tanpa Google Play Services dan dukungan tombol senter di ruangan redup.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/ui/QRScannerActivity.kt',
      passed:
        qrScanner.includes('DecoratedBarcodeView') &&
        qrScanner.includes('onTorchOn'),
    },
    {
      id: 'auto-update-github',
      stage: 'Tahap 4 · Direct Auto-Update',
      title: 'In-App Direct Auto-Update GitHub SafeDidik',
      description: 'Mengecek version.json khusus di Beranda, meminta izin instalasi Android 8-14, & memasang via FileProvider.',
      filePath: 'app/src/main/java/com/sibelajar/safebrowser/utils/AppUpdateChecker.kt',
      passed:
        updateChecker.includes('https://raw.githubusercontent.com/adminpaibp1/SafeSiBelajar/main/version.json') &&
        updateChecker.includes('canRequestPackageInstalls') &&
        updateChecker.includes('FileProvider') &&
        launcher.includes('checkAppUpdateSilently') &&
        !examWeb.includes('checkAppUpdateSilently'),
    },
    {
      id: 'version-bump-v103',
      stage: 'Tahap 4 · Rilis v1.0.3',
      title: 'Sinkronisasi Versi v1.0.3 (versionCode 4)',
      description: 'app/build.gradle.kts dan version.json konsisten pada versionCode 4 dan versionName 1.0.3.',
      filePath: 'version.json',
      passed:
        appGradle.includes('versionCode = 4') &&
        appGradle.includes('versionName = "1.0.3"') &&
        versionJson.includes('"versionCode": 4') &&
        versionJson.includes('"versionName": "1.0.3"'),
    },
    {
      id: 'github-actions-release',
      stage: 'Tahap 4 · CI/CD GitHub Actions',
      title: 'Workflow Otomatis Build & Release APK',
      description: 'Membuat APK Rilis dan mengunggah aset ke GitHub Releases saat tag versi v* di-push.',
      filePath: '.github/workflows/build-release-apk.yml',
      passed:
        workflowYml.includes('assembleStandardRelease') ||
        workflowYml.includes('assembleRelease'),
    },

    // Theme, Resources, ViewBinding & Gradle
    {
      id: 'daynight-palette',
      stage: 'Tema DayNight & UI',
      title: 'Palet Warna Emerald & Slate DayNight Konsisten',
      description: 'colors.xml dan values-night/colors.xml selaras dengan tema Material3 DayNight.',
      filePath: 'app/src/main/res/values/colors.xml',
      passed:
        colorsDay.includes('#047857') &&
        colorsNight.includes('#052E2B') &&
        themesDay.includes('Theme.Material3.DayNight') &&
        themesNight.includes('Theme.Material3.DayNight'),
    },
    {
      id: 'viewbinding-ids-launcher',
      stage: 'XML Layout & ViewBinding',
      title: 'Integritas ID ViewBinding activity_launcher.xml',
      description: 'Memastikan seluruh ID tombol Scan QR, Portal Tersimpan, Accordion, dan Pengawas tersedia.',
      filePath: 'app/src/main/res/layout/activity_launcher.xml',
      passed:
        launcherLayout.includes('btnScanQr') &&
        launcherLayout.includes('cardSavedPortal') &&
        launcherLayout.includes('btnToggleManualAccordion') &&
        launcherLayout.includes('btnSupervisorPinSettings'),
    },
    {
      id: 'viewbinding-ids-exam',
      stage: 'XML Layout & ViewBinding',
      title: 'Integritas ID ViewBinding activity_exam_web.xml',
      description: 'Memastikan ID WebView, Top Bar 38dp, ProgressBar, Offline Overlay, dan Pinning Gate tersedia.',
      filePath: 'app/src/main/res/layout/activity_exam_web.xml',
      passed:
        examLayout.includes('webViewContainer') &&
        examLayout.includes('examTopBar') &&
        examLayout.includes('btnSafeReload') &&
        examLayout.includes('btnProctorExit') &&
        examLayout.includes('overlayOfflineRecovery'),
    },
    {
      id: 'strings-cooldown-signals',
      stage: 'Resources Bahasa Indonesia',
      title: 'Kelengkapan String Status Sinyal & Cooldown PIN',
      description: 'strings.xml memuat label online/offline Top Bar serta pesan cooldown PIN 5/15 detik.',
      filePath: 'app/src/main/res/values/strings.xml',
      passed:
        stringsXml.includes('exam_status_online') &&
        stringsXml.includes('exam_status_offline') &&
        stringsXml.includes('supervisor_pin_cooldown'),
    },
    {
      id: 'png-aapt2-naming',
      stage: 'Aset Brand & AAPT2',
      title: 'Penamaan PNG AAPT2 Lowercase & Tanpa Duplikat Stem',
      description: 'Aset PNG hanya memakai huruf kecil/garis bawah dan terhindar dari bentrok stem.',
      filePath: 'app/src/main/res/drawable/logo_safesibelajar.png',
      passed:
        Boolean(files['app/src/main/res/drawable/logo_safesibelajar.png']) &&
        Boolean(files['app/src/main/res/drawable/ic_launcher_safesibelajar.png']) &&
        (files['app/src/main/res/drawable/logo_safesibelajar.png']?.sizeBytes ?? 0) < 80 * 1024 &&
        (files['app/src/main/res/drawable/ic_launcher_safesibelajar.png']?.sizeBytes ?? 0) < 80 * 1024,
    },
    {
      id: 'gradle-sdk-config',
      stage: 'Gradle & Build',
      title: 'Konfigurasi minSdk 26 / targetSdk 34 / ViewBinding',
      description: 'Kompatibel dengan perangkat siswa Android 8.0 hingga Android 14+.',
      filePath: 'app/build.gradle.kts',
      passed:
        appGradle.includes('minSdk = 26') &&
        appGradle.includes('targetSdk = 34') &&
        appGradle.includes('viewBinding = true'),
    },
    {
      id: 'gradle-wrapper-complete',
      stage: 'Gradle & Build',
      title: 'Gradle Wrapper Lengkap (gradlew + JAR + Properties)',
      description: 'Siap langsung Sync & Build APK tanpa perlu menginstal Gradle manual.',
      filePath: 'gradle/wrapper/gradle-wrapper.properties',
      passed:
        Boolean(files['gradlew']) &&
        Boolean(files['gradlew.bat']) &&
        Boolean(files['gradle/wrapper/gradle-wrapper.jar']) &&
        Boolean(files['gradle/wrapper/gradle-wrapper.properties']),
    },
    {
      id: 'root-settings-gradle',
      stage: 'Gradle & Build',
      title: 'Konfigurasi Root Gradle & Settings Repository',
      description: 'Mendefinisikan plugin AGP/Kotlin serta repositori google() & mavenCentral().',
      filePath: 'settings.gradle.kts',
      passed:
        rootGradle.includes('com.android.application') &&
        settingsGradle.includes('rootProject.name = "SafeDidik"') &&
        gradleProps.includes('android.useAndroidX=true'),
    },
    {
      id: 'fileprovider-paths',
      stage: 'Manifest & FileProvider',
      title: 'Jalur FileProvider Terbatas & Aman',
      description: 'Membatasi akses berkas kamera upload & APK cache hanya pada direktori aplikasi internal.',
      filePath: 'app/src/main/res/xml/file_paths.xml',
      passed: getFileContent(files, 'app/src/main/res/xml/file_paths.xml').includes('cache-path'),
    },
  ];

  return checks;
}
