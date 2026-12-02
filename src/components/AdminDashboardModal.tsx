// ============================================================
// MBsG — Admin / Guru Monitoring Dashboard Modal
// Allows teachers/admins to monitor all student accounts by
// class, inspect each student's full name, game/subject progress,
// stages reached, accuracy & composite score, and export CSV/JSON.
// ============================================================

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Copy,
  Database,
  Download,
  FileSpreadsheet,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Swords,
  Trash2,
  Upload,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type { StudentProgress } from '../types';
import {
  deleteStudentAccount,
  getAllStudents,
  importStudentsToLocal,
  pushLocalStudentsToCloud,
} from '../services/progressService';
import { pushLocalTeacherAppsToCloud } from '../services/catalogSyncService';
import {
  computeAccuracy,
  computeClassSummaries,
  computeStudentScore,
  filterStudentsForAdmin,
  getDisplayClassName,
  getStageProgressLabel,
  getStudentGameList,
  getStudentStageBreakdown,
  getUniqueClasses,
  parseStudentsImportJson,
  studentsToCsv,
} from '../services/studentAnalytics';
import {
  clearCustomFirebaseConfig,
  getFirebaseConfig,
  getFirebaseConfigSource,
  isFirebaseConfigured,
  loginAdminWithEmail,
  logoutAdmin,
  saveCustomFirebaseConfig,
  subscribeAdminAuth,
  testFirestoreConnection,
  type FirebaseAdminUser,
} from '../services/firebase';
import {
  FIRESTORE_RULES_TEMPLATE,
  parseFirebaseConfigSnippet,
} from '../services/firebaseHelpers';

interface AdminDashboardModalProps {
  activeStudent: StudentProgress | null;
  onClose: () => void;
  onActiveStudentDeleted?: () => void;
}

function formatLastActive(ts: number): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '-';
  }
}

const PAGE_SIZE = 25;

function gradeToneClass(percent: number | null): string {
  if (percent === null) return 'border-slate-200 bg-slate-50 text-slate-400';
  if (percent >= 80) return 'border-emerald-200 bg-emerald-50 text-emerald-800';
  if (percent >= 60) return 'border-amber-200 bg-amber-50 text-amber-800';
  return 'border-rose-200 bg-rose-50 text-rose-700';
}

export function AdminDashboardModal({
  activeStudent,
  onClose,
  onActiveStudentDeleted,
}: AdminDashboardModalProps) {
  const [authReady, setAuthReady] = useState(false);
  const [adminUser, setAdminUser] = useState<FirebaseAdminUser | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [students, setStudents] = useState<StudentProgress[]>([]);
  const [source, setSource] = useState<'firebase' | 'local'>('local');
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedStudentKey, setSelectedStudentKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Optional user-owned Firebase setup drawer (for teachers who want cloud sync later)
  const existingCfg = getFirebaseConfig();
  const [showCloudSetup, setShowCloudSetup] = useState(false);
  const [fbSnippet, setFbSnippet] = useState('');
  const [fbApiKey, setFbApiKey] = useState(existingCfg?.apiKey ?? '');
  const [fbProjectId, setFbProjectId] = useState(existingCfg?.projectId ?? '');
  const [fbAuthDomain, setFbAuthDomain] = useState(existingCfg?.authDomain ?? '');
  const [fbStorageBucket, setFbStorageBucket] = useState(existingCfg?.storageBucket ?? '');
  const [fbMessagingSenderId, setFbMessagingSenderId] = useState(
    existingCfg?.messagingSenderId ?? ''
  );
  const [fbAppId, setFbAppId] = useState(existingCfg?.appId ?? '');
  const [fbTesting, setFbTesting] = useState(false);
  const [fbSyncing, setFbSyncing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeAdminAuth((user) => {
      setAdminUser(user);
      setAuthReady(true);
      if (!user) {
        setStudents([]);
        setSelectedStudentKey(null);
      }
    });
    return unsubscribe;
  }, []);

  const refreshData = async () => {
    setLoading(true);
    try {
      const res = await getAllStudents();
      setStudents(res.entries);
      setSource(res.source);
      setCloudError(res.cloudError ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authReady || !adminUser) return;
    refreshData();
  }, [authReady, adminUser, activeStudent]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await loginAdminWithEmail(loginEmail, loginPassword);
      if (!res.ok) {
        setLoginError(res.error ?? 'Gagal masuk sebagai admin.');
      } else {
        setLoginPassword('');
        setStatusMessage(null);
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAdminLogout = async () => {
    await logoutAdmin();
    setStudents([]);
    setSelectedStudentKey(null);
    setStatusMessage(null);
  };

  useEffect(() => {
    setPage(1);
  }, [classFilter, searchQuery]);

  const classes = useMemo(() => getUniqueClasses(students), [students]);
  const classSummaries = useMemo(() => computeClassSummaries(students), [students]);

  const filteredStudents = useMemo(
    () =>
      filterStudentsForAdmin(students, {
        classFilter,
        searchQuery,
      }),
    [students, classFilter, searchQuery]
  );

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedStudents = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, safePage]);

  const selectedStudent = useMemo(
    () => filteredStudents.find((s) => s.usernameKey === selectedStudentKey) ?? null,
    [filteredStudents, selectedStudentKey]
  );

  // Aggregate metrics for currently filtered view
  const totalCount = filteredStudents.length;
  const avgAccuracy =
    totalCount > 0
      ? Math.round(
          filteredStudents.reduce((acc, s) => acc + computeAccuracy(s), 0) / totalCount
        )
      : 0;
  const totalKillsAll = filteredStudents.reduce((acc, s) => acc + (s.totalKills ?? 0), 0);
  const totalStagesCleared = filteredStudents.reduce(
    (acc, s) => acc + (s.completedStages?.length ?? 0),
    0
  );

  const triggerDownload = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = studentsToCsv(filteredStudents);
    const suffix = classFilter === 'Semua' ? 'semua-kelas' : classFilter.toLowerCase().replace(/\s+/g, '-');
    triggerDownload(`mbsg-progres-${suffix}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
    setStatusMessage(`Berhasil mengunduh data CSV (${filteredStudents.length} peserta).`);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        platform: 'MBsG',
        exportedAt: new Date().toISOString(),
        students,
      },
      null,
      2
    );
    triggerDownload('mbsg-backup-siswa.json', payload, 'application/json');
    setStatusMessage(`Backup JSON berhasil diunduh (${students.length} akun peserta).`);
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseStudentsImportJson(text);
      const count = importStudentsToLocal(parsed);
      await refreshData();
      setStatusMessage(`Berhasil menggabungkan ${count} data peserta dari file backup.`);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'Gagal membaca file JSON backup siswa.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleDeleteStudent = async (usernameKey: string, name: string) => {
    const { deletedFromCloud } = await deleteStudentAccount(usernameKey);
    if (selectedStudentKey === usernameKey) setSelectedStudentKey(null);
    if (activeStudent?.usernameKey === usernameKey) {
      onActiveStudentDeleted?.();
    }
    await refreshData();
    setStatusMessage(
      deletedFromCloud
        ? `Akun "${name}" telah dihapus dari perangkat lokal dan Firestore.`
        : `Akun lokal "${name}" telah dihapus dari daftar perangkat ini.`
    );
  };

  const handleSnippetPaste = (raw: string) => {
    setFbSnippet(raw);
    const parsed = parseFirebaseConfigSnippet(raw);
    if (parsed) {
      setFbApiKey(parsed.apiKey);
      setFbProjectId(parsed.projectId);
      setFbAuthDomain(parsed.authDomain ?? '');
      setFbStorageBucket(parsed.storageBucket ?? '');
      setFbMessagingSenderId(parsed.messagingSenderId ?? '');
      setFbAppId(parsed.appId ?? '');
      setStatusMessage(
        `Konfigurasi proyek "${parsed.projectId}" terdeteksi otomatis. Klik "Simpan & Tes Koneksi".`
      );
    }
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULES_TEMPLATE);
      setStatusMessage(
        'Aturan firestore.rules berhasil disalin. Tempel di Firebase Console → Firestore Database → Rules lalu klik Publish.'
      );
    } catch {
      triggerDownload('firestore.rules', FIRESTORE_RULES_TEMPLATE, 'text/plain;charset=utf-8');
      setStatusMessage('File firestore.rules telah diunduh untuk ditempel di Firebase Console.');
    }
  };

  const handleSyncLocalToCloud = async () => {
    setFbSyncing(true);
    try {
      const [studentSync, appSync] = await Promise.all([
        pushLocalStudentsToCloud(),
        pushLocalTeacherAppsToCloud(),
      ]);
      await refreshData();
      if (studentSync.error && studentSync.uploaded === 0) {
        setStatusMessage(`Sinkronisasi gagal: ${studentSync.error}`);
      } else {
        setStatusMessage(
          `Sinkronisasi selesai: ${studentSync.uploaded} akun peserta & ${appSync.uploaded} media guru tersimpan ke Firestore.`
        );
      }
    } finally {
      setFbSyncing(false);
    }
  };

  const handleSaveCloud = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbApiKey.trim() || !fbProjectId.trim()) return;
    saveCustomFirebaseConfig({
      apiKey: fbApiKey.trim(),
      projectId: fbProjectId.trim(),
      authDomain: fbAuthDomain.trim() || undefined,
      storageBucket: fbStorageBucket.trim() || undefined,
      messagingSenderId: fbMessagingSenderId.trim() || undefined,
      appId: fbAppId.trim() || undefined,
    });
    setFbTesting(true);
    const res = await testFirestoreConnection();
    setFbTesting(false);
    if (res.ok) {
      setStatusMessage(
        'Terhubung ke Firebase Firestore! Data peserta & media guru lintas perangkat kini aktif.'
      );
      await refreshData();
    } else {
      setStatusMessage(`Koneksi Firestore gagal: ${res.error}`);
    }
  };

  if (!authReady) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Memeriksa sesi admin"
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      >
        <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 shadow-2xl">
          Memeriksa sesi autentikasi admin...
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Login Panel Admin dan Guru MBsG"
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>Akses Terproteksi · Firebase Auth</span>
              </div>
              <h2 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900">
                Login Panel Admin &amp; Guru
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup login admin"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4 px-6 py-5">
            <p className="text-xs leading-relaxed text-slate-600">
              Masuk menggunakan akun <strong>Email &amp; Kata Sandi</strong> yang sudah Anda
              daftarkan di Firebase Authentication proyek{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] font-semibold text-slate-800">
                {existingCfg?.projectId ?? 'Firebase'}
              </code>
              .
            </p>

            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Email Admin / Guru
              </label>
              <input
                id="admin-login-email"
                type="email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="nama@sekolah.sch.id"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Kata Sandi
              </label>
              <input
                id="admin-login-password"
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
              />
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
              >
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn || !loginEmail.trim() || !loginPassword}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {loggingIn ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}
            </button>

            <p className="border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500">
              Khusus guru/admin. Tidak ada tombol daftar mandiri di aplikasi ini agar siswa tidak
              dapat membuat akun admin sendiri.
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panel Pemantauan Admin dan Guru MBsG"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 backdrop-blur-[2px] sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[93dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        {/* Header */}
        <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-sky-700">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 shrink-0" />
                  <span>Panel Pemantauan Admin &amp; Guru</span>
                </span>
                <span aria-hidden="true" className="hidden text-slate-300 sm:inline">
                  ·
                </span>
                <span className="font-medium text-slate-500">
                  Sumber: {source === 'firebase' ? 'Database Cloud (Firebase)' : 'Penyimpanan Lokal Perangkat'}
                </span>
                <span aria-hidden="true" className="hidden text-slate-300 sm:inline">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>{adminUser.email ?? 'Admin Terautentikasi'}</span>
                </span>
              </div>
              <h2 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                Rekap Akun Peserta, Kelas, Progres Game &amp; Skor
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleAdminLogout}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-100 whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar Admin
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup panel admin"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredStudents.length === 0}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-600 hover:text-sky-700 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              Unduh CSV
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              disabled={students.length === 0}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-600 hover:text-sky-700 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-sky-600" />
              Backup JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-600 hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5 text-amber-600" />
              Impor JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJsonFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => setShowCloudSetup((v) => !v)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                source === 'firebase'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : cloudError
                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:border-amber-400'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
              }`}
            >
              {source === 'firebase' ? (
                <>
                  <Cloud className="h-3.5 w-3.5" /> Cloud Terhubung
                </>
              ) : cloudError ? (
                <>
                  <CloudOff className="h-3.5 w-3.5" /> Cloud Terblokir (Rules)
                </>
              ) : (
                <>
                  <CloudOff className="h-3.5 w-3.5" /> Hubungkan DB Sendiri
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Transparent Storage / Firestore Rules Notice */}
          {source === 'local' && cloudError ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950">
              <div className="font-bold text-amber-900">
                Firestore ({existingCfg?.projectId ?? 'Firebase'}) menolak akses baca/tulis (Missing or insufficient permissions)
              </div>
              <p className="mt-1 text-amber-900/90">
                Konfigurasi Firebase sudah terpasang, tetapi aturan default Firestore masih memblokir
                aplikasi sehingga database masih kosong. Buka{' '}
                <strong>Firebase Console → Firestore Database → Rules</strong>, tempel aturan di bawah,
                lalu klik <strong>Publish</strong>. Setelah itu data akun siswa otomatis terekam.
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyRules}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-800"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin firestore.rules
                </button>
                <button
                  type="button"
                  onClick={refreshData}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Tes Koneksi Ulang
                </button>
              </div>
            </div>
          ) : (
            source === 'local' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
                <strong className="text-slate-900">Mode Penyimpanan Lokal Aktif:</strong> Data akun
                peserta saat ini tersimpan di browser perangkat ini. Untuk menggabungkan hasil dari
                beberapa komputer lab, gunakan tombol{' '}
                <strong className="text-slate-900">Backup JSON</strong> lalu{' '}
                <strong className="text-slate-900">Impor JSON</strong> di perangkat guru, atau
                sambungkan proyek Firebase Anda sendiri melalui tombol{' '}
                <strong className="text-slate-900">Hubungkan DB Sendiri</strong>.
              </div>
            )
          )}

          {statusMessage && (
            <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-900">
              {statusMessage}
            </div>
          )}

          {/* Optional Self-Owned Firebase Config Form */}
          {showCloudSetup && (
            <form
              onSubmit={handleSaveCloud}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Database className="h-4 w-4 text-sky-600" />
                  <span>Hubungkan Firebase Firestore Sendiri (Siap Pakai)</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRules}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-sky-600 hover:text-sky-700"
                >
                  <Copy className="h-3.5 w-3.5 text-sky-600" />
                  Salin firestore.rules
                </button>
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-600">
                Koleksi <code className="rounded bg-white px-1 py-0.5 text-sky-700">students</code>{' '}
                (akun, kelas, progres &amp; skor) dan{' '}
                <code className="rounded bg-white px-1 py-0.5 text-sky-700">platform_apps</code>{' '}
                (media guru) sudah siap. Tempel langsung potongan{' '}
                <code className="rounded bg-white px-1 py-0.5 text-slate-800">firebaseConfig</code>{' '}
                dari Firebase Console atau isi manual di bawah (juga mendukung{' '}
                <code className="rounded bg-white px-1 py-0.5 text-slate-800">.env</code>).
              </p>

              <div className="mt-3">
                <label
                  htmlFor="mbsg-fb-snippet"
                  className="mb-1 block text-[11px] font-semibold text-slate-700"
                >
                  Tempel Cepat kode firebaseConfig dari Firebase Console (opsional)
                </label>
                <textarea
                  id="mbsg-fb-snippet"
                  rows={3}
                  value={fbSnippet}
                  onChange={(e) => handleSnippetPaste(e.target.value)}
                  placeholder={'const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "...", ... };'}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-[11px] text-slate-900 outline-none focus:border-sky-600"
                />
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  aria-label="Firebase API Key"
                  placeholder="API Key *"
                  value={fbApiKey}
                  onChange={(e) => setFbApiKey(e.target.value)}
                  required
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
                />
                <input
                  type="text"
                  aria-label="Firebase Project ID"
                  placeholder="Project ID *"
                  value={fbProjectId}
                  onChange={(e) => setFbProjectId(e.target.value)}
                  required
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
                />
                <input
                  type="text"
                  aria-label="Firebase Auth Domain"
                  placeholder="Auth Domain (opsional)"
                  value={fbAuthDomain}
                  onChange={(e) => setFbAuthDomain(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
                />
                <input
                  type="text"
                  aria-label="Firebase Storage Bucket"
                  placeholder="Storage Bucket (opsional)"
                  value={fbStorageBucket}
                  onChange={(e) => setFbStorageBucket(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
                />
                <input
                  type="text"
                  aria-label="Firebase Messaging Sender ID"
                  placeholder="Messaging Sender ID (opsional)"
                  value={fbMessagingSenderId}
                  onChange={(e) => setFbMessagingSenderId(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
                />
                <input
                  type="text"
                  aria-label="Firebase App ID"
                  placeholder="App ID (opsional)"
                  value={fbAppId}
                  onChange={(e) => setFbAppId(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={fbTesting}
                  className="rounded-lg bg-emerald-600 px-3.5 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {fbTesting ? 'Menguji Koneksi...' : 'Simpan & Tes Koneksi'}
                </button>
                {isFirebaseConfigured() && (
                  <button
                    type="button"
                    disabled={fbSyncing}
                    onClick={handleSyncLocalToCloud}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-2 font-semibold text-sky-800 hover:bg-sky-100 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${fbSyncing ? 'animate-spin' : ''}`} />
                    {fbSyncing ? 'Menyinkronkan...' : 'Sinkronkan Lokal ke Cloud'}
                  </button>
                )}
                {getFirebaseConfigSource() === 'local' && (
                  <button
                    type="button"
                    onClick={async () => {
                      clearCustomFirebaseConfig();
                      setFbSnippet('');
                      setFbApiKey('');
                      setFbProjectId('');
                      setFbAuthDomain('');
                      setFbStorageBucket('');
                      setFbMessagingSenderId('');
                      setFbAppId('');
                      setShowCloudSetup(false);
                      await refreshData();
                      setStatusMessage('Konfigurasi Firebase dilepas. Kembali ke mode lokal.');
                    }}
                    className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    Lepas Koneksi
                  </button>
                )}
              </div>
            </form>
          )}

          {/* 4-Column Hairline KPI Summary */}
          <dl className="grid grid-cols-2 border-y border-slate-200 py-4 sm:grid-cols-4">
            <div className="border-r border-slate-200 pb-3 pr-4 sm:pb-0">
              <dt className="text-xs font-medium text-slate-500">Total Peserta</dt>
              <dd className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                {totalCount}
              </dd>
            </div>
            <div className="pb-3 pl-4 sm:border-r sm:border-slate-200 sm:px-5 sm:pb-0">
              <dt className="text-xs font-medium text-slate-500">Rata-Rata Nilai Chest</dt>
              <dd className="mt-1 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
                {avgAccuracy}%
              </dd>
            </div>
            <div className="border-r border-t border-slate-200 pt-3 pr-4 sm:border-t-0 sm:px-5 sm:pt-0">
              <dt className="text-xs font-medium text-slate-500">Total Kill Monster</dt>
              <dd className="mt-1 font-mono text-2xl font-extrabold text-rose-700 tabular-nums">
                {totalKillsAll}
              </dd>
            </div>
            <div className="border-t border-slate-200 pt-3 pl-4 sm:border-t-0 sm:pl-5 sm:pt-0">
              <dt className="text-xs font-medium text-slate-500">Total Stage Tuntas</dt>
              <dd className="mt-1 font-mono text-2xl font-extrabold text-amber-700 tabular-nums">
                {totalStagesCleared}
              </dd>
            </div>
          </dl>

          {/* Class Filter Tabs & Search */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter kelas">
              <button
                type="button"
                onClick={() => setClassFilter('Semua')}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  classFilter === 'Semua'
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                Semua Kelas ({students.length})
              </button>
              {classes.map((cls) => {
                const summary = classSummaries.find((c) => c.className === cls);
                const active = classFilter === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setClassFilter(cls)}
                    className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-sky-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {cls} ({summary?.studentCount ?? 0})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Cari nama peserta atau kelas"
                placeholder="Cari nama peserta..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600"
              />
            </div>
          </div>

          {/* Class Summary Strip (when >1 class exists) */}
          {classSummaries.length > 1 && classFilter === 'Semua' && (
            <div>
              <h3 className="mb-2 text-xs font-bold text-slate-700">Ringkasan per Kelas</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-2 font-semibold">Kelas</th>
                      <th className="px-4 py-2 font-semibold">Jumlah Peserta</th>
                      <th className="px-4 py-2 font-semibold">Rata-Rata Skor</th>
                      <th className="px-4 py-2 font-semibold">Rata-Rata Akurasi</th>
                      <th className="px-4 py-2 font-semibold">Stage Tuntas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {classSummaries.map((row) => (
                      <tr key={row.className} className="hover:bg-slate-50">
                        <td className="px-4 py-2 font-bold text-slate-900">
                          <button
                            type="button"
                            onClick={() => setClassFilter(row.className)}
                            className="text-sky-700 hover:underline"
                          >
                            {row.className}
                          </button>
                        </td>
                        <td className="px-4 py-2 text-slate-700">{row.studentCount} siswa</td>
                        <td className="px-4 py-2 font-mono font-semibold text-slate-900">
                          {row.avgScore}
                        </td>
                        <td className="px-4 py-2 font-semibold text-emerald-700">
                          {row.avgAccuracy}%
                        </td>
                        <td className="px-4 py-2 text-slate-700">{row.totalStagesCleared}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Main Student Accounts Table */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-700">
                Daftar Progres Peserta, Kill &amp; Nilai Chest per Stage (%)
              </h3>
              {totalPages > 1 && (
                <div className="flex items-center gap-2 text-[11px] text-slate-600 tabular-nums">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded border border-slate-300 bg-white px-2 py-0.5 font-semibold hover:border-sky-600 disabled:opacity-40"
                  >
                    ‹ Prev
                  </button>
                  <span>
                    Hal. {safePage}/{totalPages} ({filteredStudents.length} siswa)
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded border border-slate-300 bg-white px-2 py-0.5 font-semibold hover:border-sky-600 disabled:opacity-40"
                  >
                    Next ›
                  </button>
                </div>
              )}
            </div>
            {loading ? (
              <div className="rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                Memuat data peserta...
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  Belum ada data peserta yang tercatat.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Minta siswa masuk menggunakan nama lengkap dan kelas di halaman depan MBsG agar
                  progres, kill, dan nilai chest per stage otomatis muncul di sini.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Nama &amp; Kelas</th>
                      <th className="px-3.5 py-2.5 font-semibold">Progres Stage</th>
                      <th className="px-3.5 py-2.5 font-semibold">Kill</th>
                      <th className="px-3.5 py-2.5 font-semibold">Nilai Chest per Stage (%)</th>
                      <th className="px-3.5 py-2.5 font-semibold">Nilai Total</th>
                      <th className="px-3.5 py-2.5 font-semibold">Aktif</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {paginatedStudents.map((s) => {
                      const acc = computeAccuracy(s);
                      const breakdown = getStudentStageBreakdown(s);
                      const isSelected = selectedStudentKey === s.usernameKey;

                      return (
                        <tr
                          key={s.usernameKey}
                          className={`transition ${
                            isSelected ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <div className="font-bold text-slate-900">{s.username}</div>
                            <div className="text-[11px] font-medium text-slate-500">
                              {getDisplayClassName(s.className)}
                            </div>
                          </td>
                          <td className="px-3.5 py-3 text-slate-700">
                            <div className="font-semibold text-slate-900">
                              {s.completedStages.length}/3 Stage Tuntas
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {getStageProgressLabel(s)}
                            </div>
                          </td>
                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 font-mono font-bold text-rose-700">
                              <Swords className="h-3.5 w-3.5 shrink-0" />
                              {s.totalKills}
                            </span>
                          </td>
                          <td className="px-3.5 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {breakdown.map((st) => (
                                <span
                                  key={st.stageKey}
                                  title={`${st.stageTitle} (${st.topicLabel}) · ${st.puzzlesCorrect}/${st.puzzlesAttempted} benar · ${st.kills} kill`}
                                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] font-bold ${gradeToneClass(
                                    st.gradePercent
                                  )}`}
                                >
                                  <span>{st.stageShort}:</span>
                                  <span>
                                    {st.gradePercent !== null ? `${st.gradePercent}%` : '—'}
                                  </span>
                                  {st.cleared && (
                                    <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
                                  )}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <div
                              className={`font-mono text-sm font-extrabold ${
                                s.puzzlesAttempted === 0
                                  ? 'text-slate-400'
                                  : acc >= 80
                                    ? 'text-emerald-700'
                                    : acc >= 60
                                      ? 'text-amber-700'
                                      : 'text-rose-700'
                              }`}
                            >
                              {s.puzzlesAttempted > 0 ? `${acc}%` : '—'}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500">
                              {s.puzzlesCorrect}/{s.puzzlesAttempted} chest
                            </div>
                          </td>
                          <td className="px-3.5 py-3 text-slate-500 whitespace-nowrap">
                            {formatLastActive(s.updatedAt)}
                          </td>
                          <td className="px-3.5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedStudentKey(isSelected ? null : s.usernameKey)
                                }
                                className="font-semibold text-sky-700 hover:underline"
                              >
                                {isSelected ? 'Tutup' : 'Rapor'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteStudent(s.usernameKey, s.username)}
                                aria-label={`Hapus akun ${s.username}`}
                                className="text-slate-400 transition hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Selected Student Detailed Breakdown */}
          {selectedStudent && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-200/70 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Rapor Penilaian: {selectedStudent.username} ({getDisplayClassName(selectedStudent.className)})
                  </h4>
                  <p className="text-xs text-slate-600">
                    Nilai Total Chest:{' '}
                    <strong className="font-mono text-emerald-700">
                      {selectedStudent.puzzlesAttempted > 0
                        ? `${computeAccuracy(selectedStudent)}% (${selectedStudent.puzzlesCorrect}/${selectedStudent.puzzlesAttempted})`
                        : 'Belum ada jawaban'}
                    </strong>{' '}
                    · Stage Tuntas: <strong>{selectedStudent.completedStages.length}/3</strong> ·
                    Total Kill: <strong className="text-rose-700">{selectedStudent.totalKills}</strong> ·
                    Skor: <strong className="font-mono text-sky-700">{computeStudentScore(selectedStudent)}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStudentKey(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  Tutup Rapor
                </button>
              </div>

              {/* Per-Stage Chest Percentage Grade & Kill Breakdown */}
              <div className="mt-4">
                <div className="mb-2 text-xs font-bold text-slate-800">
                  Nilai Chest (%) &amp; Kill Monster per Stage
                </div>
                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-3.5 py-2 font-semibold">Stage &amp; Materi</th>
                        <th className="px-3.5 py-2 font-semibold">Status</th>
                        <th className="px-3.5 py-2 font-semibold">Kill Monster</th>
                        <th className="px-3.5 py-2 font-semibold">Jawaban Chest</th>
                        <th className="px-3.5 py-2 font-semibold">Nilai (%)</th>
                        <th className="px-3.5 py-2 font-semibold">Predikat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 tabular-nums">
                      {getStudentStageBreakdown(selectedStudent).map((st) => (
                        <tr key={st.stageKey}>
                          <td className="px-3.5 py-2.5">
                            <div className="font-bold text-slate-900">{st.stageTitle}</div>
                            <div className="text-[11px] text-slate-500">{st.topicLabel}</div>
                          </td>
                          <td className="px-3.5 py-2.5 whitespace-nowrap">
                            {st.cleared ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Tuntas
                              </span>
                            ) : st.puzzlesAttempted > 0 || st.kills > 0 ? (
                              <span className="font-semibold text-amber-700">Berjalan</span>
                            ) : (
                              <span className="text-slate-400">Belum Mulai</span>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 font-mono font-semibold text-rose-700 whitespace-nowrap">
                            {st.kills} kill
                            {st.bestKills > 0 && st.bestKills !== st.kills
                              ? ` (best ${st.bestKills})`
                              : ''}
                          </td>
                          <td className="px-3.5 py-2.5 font-mono text-slate-800 whitespace-nowrap">
                            {st.puzzlesCorrect}/{st.puzzlesAttempted} benar
                          </td>
                          <td className="px-3.5 py-2.5 whitespace-nowrap">
                            <span
                              className={`inline-block rounded border px-2 py-0.5 font-mono text-xs font-extrabold ${gradeToneClass(
                                st.gradePercent
                              )}`}
                            >
                              {st.gradePercent !== null ? `${st.gradePercent}%` : '—'}
                            </span>
                          </td>
                          <td className="px-3.5 py-2.5 text-slate-600 whitespace-nowrap">
                            {st.predicate}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <div className="text-xs font-bold text-slate-800">Aktivitas per Game / Media</div>
                  {getStudentGameList(selectedStudent).length === 0 ? (
                    <p className="mt-1.5 text-xs text-slate-500">
                      Peserta belum membuka atau menyelesaikan permainan.
                    </p>
                  ) : (
                    <ul className="mt-2 divide-y divide-slate-200/80 rounded-lg border border-slate-200 bg-white">
                      {getStudentGameList(selectedStudent).map((g) => (
                        <li key={g.appId} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                          <div>
                            <div className="font-bold text-slate-900">{g.appTitle}</div>
                            <div className="text-[11px] text-slate-500">
                              {g.subject} · {g.lastStageLabel}
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums">
                            <div className="font-bold text-sky-700">Skor {g.score}</div>
                            <div className="text-[11px] text-slate-500">
                              {g.puzzlesCorrect}/{g.puzzlesAttempted} benar
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-800">Riwayat Jawaban Terbaru</div>
                  {selectedStudent.recentAnswers.length === 0 ? (
                    <p className="mt-1.5 text-xs text-slate-500">
                      Belum ada jawaban soal yang tercatat.
                    </p>
                  ) : (
                    <ul className="mt-2 max-h-40 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white px-3.5 py-1 text-xs">
                      {selectedStudent.recentAnswers.slice(0, 10).map((log, i) => (
                        <li key={`${log.questionId}_${i}`} className="flex items-center justify-between py-2">
                          <span className="flex items-center gap-1.5 text-slate-700">
                            {log.correct ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                            )}
                            <span>
                              {log.stageKey ? `[${log.stageKey.replace('stage_', 'S')}] ` : ''}
                              {log.questionId} · {log.category}
                            </span>
                          </span>
                          <span className="text-[11px] capitalize text-slate-500">
                            {log.difficulty}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
