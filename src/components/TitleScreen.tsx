// ============================================================
// RIFTBOUND: SLAYER CORPS — Redesigned Detailed Entry Lobby
// Guides students step-by-step from arrival:
//   1. Student Identity & Progress Sync
//   2. Per-Stage Study Guide (Panduan Materi) + Stage Launch
//   3. Practice Modes & Desktop/Mobile Controls Reference
// ============================================================

import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cloud,
  CloudOff,
  Compass,
  Database,
  Download,
  Lock,
  Play,
  Shield,
  Swords,
  Timer,
  UserCheck,
} from 'lucide-react';
import type { StageKey, StudentProgress } from '../types';
import type { PlayableModeKey } from '../engine/LevelBuilder';
import { STAGE_STUDY_GUIDES } from '../data/studyGuides';
import {
  clearCustomFirebaseConfig,
  getFirebaseConfig,
  isFirebaseConfigured,
  saveCustomFirebaseConfig,
  testFirestoreConnection,
} from '../services/firebase';
import { isStageUnlocked, loginOrCreateStudent } from '../services/progressService';

import riftboundHeroArt from '../assets/images/riftbound_hero_keyart_1795870107488.jpg';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface TitleScreenProps {
  student: StudentProgress | null;
  onStudentUpdate: (profile: StudentProgress) => void;
  onOpenReport: () => void;
  onOpenStudyGuide: (stage: StageKey) => void;
  onBackToPlatform: () => void;
  onStartWithLore: () => void;
  onStartMode: (mode: PlayableModeKey) => void;
}

const STAGE_ORDER: readonly StageKey[] = ['stage_1', 'stage_2', 'stage_3'];

const STAGE_META: Record<
  StageKey,
  {
    cardTitle: string;
    lockHint: string;
    bossSummary: string;
    accentText: string;
    accentBorder: string;
  }
> = {
  stage_1: {
    cardTitle: 'Berpikir Komputasional',
    lockHint: '',
    bossSummary: '1 Boss Acak (Colossus / Lompat Slam / Bomber / Agresif)',
    accentText: 'text-amber-300',
    accentBorder: 'border-amber-500/40 hover:border-amber-400',
  },
  stage_2: {
    cardTitle: 'Gerbang Logika & Boolean',
    lockHint: 'Selesaikan Stage 1 terlebih dahulu untuk membuka.',
    bossSummary: '1 Boss Acak (Armored / Blocker / Ranged / Forge Titan)',
    accentText: 'text-sky-300',
    accentBorder: 'border-sky-500/40 hover:border-sky-400',
  },
  stage_3: {
    cardTitle: 'Sistem Biner & Heksadesimal',
    lockHint: 'Selesaikan Stage 2 terlebih dahulu untuk membuka.',
    bossSummary: '1 Boss Acak (Terbang / Ranged / Agresif / Aetherion)',
    accentText: 'text-purple-300',
    accentBorder: 'border-purple-500/40 hover:border-purple-400',
  },
};

export function TitleScreen({
  student,
  onStudentUpdate,
  onOpenReport,
  onOpenStudyGuide,
  onBackToPlatform,
  onStartWithLore,
  onStartMode,
}: TitleScreenProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [usernameInput, setUsernameInput] = useState(student?.username ?? '');
  const [classInput, setClassInput] = useState(student?.className ?? '');
  const [loginMsg, setLoginMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Collapsible Firestore cloud setup drawer (hidden by default so entry stays clean)
  const existingCfg = getFirebaseConfig();
  const [showFbSetup, setShowFbSetup] = useState(false);
  const [fbApiKey, setFbApiKey] = useState(existingCfg?.apiKey ?? '');
  const [fbProjectId, setFbProjectId] = useState(existingCfg?.projectId ?? '');
  const [fbAuthDomain, setFbAuthDomain] = useState(existingCfg?.authDomain ?? '');
  const [fbAppId, setFbAppId] = useState(existingCfg?.appId ?? '');
  const [fbStatus, setFbStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [fbTesting, setFbTesting] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const handleLoginSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = usernameInput.trim();
    if (!trimmed) {
      setLoginMsg('Isi nama atau username siswa terlebih dahulu sebelum mulai bermain.');
      return null;
    }
    setSaving(true);
    setLoginMsg(null);
    try {
      const { profile, syncedFromCloud, syncError } = await loginOrCreateStudent(
        trimmed,
        classInput
      );
      onStudentUpdate(profile);
      if (syncedFromCloud) {
        setLoginMsg(
          `Profil "${profile.username}" siap & tersinkron ke Cloud (${profile.completedStages.length}/3 Stage selesai).`
        );
      } else if (syncError) {
        setLoginMsg(`Profil dimuat lokal (Cloud sync error: ${syncError}).`);
      } else {
        setLoginMsg(
          `Profil "${profile.username}" aktif & tersimpan di perangkat ini. Selamat bermain!`
        );
      }
      return profile;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndTestFirestore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbApiKey.trim() || !fbProjectId.trim()) {
      setFbStatus({ ok: false, msg: 'API Key dan Project ID wajib diisi.' });
      return;
    }
    saveCustomFirebaseConfig({
      apiKey: fbApiKey.trim(),
      projectId: fbProjectId.trim(),
      authDomain: fbAuthDomain.trim() || undefined,
      appId: fbAppId.trim() || undefined,
    });
    setFbTesting(true);
    const res = await testFirestoreConnection();
    setFbTesting(false);
    if (res.ok) {
      setFbStatus({ ok: true, msg: 'Berhasil terhubung ke Firestore (koleksi `students` siap).' });
      if (usernameInput.trim()) {
        await handleLoginSubmit();
      }
    } else {
      setFbStatus({ ok: false, msg: `Gagal terhubung ke Firestore: ${res.error}` });
    }
  };

  const ensureStudentThenRun = async (cb: () => void) => {
    if (student && student.username.toLowerCase() === usernameInput.trim().toLowerCase()) {
      cb();
      return;
    }
    const profile = await handleLoginSubmit();
    if (profile) cb();
  };

  const accuracy =
    student && student.puzzlesAttempted > 0
      ? Math.round((student.puzzlesCorrect / student.puzzlesAttempted) * 100)
      : 0;
  const completedStages = student?.completedStages ?? [];
  const fbConfigured = isFirebaseConfigured();

  return (
    <div className="min-h-[100dvh] w-full bg-[#090D16] text-slate-100">
      {/* Compact Game Lobby Navigation Strip */}
      <div className="border-b border-slate-800/90 bg-[#0B0F1A]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <button
            type="button"
            onClick={onBackToPlatform}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:text-white whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            Kembali ke MBsG Platform
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenStudyGuide('stage_1')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20 whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              Panduan Materi
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
            >
              <BarChart3 className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              Catatan Progres
            </button>
            <button
              type="button"
              onClick={() => setShowFbSetup((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white whitespace-nowrap shrink-0"
            >
              {fbConfigured ? (
                <>
                  <Cloud className="h-3.5 w-3.5 text-sky-400" /> Cloud Aktif
                </>
              ) : (
                <>
                  <CloudOff className="h-3.5 w-3.5 text-slate-400" /> Cloud Sync
                </>
              )}
            </button>
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                Install App
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
        {/* Optional Collapsible Firestore Config Panel */}
        {showFbSetup && (
          <section className="rounded-xl border border-slate-700 bg-[#111726] p-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-white">
                <Database className="h-4 w-4 text-sky-400" />
                <span>Pengaturan Sinkronisasi Cloud (Firebase Firestore)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowFbSetup(false)}
                className="text-slate-400 hover:text-white"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleSaveAndTestFirestore} className="mt-3 space-y-3">
              <p className="text-slate-400">
                Opsional untuk sekolah/guru: masukkan konfigurasi Firebase Web App agar progres
                stage dan nilai chest siswa tersimpan lintas perangkat di koleksi{' '}
                <code className="text-sky-300">students</code>.
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="VITE_FIREBASE_API_KEY *"
                  value={fbApiKey}
                  onChange={(e) => setFbApiKey(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-700 bg-[#0B0F19] px-3 text-xs text-white outline-none focus:border-sky-500"
                  required
                />
                <input
                  type="text"
                  placeholder="VITE_FIREBASE_PROJECT_ID *"
                  value={fbProjectId}
                  onChange={(e) => setFbProjectId(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-700 bg-[#0B0F19] px-3 text-xs text-white outline-none focus:border-sky-500"
                  required
                />
                <input
                  type="text"
                  placeholder="VITE_FIREBASE_AUTH_DOMAIN"
                  value={fbAuthDomain}
                  onChange={(e) => setFbAuthDomain(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-700 bg-[#0B0F19] px-3 text-xs text-white outline-none focus:border-sky-500"
                />
                <input
                  type="text"
                  placeholder="VITE_FIREBASE_APP_ID"
                  value={fbAppId}
                  onChange={(e) => setFbAppId(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-700 bg-[#0B0F19] px-3 text-xs text-white outline-none focus:border-sky-500"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  disabled={fbTesting}
                  className="min-h-[38px] rounded-lg bg-emerald-500 px-4 py-1.5 font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  {fbTesting ? 'Menguji Koneksi...' : 'Simpan & Tes Koneksi'}
                </button>
                {fbConfigured && (
                  <button
                    type="button"
                    onClick={() => {
                      clearCustomFirebaseConfig();
                      setFbApiKey('');
                      setFbProjectId('');
                      setFbAuthDomain('');
                      setFbAppId('');
                      setFbStatus({ ok: false, msg: 'Konfigurasi lokal dihapus.' });
                    }}
                    className="min-h-[38px] rounded-lg border border-rose-500/50 px-3 py-1.5 text-rose-400 hover:bg-rose-500/10"
                  >
                    Putuskan Config
                  </button>
                )}
                {fbStatus && (
                  <span className={fbStatus.ok ? 'text-emerald-400' : 'text-rose-400'}>
                    {fbStatus.msg}
                  </span>
                )}
              </div>
            </form>
          </section>
        )}

        {/* Atmospheric Key-Art Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#101624]">
          <img
            src={riftboundHeroArt}
            alt="Riftbound: Slayer Corps Key Art"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090D16] via-[#090D16]/90 to-[#090D16]/35" />

          <div className="relative z-10 max-w-2xl p-6 sm:p-8 lg:p-10">
            <div className="flex items-center gap-3">
              {/* Custom inline SVG Slayer Corps Crest */}
              <svg
                viewBox="0 0 40 40"
                className="h-11 w-11 shrink-0"
                aria-hidden="true"
                fill="none"
              >
                <rect
                  x="2"
                  y="2"
                  width="36"
                  height="36"
                  rx="8"
                  fill="#0B1120"
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                />
                <path
                  d="M20 7L30 13V23C30 28.2 25.5 31.8 20 33.5C14.5 31.8 10 28.2 10 23V13L20 7Z"
                  fill="#172033"
                  stroke="#F97316"
                  strokeWidth="1.8"
                />
                <path d="M14 19H26L23 23H17L14 19Z" fill="#00F0FF" />
                <path d="M20 11V17" stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <div>
                <div className="text-xs font-semibold text-sky-400">
                  MBsG Informatika · 3 Stage Prosedural · 90 Soal Chest · 10 Variasi Boss
                </div>
                <h1 className="mt-1 font-pixel text-sm leading-snug text-white sm:text-lg md:text-xl">
                  RIFTBOUND: <span className="text-sky-400">SLAYER CORPS</span>
                </h1>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-200">
              Hadapi monster dan 1 Boss penjaga di akhir setiap stage. Pelajari{' '}
              <strong className="text-white">Panduan Materi</strong> terlebih dahulu agar kamu
              siap menjawab 30 chest soal untuk memulihkan HP/Energi dan menemukan 1 Senjata Langka
              di setiap stage.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-start="true"
                onClick={() => ensureStudentThenRun(onStartWithLore)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400 whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 shrink-0 fill-current" />
                Mulai Stage 1 (+ Cerita)
              </button>
              <button
                type="button"
                onClick={() => ensureStudentThenRun(() => onStartMode('stage_1'))}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-sky-400/60 bg-slate-950/75 px-4 py-3 text-sm font-semibold text-sky-300 transition hover:border-sky-300 hover:text-white whitespace-nowrap shrink-0"
              >
                <Swords className="h-4 w-4 shrink-0" />
                Langsung Main Stage 1
              </button>
            </div>
          </div>
        </section>

        {/* STEP 1: Student Profile & Progress */}
        <section className="rounded-xl border border-slate-800 bg-[#111726] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <UserCheck className="h-4 w-4 text-sky-400" />
                <span>01. Isi Identitas Siswa</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Masukkan nama/username agar progres stage, senjata yang ditemukan, dan nilai soal
                otomatis tersimpan.
              </p>
            </div>

            {student && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 tabular-nums">
                <span>
                  Stage Selesai:{' '}
                  <strong className="text-sky-400">{completedStages.length}/3</strong>
                </span>
                <span aria-hidden="true" className="text-slate-700">
                  ·
                </span>
                <span>
                  Akurasi Soal:{' '}
                  <strong className="text-emerald-400">
                    {student.puzzlesCorrect}/{student.puzzlesAttempted} ({accuracy}%)
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-700">
                  ·
                </span>
                <span>
                  Total Kills: <strong className="text-amber-300">{student.totalKills}</strong>
                </span>
              </div>
            )}
          </div>

          <form onSubmit={handleLoginSubmit} className="mt-4 grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="student-username" className="mb-1 block text-xs font-medium text-slate-300">
                Nama / Username Siswa
              </label>
              <input
                id="student-username"
                type="text"
                placeholder="Contoh: Budi_10"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-700 bg-[#0B0F19] px-3.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-500"
              />
            </div>
            <div className="sm:col-span-4">
              <label htmlFor="student-class" className="mb-1 block text-xs font-medium text-slate-300">
                Kelas (Opsional)
              </label>
              <input
                id="student-class"
                type="text"
                placeholder="Contoh: VIII A / X RPL 1"
                value={classInput}
                onChange={(e) => setClassInput(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-700 bg-[#0B0F19] px-3.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-500"
              />
            </div>
            <div className="flex items-end sm:col-span-3">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] w-full rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50 sm:text-sm"
              >
                {saving ? 'Menyimpan...' : student ? 'Simpan / Ganti Profil' : 'Aktifkan Profil'}
              </button>
            </div>
          </form>

          {loginMsg && <p className="mt-3 text-xs font-medium text-amber-300">{loginMsg}</p>}
        </section>

        {/* STEP 2: 3 Stages with Per-Stage Study Guides */}
        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white sm:text-lg">
                02. Pelajari Materi &amp; Pilih Stage Petualangan
              </h2>
              <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
                Baca panduan materi tiap stage sebelum bermain agar kamu lancar menjawab 30 chest
                soal dan menaklukkan Boss.
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {STAGE_ORDER.map((stageKey) => {
              const guide = STAGE_STUDY_GUIDES[stageKey];
              const meta = STAGE_META[stageKey];
              const unlocked = isStageUnlocked(student, stageKey);
              const cleared = completedStages.includes(stageKey);
              const bestKills = student?.stageBestKills?.[stageKey];

              return (
                <article
                  key={stageKey}
                  className={`flex flex-col rounded-xl border bg-[#111726] p-5 transition ${
                    unlocked ? meta.accentBorder : 'border-slate-800/80 opacity-80'
                  }`}
                >
                  {/* Stage Header */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-slate-300">
                      STAGE {guide.stageNumber}
                    </span>
                    {cleared ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Selesai · Tersimpan
                      </span>
                    ) : unlocked ? (
                      <span className="font-semibold text-sky-400">Terbuka</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                        <Lock className="h-3.5 w-3.5" /> Terkunci
                      </span>
                    )}
                  </div>

                  <h3 className={`mt-2 text-base font-bold ${meta.accentText}`}>
                    {meta.cardTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {unlocked ? guide.intro : meta.lockHint}
                  </p>

                  {/* Key topics preview */}
                  <div className="mt-3.5 space-y-1.5 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                    <div className="font-semibold text-slate-300">Materi di 30 Chest Stage Ini:</div>
                    <ul className="space-y-1">
                      {guide.topics.map((t) => (
                        <li key={t.title} className="truncate text-[11px] text-slate-400">
                          • {t.title.replace(/^\d+\.\s*/, '')}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3 text-[11px] text-slate-400">
                    <strong className="text-slate-300">Boss:</strong> {meta.bossSummary}
                    {cleared && bestKills !== undefined && (
                      <span className="mt-1 block font-mono text-amber-300 tabular-nums">
                        Rekor Kills Stage Ini: {bestKills}
                      </span>
                    )}
                  </div>

                  {/* Dual Actions: Study Guide (always openable) + Play Stage */}
                  <div className="mt-auto grid grid-cols-2 gap-2.5 pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenStudyGuide(stageKey)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-sky-300 transition hover:border-sky-400 hover:text-white whitespace-nowrap"
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      Panduan Materi
                    </button>
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => ensureStudentThenRun(() => onStartMode(stageKey))}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 whitespace-nowrap"
                    >
                      {unlocked ? (
                        <>
                          <Compass className="h-3.5 w-3.5 shrink-0" />
                          Main Stage {guide.stageNumber}
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5 shrink-0" />
                          Terkunci
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* STEP 3: Practice Modes & Controls Reference */}
        <section className="grid gap-4 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <button
              type="button"
              onClick={() => ensureStudentThenRun(() => onStartMode('survival'))}
              className="flex items-start gap-3.5 rounded-xl border border-slate-800 bg-[#111726] p-4 text-left transition hover:border-rose-500/60"
            >
              <Timer className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <div className="text-sm font-bold text-white">Mode Latihan: Survival (45s)</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Bertahan di arena bertingkat dengan Emergency Shield Terminal (Soal Stage 1).
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => ensureStudentThenRun(() => onStartMode('defense'))}
              className="flex items-start gap-3.5 rounded-xl border border-slate-800 bg-[#111726] p-4 text-left transition hover:border-sky-500/60"
            >
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <div className="text-sm font-bold text-white">Mode Latihan: Hold the Fort</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Lindungi Pylon dengan Barricade &amp; Repair Turret (Soal Stage 2).
                </p>
              </div>
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111726] p-4 text-xs leading-relaxed text-slate-400 lg:col-span-5">
            <div className="font-bold text-slate-200">Kontrol Bermain</div>
            <p className="mt-1.5">
              <strong className="text-slate-300">Desktop:</strong>{' '}
              <code className="font-mono text-sky-300">A/D</code> Gerak ·{' '}
              <code className="font-mono text-sky-300">Space/W</code> Lompat ·{' '}
              <code className="font-mono text-sky-300">Shift</code> Dash ·{' '}
              <code className="font-mono text-sky-300">J/LMB</code> Serang ·{' '}
              <code className="font-mono text-sky-300">K/RMB</code> Skill ·{' '}
              <code className="font-mono text-sky-300">E</code> Buka Chest ·{' '}
              <code className="font-mono text-sky-300">I</code> Gear
            </p>
            <p className="mt-1">
              <strong className="text-slate-300">Mobile:</strong> Analog 6-Arah Kiri (Gerak +
              Lompat Arah) · Tombol Kanan: ATK / THRUST / JUMP 2x / DASH / VIAL / RELOAD.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
