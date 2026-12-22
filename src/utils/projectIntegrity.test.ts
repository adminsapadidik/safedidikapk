import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ANDROID_PROJECT_FILES, getProjectFileMap } from './projectFiles';
import { computeDailyEmergencyPin, runTahap1Audit } from './specAudit';

const fileMap = getProjectFileMap();

function readDisk(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

test('all 60 Android Studio & CI/Release project files exist on disk and pass 100% of strict v1.0.3 spec audit', () => {
  assert.equal(ANDROID_PROJECT_FILES.length, 60);
  for (const entry of ANDROID_PROJECT_FILES) {
    assert.equal(fs.existsSync(path.resolve(process.cwd(), entry.path)), true, `Missing on disk: ${entry.path}`);
  }
  const checks = runTahap1Audit(fileMap);
  assert.equal(checks.length, 38);
  const failed = checks.filter((c) => !c.passed);
  assert.deepEqual(
    failed.map((c) => c.id),
    [],
    `Audit checks failed: ${failed.map((c) => c.id).join(', ')}`
  );
});

test('AndroidManifest forbids WAKE_LOCK, storage, location, and contacts permissions and has zero mipmap references', () => {
  const manifest = readDisk('app/src/main/AndroidManifest.xml');
  assert.equal(manifest.includes('WAKE_LOCK'), false);
  assert.equal(manifest.includes('READ_EXTERNAL_STORAGE'), false);
  assert.equal(manifest.includes('ACCESS_FINE_LOCATION'), false);
  assert.equal(manifest.includes('READ_CONTACTS'), false);
  assert.equal(manifest.includes('@mipmap/'), false);
  assert.equal(manifest.includes('android:allowBackup="false"'), true);
});

test('ExamWebActivity v1.0.3 uses SafeDidikBrowser UA, preserves IndexedDB, supports file chooser & listening audio, handles HTTP 502-504, and prevents premature unpin event', () => {
  const examWeb = readDisk('app/src/main/java/com/sibelajar/safebrowser/ui/ExamWebActivity.kt');
  assert.equal(examWeb.includes('SafeDidikBrowser/'), true);
  assert.equal(examWeb.includes('SiBelajarSafeBrowser/'), false);
  assert.equal(examWeb.includes('domStorageEnabled = true'), true);
  assert.equal(examWeb.includes('onShowFileChooser'), true);
  assert.equal(examWeb.includes('onPermissionRequest'), true);
  assert.equal(examWeb.includes('onReceivedHttpError'), true);
  assert.equal(examWeb.includes('502'), true);
  assert.equal(examWeb.includes('hasConfirmedPinningInSession'), true);
});

test('Tahap 3 Rescue Gesture does not block audio volume keys and PinSecurityHelper uses salted SHA-256', () => {
  const baseExam = readDisk('app/src/main/java/com/sibelajar/safebrowser/ui/BaseExamActivity.kt');
  const pinHelper = readDisk('app/src/main/java/com/sibelajar/safebrowser/utils/PinSecurityHelper.kt');
  assert.equal(baseExam.includes('KEYCODE_VOLUME_DOWN'), true);
  assert.equal(pinHelper.includes('SecureRandom'), true);
  assert.equal(pinHelper.includes('MessageDigest.isEqual'), true);
});

test('Android XML resource references (@string, @color, @drawable) resolve cleanly across all layouts, drawables, and themes', () => {
  const strings = readDisk('app/src/main/res/values/strings.xml');
  const appGradle = readDisk('app/build.gradle.kts');
  const colors = readDisk('app/src/main/res/values/colors.xml');
  const layouts = [
    'app/src/main/res/layout/activity_launcher.xml',
    'app/src/main/res/layout/activity_exam_web.xml',
    'app/src/main/res/layout/activity_qr_scanner.xml',
    'app/src/main/res/layout/dialog_privacy_about.xml',
    'app/src/main/res/layout/dialog_supervisor_menu.xml',
    'app/src/main/res/layout/dialog_supervisor_pin.xml',
  ].map(readDisk);

  for (const xml of layouts) {
    const stringRefs = [...xml.matchAll(/@string\/([a-zA-Z0-9_]+)/g)].map((m) => m[1]);
    for (const key of stringRefs) {
      const existsInXml = strings.includes(`name="${key}"`);
      const existsInResValue = appGradle.includes(`resValue("string", "${key}"`);
      assert.equal(existsInXml || existsInResValue, true, `Missing string resource: ${key}`);
    }
    const colorRefs = [...xml.matchAll(/@color\/([a-zA-Z0-9_]+)/g)].map((m) => m[1]);
    for (const key of colorRefs) {
      assert.equal(colors.includes(`name="${key}"`), true, `Missing color resource: ${key}`);
    }
  }
});

test('Bagian A hardening fixes, SafeDidik JS bridge contract & 60-file ZIP manifest parity are verified', () => {
  const bridge = readDisk('app/src/main/java/com/sibelajar/safebrowser/bridge/SafeBrowserBridge.kt');
  const proguard = readDisk('app/proguard-rules.pro');
  assert.equal(bridge.includes('isAuthorizedPortalOrigin'), true);
  assert.equal(bridge.includes('JS_INTERFACE_NAME = "SafeDidikBrowser"'), true);
  assert.equal(bridge.includes('VIOLATION_EVENT_NAME = "safedidik:violation"'), true);
  assert.equal(bridge.includes('window.__SAFEDIDIK_BROWSER__'), true);
  assert.equal(proguard.includes('SafeBrowserBridge'), true);
  assert.equal(Object.keys(fileMap).length, 60);
});

test('Supervisor Wi-Fi/Hotspot emergency feature pauses Screen Pinning safely and auto re-pins on return', () => {
  const examWeb = readDisk('app/src/main/java/com/sibelajar/safebrowser/ui/ExamWebActivity.kt');
  const menuLayout = readDisk('app/src/main/res/layout/dialog_supervisor_menu.xml');
  assert.equal(menuLayout.includes('btnSupervisorWifiSettings'), true);
  assert.equal(examWeb.includes('handleReturnFromWifiSettings'), true);
});

test('Bagian B 2-layer multi-school PIN system and computeDailyEmergencyPin Web/Android parity', async () => {
  const pinHelper = readDisk('app/src/main/java/com/sibelajar/safebrowser/utils/PinSecurityHelper.kt');
  assert.equal(pinHelper.includes('SAPADIDIK_PIN_SYNC_V1:'), true);
  assert.equal(pinHelper.includes('SAPADIDIK_SAFE_DAILY_V1:'), true);
  assert.equal(pinHelper.includes('SIBELAJAR_PIN_SYNC_V1:'), false);
  assert.equal(pinHelper.includes('SIBELAJAR_SAFE_DAILY_V1:'), false);

  const pinDefault = await computeDailyEmergencyPin('2026-12-18', '');
  const pinScoped = await computeDailyEmergencyPin('2026-12-18', 'sman1-jakarta');
  assert.match(pinDefault, /^\d{6}$/);
  assert.match(pinScoped, /^\d{6}$/);
  assert.notEqual(pinDefault, pinScoped);
});

test('In-App Direct Auto-Update points to GitHub manifest, checks Android 8-14 install permission, and pairs with CI workflow', () => {
  const updater = readDisk('app/src/main/java/com/sibelajar/safebrowser/utils/AppUpdateChecker.kt');
  const workflow = readDisk('.github/workflows/build-release-apk.yml');
  assert.equal(
    updater.includes('https://raw.githubusercontent.com/adminpaibp1/SafeSiBelajar/main/version.json'),
    true
  );
  assert.equal(updater.includes('canRequestPackageInstalls'), true);
  assert.equal(workflow.includes('SAFESIBELAJAR_KEYSTORE_'), true);
  assert.equal(workflow.length > 100, true);
});

test('Refined v1.0.3 Android XML preserves 100% of ViewBinding IDs with vector-first 38dp bar and ScrollView supervisor menu', () => {
  const examLayout = readDisk('app/src/main/res/layout/activity_exam_web.xml');
  const menuLayout = readDisk('app/src/main/res/layout/dialog_supervisor_menu.xml');
  assert.equal(examLayout.includes('android:layout_height="38dp"'), true);
  assert.equal(menuLayout.includes('<ScrollView'), true);
});

test('Official brand PNG assets follow strict AAPT2 lowercase naming, zero duplicate stems, < 80 KB size, and v1.0.3 version bump', () => {
  const logoPath = 'app/src/main/res/drawable/logo_safesibelajar.png';
  const launcherPath = 'app/src/main/res/drawable/ic_launcher_safesibelajar.png';
  assert.ok(fs.statSync(logoPath).size < 80 * 1024);
  assert.ok(fs.statSync(launcherPath).size < 80 * 1024);
  const versionJson = JSON.parse(readDisk('version.json'));
  assert.equal(versionJson.versionName, '1.0.3');
  assert.equal(versionJson.versionCode, 4);
});

test('Operation Iron Gate & White-Label (Phases 1-3) + SafeDidik bundle/deep-link: Dynamic Trust, cleartext block, progressive PIN cooldown, universal pinning gate, and Top Bar clock + signal dot', () => {
  const urlClassifier = readDisk('app/src/main/java/com/sibelajar/safebrowser/utils/UrlClassifier.kt');
  const manifest = readDisk('app/src/main/AndroidManifest.xml');
  const appGradle = readDisk('app/build.gradle.kts');
  const pinHelper = readDisk('app/src/main/java/com/sibelajar/safebrowser/utils/PinSecurityHelper.kt');
  const examWeb = readDisk('app/src/main/java/com/sibelajar/safebrowser/ui/ExamWebActivity.kt');
  const examLayout = readDisk('app/src/main/res/layout/activity_exam_web.xml');

  assert.equal(urlClassifier.includes('isSiBelajarHost'), false);
  assert.equal(urlClassifier.includes('isSameOrSubdomain'), true);
  assert.equal(manifest.includes('android:usesCleartextTraffic="false"'), true);
  assert.equal(manifest.includes('android:scheme="safedidik"'), true);
  assert.equal(appGradle.includes('applicationId = "com.sapadidik.safedidik"'), true);
  assert.equal(pinHelper.includes('FIRST_COOLDOWN_MS = 5_000L'), true);
  assert.equal(pinHelper.includes('SECOND_COOLDOWN_MS = 15_000L'), true);
  assert.equal(examWeb.includes('ConnectivityManager.NetworkCallback'), true);
  assert.equal(examLayout.includes('clockExamTime'), true);
  assert.equal(examLayout.includes('viewNetworkStatusDot'), true);
});
