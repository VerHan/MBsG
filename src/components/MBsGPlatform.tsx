// ============================================================
// MBsG (Mari Belajar sambil Gaming) — Clean Educational App Hub
// White landing hero + Google Play–style minimalist app cards
// (Icon + Title + Mapel). Clicking any card opens its editorial
// App Profile detailing learning purpose, objectives & actions.
// ============================================================

import { useMemo, useState } from 'react';
import { Compass, LogOut, Search, Upload, UserCheck } from 'lucide-react';
import type { StageKey, StudentProgress } from '../types';
import {
  filterPlatformGames,
  mergeCatalogGames,
  PLATFORM_GAMES,
  PLATFORM_SUBJECTS,
  type PlatformGameEntry,
  type PlatformSubject,
} from '../data/platformCatalog';
import { loginOrCreateStudent } from '../services/progressService';
import { computeStudentScore, getDisplayClassName } from '../services/studentAnalytics';
import { AppTileIcon } from './AppTileIcon';
import { TeacherUploadModal } from './TeacherUploadModal';
import { PWAInstallButton } from './PWAInstallButton';

interface MBsGPlatformProps {
  student: StudentProgress | null;
  teacherApps: PlatformGameEntry[];
  onStudentUpdate: (profile: StudentProgress) => void;
  onStudentLogout: () => void;
  onSelectApp: (game: PlatformGameEntry) => void;
  onPublishTeacherApp: (entry: PlatformGameEntry) => void;
  onOpenStudyGuide: (stage: StageKey) => void;
  onOpenReport: () => void;
  onOpenAdmin: () => void;
}

export function MBsGPlatform({
  student,
  teacherApps,
  onStudentUpdate,
  onStudentLogout,
  onSelectApp,
  onPublishTeacherApp,
  onOpenStudyGuide,
  onOpenReport,
  onOpenAdmin,
}: MBsGPlatformProps) {
  const [selectedSubject, setSelectedSubject] = useState<PlatformSubject>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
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

  const handlePublishTeacherApp = (entry: PlatformGameEntry) => {
    setSelectedSubject('Semua');
    setSearchQuery('');
    onPublishTeacherApp(entry);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-white text-slate-900">
      {/* Crisp White MBsG Header with SMK Muhammadiyah 04 Bangsri (Left) & GEMA Foundation (Right) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-8 sm:py-3.5">
          {/* Left: MBsG Logo + SMK Muhammadiyah 04 Bangsri Logo */}
          <div
            data-testid="header-brand-smk"
            className="flex items-center gap-2.5 shrink-0 sm:gap-3"
          >
            <a
              href="#top"
              className="inline-flex items-center gap-2 text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:gap-2.5 sm:text-lg"
            >
              <img
                src="/icon-192.png"
                alt="Logo MBsG"
                className="h-7 w-7 rounded-lg shrink-0"
              />
              MBsG
            </a>
            <span aria-hidden="true" className="h-6 w-px bg-slate-200 shrink-0" />
            <img
              src="/assets/aistudio/Logo_SMK_e7069864.png"
              alt="Logo SMK Muhammadiyah 04 Bangsri"
              title="SMK Muhammadiyah 04 Bangsri"
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain shrink-0 sm:h-9"
            />
          </div>

          {/* Center: 4 concise single-line text nav links */}
          <nav
            aria-label="Navigasi utama MBsG"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex"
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

          {/* Right: Primary Action + GEMA Foundation Logo */}
          <div
            data-testid="header-right-gema"
            className="flex items-center gap-2.5 shrink-0 sm:gap-3.5"
          >
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0 sm:min-h-[40px] sm:gap-2 sm:px-4 sm:text-sm"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" />
              <span>Unggah Media</span>
            </button>
            <span aria-hidden="true" className="h-6 w-px bg-slate-200 shrink-0" />
            <img
              src="/assets/aistudio/Gema_Foundation_e3286aaf.png"
              alt="Logo GEMA Foundation — Gaeni Moentari Nusantara"
              title="GEMA Foundation — Gaeni Moentari Nusantara"
              referrerPolicy="no-referrer"
              className="h-5 w-auto object-contain shrink-0 sm:h-7"
            />
          </div>
        </div>
      </header>

      <main id="top">
        {/* Clean White Landing Hero Section */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-sky-700 sm:text-sm">
                MBsG · Mari Belajar sambil Gaming · SMK Muhammadiyah 04 Bangsri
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
                    <strong className="text-emerald-700">{student.completedStages.length}/5</strong>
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
                    data-app-card={game.id}
                    onClick={() => onSelectApp(game)}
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
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <img src="/icon-192.png" alt="" aria-hidden="true" className="h-5 w-5 rounded" />
            <span>
              <strong className="text-slate-800">MBsG</strong> — Mari Belajar sambil Gaming
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <div className="inline-flex items-center gap-2.5">
              <img
                src="/assets/aistudio/Logo_SMK_e7069864.png"
                alt="SMK Muhammadiyah 04 Bangsri"
                referrerPolicy="no-referrer"
                className="h-6 w-auto object-contain"
              />
              <img
                src="/assets/aistudio/Gema_Foundation_e3286aaf.png"
                alt="GEMA Foundation"
                referrerPolicy="no-referrer"
                className="h-5 w-auto object-contain"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onSelectApp(PLATFORM_GAMES[0])}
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
