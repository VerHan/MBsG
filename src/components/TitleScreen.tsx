// ============================================================
// RIFTBOUND: SLAYER CORPS — Bright White Educational Entry Lobby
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
  Clock,
  Cloud,
  CloudOff,
  Compass,
  Database,
  Download,
  Layers,
  Lock,
  Play,
  Shield,
  Swords,
  Terminal,
  Timer,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { StageKey, StudentProgress } from '../types';
import type { PlayableModeKey } from '../engine/LevelBuilder';
import { STAGE_STUDY_GUIDES } from '../data/studyGuides';
import { WORLD_STAGE_LORE } from '../data/worldLore';
import { hasStudiedStage } from '../engine/flowchartSimRules';
import { STAGE_CHEST_BUDGET } from '../engine/progressionRules';
import { bgmPlayer, type BgmSnapshot } from '../engine/BgmPlayer';
import {
  clearCustomFirebaseConfig,
  getFirebaseConfig,
  isFirebaseConfigured,
  saveCustomFirebaseConfig,
  testFirestoreConnection,
} from '../services/firebase';
import { isStageUnlocked, loginOrCreateStudent } from '../services/progressService';
import { FlowchartSimulatorModal } from './FlowchartSimulator';

import riftboundHeroArt from '../assets/images/riftbound_hero_keyart_1795870107488.jpg';

const COMING_SOON_STAGES = WORLD_STAGE_LORE.filter((entry) => !entry.playableNow);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface TitleScreenProps {
  student: StudentProgress | null;
  studiedStages: StageKey[];
  onStudentUpdate: (profile: StudentProgress) => void;
  onOpenReport: () => void;
  onOpenStudyGuide: (stage: StageKey, requireConfirm?: boolean) => void;
  onRequestStudyBeforePlay: (stage: StageKey, withLore?: boolean) => void;
  onOpenWorldLore: () => void;
  onBackToAppInfo?: () => void;
  onBackToPlatform: () => void;
  onStartWithLore: () => void;
  onStartMode: (mode: PlayableModeKey) => void;
}

const STAGE_ORDER: readonly StageKey[] = [
  'stage_1',
  'stage_2',
  'stage_3',
  'stage_4',
  'stage_5',
];

const STAGE_META: Record<
  StageKey,
  {
    cardTitle: string;
    depthTag: string;
    lockHint: string;
    bossSummary: string;
    accentText: string;
    accentBorder: string;
    stageLabelColor: string;
  }
> = {
  stage_1: {
    cardTitle: 'Berpikir Komputasional (Bag. 1)',
    depthTag: '0 m · Permukaan Tercemar → Mulut Goa',
    lockHint: '',
    bossSummary: '1 Boss Acak Penjaga Mulut Goa (Colossus / Bomber / Agresif)',
    accentText: 'text-amber-700',
    accentBorder: 'border-amber-200 hover:border-amber-400',
    stageLabelColor: 'text-amber-700',
  },
  stage_2: {
    cardTitle: 'Berpikir Komputasional (Bag. 2)',
    depthTag: '-450 m · Terowongan Bawah Tanah',
    lockHint: 'Buat akun & selesaikan Stage 1 agar progres tersimpan untuk membuka Stage 2.',
    bossSummary: '1 Boss Acak Bawah Tanah (Armored / Blocker / Forge Titan)',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-200 hover:border-sky-400',
    stageLabelColor: 'text-sky-700',
  },
  stage_3: {
    cardTitle: 'Gerbang Logika & Boolean (Bag. 1)',
    depthTag: '-1.100 m · Gua Kristal Abyssal',
    lockHint: 'Buat akun & selesaikan Stage 2 agar progres tersimpan untuk membuka Stage 3.',
    bossSummary: '1 Boss Acak Gua Dalam (Terbang / Ranged / Aetherion)',
    accentText: 'text-violet-700',
    accentBorder: 'border-violet-200 hover:border-violet-400',
    stageLabelColor: 'text-violet-700',
  },
  stage_4: {
    cardTitle: 'Kecerdasan Artifisial (AI) & Prompt',
    depthTag: '-1.750 m · Aqueduct Mana Beku',
    lockHint: 'Buat akun & selesaikan Stage 3 agar progres tersimpan untuk membuka Stage 4 (AI).',
    bossSummary: '1 Boss Acak Aqueduct (Forge Titan / Blocker / Ranged)',
    accentText: 'text-cyan-700',
    accentBorder: 'border-cyan-200 hover:border-cyan-400',
    stageLabelColor: 'text-cyan-700',
  },
  stage_5: {
    cardTitle: 'Keamanan Siber (Cyber Security)',
    depthTag: '-2.350 m · Bengkel Ekstraksi Core Lama',
    lockHint: 'Buat akun & selesaikan Stage 4 agar progres tersimpan untuk membuka Stage 5 (Cyber Security).',
    bossSummary: '1 Boss Final Bengkel Core (Aetherion / Ranged / Terbang)',
    accentText: 'text-blue-700',
    accentBorder: 'border-blue-200 hover:border-blue-400',
    stageLabelColor: 'text-blue-700',
  },
};

export function TitleScreen({
  student,
  studiedStages,
  onStudentUpdate,
  onOpenReport,
  onOpenStudyGuide,
  onRequestStudyBeforePlay,
  onOpenWorldLore,
  onBackToAppInfo,
  onBackToPlatform,
  onStartWithLore,
  onStartMode,
}: TitleScreenProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [usernameInput, setUsernameInput] = useState(student?.username ?? '');
  const [classInput, setClassInput] = useState(student?.className ?? '');
  const [loginMsg, setLoginMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showFlowchartCodex, setShowFlowchartCodex] = useState(false);
  const [bgmState, setBgmState] = useState<BgmSnapshot>(() => bgmPlayer.getSnapshot());

  useEffect(() => bgmPlayer.subscribe(setBgmState), []);

  useEffect(() => {
    setUsernameInput(student?.username ?? '');
    setClassInput(student?.className ?? '');
  }, [student?.username, student?.className]);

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
          `Profil "${profile.username}" siap & tersinkron ke Cloud (${profile.completedStages.length}/5 Stage selesai).`
        );
      } else if (syncError) {
        setLoginMsg(`Profil dimuat lokal (Cloud sync error: ${syncError}).`);
      } else {
        setLoginMsg(
          `Profil "${profile.username}" aktif & tersimpan di perangkat ini. Selamat belajar!`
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
    const typed = usernameInput.trim();
    // Already logged in with matching name -> run immediately
    if (student && (!typed || student.username.toLowerCase() === typed.toLowerCase())) {
      cb();
      return;
    }
    // User typed a name -> save/switch account before launching
    if (typed) {
      const profile = await handleLoginSubmit();
      if (profile) cb();
      return;
    }
    // Guest Mode -> anyone can play immediately without creating an account (progress won't be saved)
    cb();
  };

  const accuracy =
    student && student.puzzlesAttempted > 0
      ? Math.round((student.puzzlesCorrect / student.puzzlesAttempted) * 100)
      : 0;
  const completedStages = student?.completedStages ?? [];
  const fbConfigured = isFirebaseConfigured();

  return (
    <div className="min-h-[100dvh] w-full bg-[#F8FAFC] text-slate-900">
      {/* Compact White Lobby Navigation Strip */}
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToAppInfo ?? onBackToPlatform}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              {onBackToAppInfo ? 'Kembali ke Info Game' : 'Kembali ke MBsG Platform'}
            </button>
            {onBackToAppInfo && (
              <button
                type="button"
                onClick={onBackToPlatform}
                className="hidden text-xs font-medium text-slate-500 transition hover:text-sky-700 whitespace-nowrap sm:inline"
              >
                Katalog MBsG
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-open-world-lore="true"
              onClick={onOpenWorldLore}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5 shrink-0" />
              Peta Kedalaman &amp; Lore (1–9)
            </button>
            <button
              type="button"
              onClick={() => onOpenStudyGuide('stage_1')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              Buku Panduan Materi
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <BarChart3 className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              Catatan Progres
            </button>
            <button
              type="button"
              data-testid="lobby-bgm-toggle"
              aria-label={bgmState.enabled ? 'Matikan Musik Latar' : 'Nyalakan Musik Latar'}
              onClick={() => bgmPlayer.toggleEnabled()}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                bgmState.enabled
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-800'
              }`}
            >
              {bgmState.enabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 shrink-0" /> Musik: ON
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 shrink-0" /> Musik: OFF
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowFbSetup((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              {fbConfigured ? (
                <>
                  <Cloud className="h-3.5 w-3.5 text-sky-600" /> Cloud Aktif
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
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                Pasang MBsG
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
        {/* Optional Collapsible Firestore Config Panel */}
        {showFbSetup && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 text-xs shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Database className="h-4 w-4 text-sky-600" />
                <span>Pengaturan Sinkronisasi Cloud (Firebase Firestore)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowFbSetup(false)}
                className="font-medium text-slate-500 hover:text-slate-900"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleSaveAndTestFirestore} className="mt-3 space-y-3">
              <p className="text-slate-600">
                Opsional untuk sekolah/guru: masukkan konfigurasi Firebase Web App agar progres
                stage dan nilai chest siswa tersimpan lintas perangkat di koleksi{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-sky-700">students</code>.
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="VITE_FIREBASE_API_KEY *"
                  value={fbApiKey}
                  onChange={(e) => setFbApiKey(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                  required
                />
                <input
                  type="text"
                  placeholder="VITE_FIREBASE_PROJECT_ID *"
                  value={fbProjectId}
                  onChange={(e) => setFbProjectId(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                  required
                />
                <input
                  type="text"
                  placeholder="VITE_FIREBASE_AUTH_DOMAIN"
                  value={fbAuthDomain}
                  onChange={(e) => setFbAuthDomain(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                />
                <input
                  type="text"
                  placeholder="VITE_FIREBASE_APP_ID"
                  value={fbAppId}
                  onChange={(e) => setFbAppId(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  disabled={fbTesting}
                  className="min-h-[38px] rounded-lg bg-emerald-600 px-4 py-1.5 font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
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
                    className="min-h-[38px] rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    Putuskan Config
                  </button>
                )}
                {fbStatus && (
                  <span className={fbStatus.ok ? 'font-medium text-emerald-700' : 'font-medium text-rose-700'}>
                    {fbStatus.msg}
                  </span>
                )}
              </div>
            </form>
          </section>
        )}

        {/* Crisp White 2-Column Game Guide & Lobby Hero */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex items-center gap-3.5">
                  {/* Custom inline SVG Slayer Corps Crest (Light Edition) */}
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
                      fill="#F0F9FF"
                      stroke="#0284C7"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M20 7L30 13V23C30 28.2 25.5 31.8 20 33.5C14.5 31.8 10 28.2 10 23V13L20 7Z"
                      fill="#FFFFFF"
                      stroke="#EA580C"
                      strokeWidth="1.8"
                    />
                    <path d="M14 19H26L23 23H17L14 19Z" fill="#0284C7" />
                    <path d="M20 11V17" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-sky-700">
                      Lobi &amp; Panduan Game · Media Belajar Multi-Materi MBsG
                    </div>
                    <h1 className="mt-1 font-pixel text-sm leading-snug text-slate-900 sm:text-lg">
                      RIFTBOUND: <span className="text-sky-600">SLAYER CORPS</span>
                    </h1>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  Selamat datang di{' '}
                  <strong className="text-slate-900">Riftbound: Slayer Corps</strong>. Setiap stage
                  memuat <strong className="text-slate-900">materi pembelajaran secara ringkas dan menarik</strong>{' '}
                  serta dilengkapi <strong className="text-slate-900">kustomisasi senjata dan armor</strong>{' '}
                  agar kamu bisa belajar berbagai materi dan mengerjakan soal dengan seru sambil
                  bermain!
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-start="true"
                  onClick={() =>
                    ensureStudentThenRun(() => {
                      if (!hasStudiedStage(studiedStages, 'stage_1')) {
                        onRequestStudyBeforePlay('stage_1', true);
                      } else {
                        onStartWithLore();
                      }
                    })
                  }
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 shrink-0 fill-current" />
                  Mulai Stage 1 (+ Cerita)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    ensureStudentThenRun(() => {
                      if (!hasStudiedStage(studiedStages, 'stage_1')) {
                        onRequestStudyBeforePlay('stage_1', false);
                      } else {
                        onStartMode('stage_1');
                      }
                    })
                  }
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-sky-500 hover:text-sky-700 whitespace-nowrap shrink-0"
                >
                  <Swords className="h-4 w-4 shrink-0 text-sky-600" />
                  Langsung Main Stage 1
                </button>
                <button
                  type="button"
                  data-open-codex="true"
                  onClick={() => setShowFlowchartCodex(true)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-800 bg-[#0B0D14] px-4 py-2.5 text-sm font-bold text-[#00F0FF] transition hover:bg-[#161B29] whitespace-nowrap shrink-0"
                >
                  <Terminal className="h-4 w-4 shrink-0" />
                  Codex / Simulasi Materi
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:col-span-5">
              <img
                src={riftboundHeroArt}
                alt="Cuplikan dunia Riftbound: Slayer Corps"
                referrerPolicy="no-referrer"
                className="h-52 w-full object-cover sm:h-60 lg:h-full"
              />
            </div>
          </div>

          {/* What's Inside Riftbound — 4-Column Hairline Feature Breakdown */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Apa Saja yang Ada di Dalam Riftbound: Slayer Corps?
            </div>
            <dl className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="font-mono text-xs font-bold text-sky-700 tabular-nums">
                  MATERI RINGKAS PER STAGE
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                  Setiap stage memuat ringkasan materi yang menarik dan mudah dipahami—kini hadir
                  5 stage aktif (termasuk AI &amp; Cyber Security) dan terus berkembang.
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs font-bold text-amber-700 tabular-nums">
                  CHEST SOAL &amp; CLUE INTERAKTIF
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                  Buka peti berisi soal materi sambil beraksi di arena. Jawaban salah tidak
                  membocorkan kunci jawaban, melainkan memberi clue agar kamu tetap belajar aktif.
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs font-bold text-rose-700 tabular-nums">
                  KUSTOMISASI SENJATA &amp; ARMOR
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                  Kumpulkan Upgrade Core, dapatkan senjata baru dari Boss penjaga, dan ganti armor
                  untuk membangun gaya bertarung yang seru dan tangguh di tiap stage.
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                  MODE LATIHAN &amp; REKAP NILAI
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                  Tersedia Mode Survival &amp; Hold the Fort untuk latihan cepat, serta pencatatan
                  progres stage dan nilai akurasi soal yang tersimpan otomatis.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* STEP 1: Student Profile & Progress */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <UserCheck className="h-4 w-4 text-sky-600" />
                <span>01. Akun Peserta (Opsional untuk Simpan Progres)</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {student
                  ? 'Akun aktif — progres stage, senjata yang ditemukan, dan nilai soal akan otomatis tersimpan.'
                  : 'Mode Tamu aktif: kamu bisa langsung bermain Stage 1 & Mode Latihan. Buat akun (Nama Lengkap & Kelas) jika ingin menyimpan progres, membuka Stage 2–5, dan mencatat skor untuk guru.'}
              </p>
            </div>

            {student && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
                <span>
                  Stage Selesai:{' '}
                  <strong className="text-sky-700">{completedStages.length}/5</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  Akurasi Soal:{' '}
                  <strong className="text-emerald-700">
                    {student.puzzlesCorrect}/{student.puzzlesAttempted} ({accuracy}%)
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  Total Kills: <strong className="text-amber-700">{student.totalKills}</strong>
                </span>
              </div>
            )}
          </div>

          <form onSubmit={handleLoginSubmit} className="mt-4 grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="student-username" className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Lengkap Siswa
              </label>
              <input
                id="student-username"
                type="text"
                placeholder="Contoh: Budi Santoso"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <div className="sm:col-span-4">
              <label htmlFor="student-class" className="mb-1 block text-xs font-semibold text-slate-700">
                Kelas
              </label>
              <input
                id="student-class"
                type="text"
                placeholder="Contoh: VIII A / X RPL 1"
                value={classInput}
                onChange={(e) => setClassInput(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <div className="flex items-end sm:col-span-3">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50 sm:text-sm"
              >
                {saving ? 'Menyimpan...' : student ? 'Simpan / Ganti Profil' : 'Aktifkan Profil'}
              </button>
            </div>
          </form>

          {loginMsg && <p className="mt-3 text-xs font-semibold text-emerald-700">{loginMsg}</p>}
        </section>

        {/* STEP 2: Active Stages (1–3) + Coming Soon Stages (4–9) */}
        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                02. Pahami Materi &amp; Pilih Stage Petualangan
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                Pelajari dan pahami materi tiap stage sebelum bermain —{' '}
                <strong className="text-slate-800">
                  selama di dalam arena, panduan materi dikunci penuh
                </strong>{' '}
                agar jawaban chest mencerminkan pemahamanmu sendiri.
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {STAGE_ORDER.map((stageKey) => {
              const guide = STAGE_STUDY_GUIDES[stageKey];
              const meta = STAGE_META[stageKey];
              const chestBudget = STAGE_CHEST_BUDGET[guide.stageNumber];
              const unlocked = isStageUnlocked(student, stageKey);
              const cleared = completedStages.includes(stageKey);
              const studied = hasStudiedStage(studiedStages, stageKey);
              const bestKills = student?.stageBestKills?.[stageKey];

              return (
                <article
                  key={stageKey}
                  className={`flex flex-col rounded-xl border bg-white p-5 shadow-sm transition ${
                    unlocked ? meta.accentBorder : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  {/* Stage Header */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-mono font-bold ${meta.stageLabelColor}`}>
                      STAGE {guide.stageNumber} · {chestBudget.difficultyLabel.toUpperCase()}
                    </span>
                    {cleared ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Selesai · Tersimpan
                      </span>
                    ) : unlocked ? (
                      <span className="font-semibold text-sky-700">Aktif · Terbuka</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                        <Lock className="h-3.5 w-3.5" /> Terkunci
                      </span>
                    )}
                  </div>

                  <h3 className={`mt-2 text-base font-bold ${meta.accentText}`}>
                    {meta.cardTitle}
                  </h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
                    <span className="font-mono font-semibold tabular-nums">{meta.depthTag}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        studied ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-700'
                      }
                    >
                      {studied ? 'Materi dipahami ✓' : 'Belum dipelajari'}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                    <span className="text-amber-700">{chestBudget.chestCount} Chest Soal</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-600">
                      Min. {chestBudget.minChestsForBoss} Chest (Segel Boss)
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {unlocked ? guide.intro : meta.lockHint}
                  </p>

                  {/* Key topics preview */}
                  <div className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <div className="font-semibold text-slate-800">Cakupan Materi Stage Ini:</div>
                    <ul className="space-y-1">
                      {guide.topics.map((t) => (
                        <li key={t.title} className="truncate text-[11px] text-slate-600">
                          • {t.title.replace(/^\d+\.\s*/, '')}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3 text-[11px] text-slate-500">
                    <strong className="text-slate-700">Boss:</strong> {meta.bossSummary}
                    {cleared && bestKills !== undefined && (
                      <span className="mt-1 block font-mono font-semibold text-amber-700 tabular-nums">
                        Rekor Kills Stage Ini: {bestKills}
                      </span>
                    )}
                  </div>

                  {/* Dual Actions: Study Guide + Play Stage (routes to study gate if not yet studied) */}
                  <div className="mt-auto grid grid-cols-2 gap-2.5 pt-4">
                    <button
                      type="button"
                      data-stage-guide={stageKey}
                      onClick={() => onOpenStudyGuide(stageKey, false)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:border-sky-400 hover:bg-sky-100 whitespace-nowrap"
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      Baca Materi
                    </button>
                    <button
                      type="button"
                      disabled={!unlocked}
                      data-stage-play={stageKey}
                      onClick={() =>
                        ensureStudentThenRun(() => {
                          if (!studied) {
                            onRequestStudyBeforePlay(stageKey, false);
                          } else {
                            onStartMode(stageKey);
                          }
                        })
                      }
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 whitespace-nowrap"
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

          {/* Stage 6–9 Coming Soon Roadmap Shelf */}
          <div
            data-testid="coming-soon-stages"
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                  Stage Lanjutan (Stage 6–9) · Slot Materi Berikutnya
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Berbagai materi pembelajaran tambahan dan arena baru akan terus ditambahkan ke
                  stage-stage berikutnya agar kamu bisa belajar makin banyak topik sambil bermain.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-500 tabular-nums">
                <Clock className="h-3.5 w-3.5" /> {COMING_SOON_STAGES.length} Stage Segera Hadir
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COMING_SOON_STAGES.map((entry) => (
                <div
                  key={entry.stageNumber}
                  className="flex flex-col justify-between rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-700 tabular-nums">
                        STAGE {entry.stageNumber} · {entry.depthLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                        <Lock className="h-3 w-3" /> Coming Soon
                      </span>
                    </div>
                    <div className="mt-1.5 text-sm font-bold text-slate-800">{entry.title}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Topik mendatang: <strong className="text-slate-700">{entry.informaticsTopic}</strong>
                    </p>
                  </div>
                  <div className="mt-3 border-t border-slate-200/70 pt-2 text-[11px] text-slate-500">
                    {entry.environmentLabel}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* STEP 3: Practice Modes & Controls Reference */}
        <section className="grid gap-4 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <button
              type="button"
              onClick={() => ensureStudentThenRun(() => onStartMode('survival'))}
              className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-rose-400"
            >
              <Timer className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <div className="text-sm font-bold text-slate-900">Mode Latihan: Survival (45s)</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Bertahan di arena bertingkat dengan Emergency Shield Terminal (Soal Stage 1).
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => ensureStudentThenRun(() => onStartMode('defense'))}
              className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-sky-400"
            >
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
              <div>
                <div className="text-sm font-bold text-slate-900">Mode Latihan: Hold the Fort</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Lindungi Pylon dengan Barricade &amp; Repair Turret (Soal Stage 2).
                </p>
              </div>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 shadow-sm lg:col-span-5">
            <div className="font-bold text-slate-900">Kontrol Bermain</div>
            <p className="mt-1.5">
              <strong className="text-slate-800">Desktop:</strong>{' '}
              <code className="font-mono font-semibold text-sky-700">A/D</code> Gerak ·{' '}
              <code className="font-mono font-semibold text-sky-700">Space/W</code> Lompat ·{' '}
              <code className="font-mono font-semibold text-sky-700">Shift</code> Dash ·{' '}
              <code className="font-mono font-semibold text-sky-700">J/LMB</code> Serang ·{' '}
              <code className="font-mono font-semibold text-sky-700">K/RMB</code> Skill ·{' '}
              <code className="font-mono font-semibold text-sky-700">E</code> Buka Chest ·{' '}
              <code className="font-mono font-semibold text-sky-700">I</code> Gear
            </p>
            <p className="mt-1">
              <strong className="text-slate-800">Mobile:</strong> Analog 6-Arah Kiri (Gerak +
              Lompat Arah) · Tombol Kanan: ATK / THRUST / JUMP 2x / DASH / VIAL / RELOAD.
            </p>
          </div>
        </section>

        {/* Institutional Partner Credit Strip */}
        <footer
          data-testid="riftbound-partner-logos"
          className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500"
        >
          <span>
            <strong className="text-slate-800">Riftbound: Slayer Corps</strong> · Bagian dari
            Platform MBsG
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <div className="inline-flex items-center gap-2">
              <img
                src="/assets/aistudio/Logo_SMK_e7069864.png"
                alt="Logo SMK Muhammadiyah 04 Bangsri"
                referrerPolicy="no-referrer"
                className="h-9 w-auto object-contain"
              />
              <span className="font-semibold text-slate-700">SMK Muhammadiyah 04 Bangsri</span>
            </div>
            <span aria-hidden="true" className="hidden h-6 w-px bg-slate-200 sm:inline-block" />
            <img
              src="/assets/aistudio/Gema_Foundation_e3286aaf.png"
              alt="Logo GEMA Foundation — Gaeni Moentari Nusantara"
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain"
            />
          </div>
        </footer>
      </main>

      {showFlowchartCodex && (
        <FlowchartSimulatorModal onClose={() => setShowFlowchartCodex(false)} />
      )}
    </div>
  );
}
