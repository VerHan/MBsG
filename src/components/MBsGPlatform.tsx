// ============================================================
// MBsG (Mari Belajar sambil Gaming) — Clean Educational App Hub
// White landing hero + Google Play–style minimalist app cards
// (Icon + Title + Mapel). Clicking any card opens its editorial
// App Profile detailing learning purpose, objectives & actions.
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, LogOut, Search, Upload, UserCheck } from 'lucide-react';
import type { StageKey, StudentProgress } from '../types';
import {
  filterPlatformGames,
  loadTeacherApps,
  mergeCatalogGames,
  PLATFORM_GAMES,
  PLATFORM_SUBJECTS,
  saveTeacherApps,
  type GameArtworkKey,
  type PlatformGameEntry,
  type PlatformSubject,
} from '../data/platformCatalog';
import {
  fetchMergedTeacherApps,
  saveTeacherAppWithSync,
} from '../services/catalogSyncService';
import { loginOrCreateStudent } from '../services/progressService';
import { computeStudentScore, getDisplayClassName } from '../services/studentAnalytics';
import { AppProfileModal } from './AppProfileModal';
import { TeacherUploadModal } from './TeacherUploadModal';
import { PWAInstallButton } from './PWAInstallButton';

import riftboundIcon from '../assets/images/game_icon_riftbound_1795870108559.jpg';
import mathQuestIcon from '../assets/images/game_icon_math_quest_1795870108544.jpg';
import bioLabIcon from '../assets/images/game_icon_bio_lab_1795870110296.jpg';
import chronoLexiconIcon from '../assets/images/game_icon_chrono_lexicon_1795870110753.jpg';
import nusantaraIcon from '../assets/images/game_icon_nusantara_1795870110592.jpg';

const ARTWORK_MAP: Partial<Record<GameArtworkKey, string>> = {
  riftbound: riftboundIcon,
  math_quest: mathQuestIcon,
  bio_lab: bioLabIcon,
  chrono_lexicon: chronoLexiconIcon,
  nusantara_voyage: nusantaraIcon,
};

interface MBsGPlatformProps {
  student: StudentProgress | null;
  onStudentUpdate: (profile: StudentProgress) => void;
  onStudentLogout: () => void;
  onRecordAppVisit: (app: {
    appId: string;
    appTitle: string;
    subject: string;
    totalStages: number;
  }) => void;
  onOpenRiftbound: () => void;
  onOpenStudyGuide: (stage: StageKey) => void;
  onOpenReport: () => void;
  onOpenAdmin: () => void;
}

function AppTileIcon({
  game,
  sizeClass = 'aspect-square w-full',
}: {
  game: PlatformGameEntry;
  sizeClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = ARTWORK_MAP[game.artworkKey];

  if (src && !imgFailed) {
    return (
      <div
        className={`${sizeClass} overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-sm`}
      >
        <img
          src={src}
          alt={`Ikon aplikasi ${game.title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Bespoke clean scientific/academic SVG icon for Atom Lab & teacher-uploaded apps
  if (game.artworkKey === 'atom_lab') {
    return (
      <div
        className={`${sizeClass} flex items-center justify-center overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-sky-50 to-white shadow-sm`}
        aria-label={`Ikon aplikasi ${game.title}`}
      >
        <svg viewBox="0 0 96 96" className="h-full w-full p-3" fill="none">
          <circle cx="48" cy="48" r="36" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="3 3" />
          <ellipse
            cx="48"
            cy="48"
            rx="32"
            ry="13"
            transform="rotate(30 48 48)"
            stroke="#7C3AED"
            strokeWidth="2.2"
          />
          <ellipse
            cx="48"
            cy="48"
            rx="32"
            ry="13"
            transform="rotate(-30 48 48)"
            stroke="#0284C7"
            strokeWidth="2.2"
          />
          <ellipse
            cx="48"
            cy="48"
            rx="32"
            ry="13"
            transform="rotate(90 48 48)"
            stroke="#D97706"
            strokeWidth="1.8"
            strokeOpacity="0.85"
          />
          <circle cx="48" cy="48" r="9" fill="#7C3AED" />
          <circle cx="46" cy="46" r="3.5" fill="#F5F3FF" />
          <circle cx="75" cy="63" r="3.5" fill="#0284C7" />
          <circle cx="22" cy="33" r="3.5" fill="#D97706" />
          <circle cx="48" cy="16" r="3.5" fill="#8B5CF6" />
        </svg>
      </div>
    );
  }

  // Clean monogram app tile for teacher-uploaded educational apps
  const initials = game.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      className={`${sizeClass} flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-slate-50 shadow-sm`}
      aria-label={`Ikon aplikasi ${game.title}`}
    >
      <BookOpen className="h-7 w-7 opacity-80" style={{ color: game.accentColor }} />
      <span
        className="mt-1.5 font-mono text-base font-extrabold tracking-tight"
        style={{ color: game.accentColor }}
      >
        {initials || 'ED'}
      </span>
    </div>
  );
}

export function MBsGPlatform({
  student,
  onStudentUpdate,
  onStudentLogout,
  onRecordAppVisit,
  onOpenRiftbound,
  onOpenStudyGuide,
  onOpenReport,
  onOpenAdmin,
}: MBsGPlatformProps) {
  const [teacherApps, setTeacherApps] = useState<PlatformGameEntry[]>(() => loadTeacherApps());
  const [selectedSubject, setSelectedSubject] = useState<PlatformSubject>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<PlatformGameEntry | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Full-name & class login state for students on MBsG landing page
  const [fullNameInput, setFullNameInput] = useState('');
  const [classNameInput, setClassNameInput] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullNameInput.trim();
    const cleanClass = classNameInput.trim();
    if (cleanName.length < 2) {
      setLoginError('Masukkan nama lengkap peserta terlebih dahulu.');
      return;
    }
    if (!cleanClass) {
      setLoginError('Masukkan asal kelas (contoh: VIII A atau X RPL 1).');
      return;
    }
    setLoginBusy(true);
    setLoginError(null);
    try {
      const { profile } = await loginOrCreateStudent(cleanName, cleanClass);
      onStudentUpdate(profile);
      setFullNameInput('');
      setClassNameInput('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Gagal masuk peserta.');
    } finally {
      setLoginBusy(false);
    }
  };

  const allGames = useMemo(
    () => mergeCatalogGames(PLATFORM_GAMES, teacherApps),
    [teacherApps]
  );

  const filteredGames = useMemo(
    () => filterPlatformGames(allGames, selectedSubject, searchQuery),
    [allGames, selectedSubject, searchQuery]
  );

  useEffect(() => {
    let cancelled = false;
    fetchMergedTeacherApps().then((merged) => {
      if (!cancelled) setTeacherApps(merged);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePublishTeacherApp = (entry: PlatformGameEntry) => {
    const next = [entry, ...teacherApps];
    setTeacherApps(next);
    void saveTeacherAppWithSync(entry);
    setSelectedSubject('Semua');
    setSearchQuery('');
    setSelectedApp(entry);
  };

  const handleDeleteTeacherApp = (id: string) => {
    const next = teacherApps.filter((a) => a.id !== id);
    setTeacherApps(next);
    saveTeacherApps(next);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-white text-slate-900">
      {/* 3-Zone Top Bar Contract — Crisp White MBsG Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Single clean brand wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg"
          >
            <img
              src="/icon-192.png"
              alt="Logo MBsG"
              className="h-7 w-7 rounded-lg"
            />
            MBsG
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="Navigasi utama MBsG"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
          >
            <a
              href="#katalog"
              className="transition-colors hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              Katalog App
            </a>
            <a
              href="#mapel"
              className="transition-colors hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              Mata Pelajaran
            </a>
            <a
              href="#untuk-guru"
              className="transition-colors hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              Untuk Guru
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="transition-colors hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              Panel Admin
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" />
              Unggah Media
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Clean White Landing Hero Section */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-sky-700 sm:text-sm">
                MBsG · Mari Belajar sambil Gaming
              </p>
              <h1
                className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Platform media pembelajaran interaktif karya guru untuk siswa.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                Tempat guru mengunggah aplikasi belajar, simulasi, dan game edukasi sesuai mata
                pelajaran. Siswa cukup memilih aplikasi di bawah, membaca tujuan belajarnya, lalu
                langsung belajar sambil bermain.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#katalog"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  <Compass className="h-4 w-4 shrink-0" />
                  Jelajahi Katalog App
                </a>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(true)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-sky-600 hover:text-sky-700 whitespace-nowrap shrink-0"
                >
                  <Upload className="h-4 w-4 shrink-0 text-sky-600" />
                  Unggah Media Guru
                </button>
                <PWAInstallButton />
              </div>
            </div>

            {/* Quiet Hairline Editorial Summary Row */}
            <div className="mt-10 grid gap-6 border-t border-slate-100 pt-7 sm:grid-cols-3">
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {allGames.length} Aplikasi di Katalog
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Mencakup Informatika, Matematika, IPA, Bahasa Inggris, hingga IPS.
                </p>
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Terbuka untuk Guru</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Guru dapat menambahkan media ajar atau tautan aplikasi interaktif kapan saja.
                </p>
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Ringan sebagai Aplikasi PWA</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Dapat dipasang langsung di layar utama HP atau komputer sekolah.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Play Store–Style Minimalist App Catalog */}
        <section id="katalog" className="bg-[#F8FAFC] py-10 sm:py-12">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            {/* Student Full-Name Login Bar OR Active Student Session Bar */}
            {student ? (
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs shadow-sm">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Peserta: <strong className="text-slate-900">{student.username}</strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>
                    Kelas:{' '}
                    <strong className="text-slate-900">
                      {getDisplayClassName(student.className)}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>
                    Skor Total:{' '}
                    <strong className="font-mono text-sky-700">
                      {computeStudentScore(student)}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>
                    Stage:{' '}
                    <strong className="text-emerald-700">{student.completedStages.length}/3</strong>
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={onOpenReport}
                    className="font-semibold text-sky-700 transition hover:text-sky-900 whitespace-nowrap shrink-0"
                  >
                    Progres Saya
                  </button>
                  <button
                    type="button"
                    onClick={onStudentLogout}
                    className="inline-flex items-center gap-1 font-medium text-slate-500 transition hover:text-rose-700 whitespace-nowrap shrink-0"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Ganti Peserta
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleStudentLogin}
                className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Buat / Masuk Akun Peserta (Opsional untuk Simpan Progres)
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Semua aplikasi bisa langsung dimainkan sebagai{' '}
                      <strong className="text-slate-700">Tamu</strong>. Isi nama lengkap &amp; kelas
                      jika ingin progres, stage terbuka, dan skor tersimpan untuk guru.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-xs font-semibold text-sky-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    Buka Panel Admin / Guru →
                  </button>
                </div>

                <div className="mt-3.5 grid gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <label htmlFor="mbsg-student-name" className="sr-only">
                      Nama Lengkap Peserta
                    </label>
                    <input
                      id="mbsg-student-name"
                      type="text"
                      placeholder="Nama Lengkap (contoh: Budi Santoso)"
                      value={fullNameInput}
                      onChange={(e) => setFullNameInput(e.target.value)}
                      className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label htmlFor="mbsg-student-class" className="sr-only">
                      Kelas
                    </label>
                    <input
                      id="mbsg-student-class"
                      type="text"
                      placeholder="Kelas (contoh: VIII A / X RPL 1)"
                      value={classNameInput}
                      onChange={(e) => setClassNameInput(e.target.value)}
                      className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      disabled={loginBusy}
                      className="min-h-[42px] w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50 sm:text-sm"
                    >
                      {loginBusy ? 'Memproses...' : 'Buat / Masuk Akun'}
                    </button>
                  </div>
                </div>
                {loginError && (
                  <p className="mt-2 text-xs font-semibold text-rose-700">{loginError}</p>
                )}
              </form>
            )}

            {/* Catalog Heading & Search */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Katalog Aplikasi Belajar
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Pilih salah satu aplikasi untuk melihat profil tujuan pembelajaran dan mulai
                  belajar.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  aria-label="Cari aplikasi atau mata pelajaran"
                  placeholder="Cari judul app atau mapel..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                />
              </div>
            </div>

            {/* Subject Filter Bar */}
            <div
              id="mapel"
              className="mt-5 flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter mata pelajaran"
            >
              {PLATFORM_SUBJECTS.map((subj) => {
                const active = selectedSubject === subj;
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSelectedSubject(subj)}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {subj}
                  </button>
                );
              })}
            </div>

            {/* Play Store–Style Minimalist Grid: Icon + Title + Mapel ONLY */}
            {filteredGames.length === 0 ? (
              <div className="mt-7 rounded-xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  Belum ada aplikasi yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('Semua');
                    setSearchQuery('');
                  }}
                  className="mt-3 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-sky-700 hover:border-sky-500"
                >
                  Tampilkan Semua Aplikasi
                </button>
              </div>
            ) : (
              <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:gap-5">
                {filteredGames.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => setSelectedApp(game)}
                    className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    <AppTileIcon game={game} sizeClass="aspect-square w-full" />
                    <h3 className="mt-3 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-sky-700">
                      {game.title}
                    </h3>
                    <p
                      className="mt-1 truncate text-xs font-semibold"
                      style={{ color: game.accentColor }}
                    >
                      {game.subject}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Clean "Untuk Guru" Publishing Section */}
        <section id="untuk-guru" className="border-t border-slate-200 bg-white py-12">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-sky-700">Ruang Kontribusi Guru</p>
                <h2
                  className="mt-2 text-2xl font-bold tracking-tight text-slate-900"
                  style={{ textWrap: 'balance' }}
                >
                  Bagikan media belajar buatan Anda dalam satu katalog bersama.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  MBsG dirancang agar setiap guru dapat mengunggah game edukasi, simulasi
                  interaktif, atau kuis berbasis web lengkap dengan tujuan pembelajarannya.
                </p>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(true)}
                  className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0 sm:text-sm"
                >
                  <Upload className="h-4 w-4 shrink-0" />
                  Unggah Media Sekarang
                </button>
              </div>

              <div className="grid gap-6 border-t border-slate-100 pt-6 sm:grid-cols-3 lg:col-span-7 lg:border-t-0 lg:pt-0">
                <div>
                  <div className="font-mono text-xs font-bold text-sky-700">01.</div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                    Tentukan Mapel &amp; Tujuan
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Isi judul media, mata pelajaran, jenjang kelas, serta capaian belajar siswa.
                  </p>
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-sky-700">02.</div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                    Tautkan Aplikasi Web
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Sertakan tautan simulasi, kuis, atau game interaktif yang sudah Anda buat.
                  </p>
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-sky-700">03.</div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                    Langsung Tampil di Katalog
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Aplikasi langsung muncul di katalog MBsG dan siap diakses siswa dari perangkat
                    apa pun.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean White Footer */}
      <footer className="border-t border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-2">
            <img src="/icon-192.png" alt="" aria-hidden="true" className="h-5 w-5 rounded" />
            <span>
              <strong className="text-slate-800">MBsG</strong> — Mari Belajar sambil Gaming
            </span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSelectedApp(PLATFORM_GAMES[0])}
              className="font-medium text-slate-600 transition hover:text-sky-700"
            >
              Riftbound: Slayer Corps
            </button>
            <button
              type="button"
              onClick={() => onOpenStudyGuide('stage_1')}
              className="font-medium text-slate-600 transition hover:text-sky-700"
            >
              Panduan Materi
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="font-medium text-slate-600 transition hover:text-sky-700"
            >
              Panel Admin
            </button>
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="font-medium text-slate-600 transition hover:text-sky-700"
            >
              Unggah Media
            </button>
          </div>
        </div>
      </footer>

      {/* App Profile Detail Modal (Opens on Clicking Any Play Store Card) */}
      {selectedApp && (
        <AppProfileModal
          game={selectedApp}
          iconElement={<AppTileIcon game={selectedApp} sizeClass="h-20 w-20 sm:h-24 sm:w-24" />}
          onClose={() => setSelectedApp(null)}
          onLaunchRiftbound={() => {
            onRecordAppVisit({
              appId: 'riftbound',
              appTitle: 'Riftbound: Slayer Corps',
              subject: 'Informatika',
              totalStages: 3,
            });
            onOpenRiftbound();
          }}
          onOpenStudyGuide={onOpenStudyGuide}
          onDeleteTeacherApp={handleDeleteTeacherApp}
        />
      )}

      {/* Teacher Media Upload Modal */}
      {showUploadModal && (
        <TeacherUploadModal
          onClose={() => setShowUploadModal(false)}
          onPublish={handlePublishTeacherApp}
        />
      )}
    </div>
  );
}
