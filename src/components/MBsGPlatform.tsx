// ============================================================
// MBsG PLATFORM (Mari Belajar sambil Gaming) — Outer Game Hub
// Clean, bright white educational library where students browse
// games by subject focus and launch Riftbound: Slayer Corps (or
// future MBsG titles registered in src/data/platformCatalog.ts).
// ============================================================

import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Play, Search, X } from 'lucide-react';
import type { StageKey, StudentProgress } from '../types';
import {
  filterPlatformGames,
  PLATFORM_GAMES,
  PLATFORM_SUBJECTS,
  type GameArtworkKey,
  type PlatformGameEntry,
  type PlatformSubject,
} from '../data/platformCatalog';

import riftboundHeroArt from '../assets/images/riftbound_hero_keyart_1795870107488.jpg';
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
  onOpenRiftbound: () => void;
  onOpenStudyGuide: (stage: StageKey) => void;
  onOpenReport: () => void;
}

function GameCoverIcon({
  game,
  sizeClass = 'h-24 w-24',
}: {
  game: PlatformGameEntry;
  sizeClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = ARTWORK_MAP[game.artworkKey];

  if (src && !imgFailed) {
    return (
      <div
        className={`${sizeClass} shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm`}
      >
        <img
          src={src}
          alt={`Ikon game ${game.title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
      </div>
    );
  }

  // Bespoke inline SVG scientific artwork for Atom Lab (and resilient fallback)
  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 via-sky-50 to-white shadow-sm`}
      aria-label={`Ilustrasi ${game.title}`}
    >
      <svg viewBox="0 0 96 96" className="h-full w-full p-2" fill="none">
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

export function MBsGPlatform({
  student,
  onOpenRiftbound,
  onOpenStudyGuide,
  onOpenReport,
}: MBsGPlatformProps) {
  const [selectedSubject, setSelectedSubject] = useState<PlatformSubject>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewGame, setPreviewGame] = useState<PlatformGameEntry | null>(null);

  const filteredGames = useMemo(
    () => filterPlatformGames(PLATFORM_GAMES, selectedSubject, searchQuery),
    [selectedSubject, searchQuery]
  );

  const playableCount = PLATFORM_GAMES.filter((g) => g.status === 'playable').length;

  const handleSelectGame = (game: PlatformGameEntry) => {
    if (game.id === 'riftbound') {
      onOpenRiftbound();
    } else {
      setPreviewGame(game);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F8FAFC] text-slate-900">
      {/* 3-Zone Top Bar Contract — Crisp White Educational Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Single wordmark */}
          <a
            href="#top"
            className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg"
          >
            MBsG Platform
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Navigasi utama platform"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
          >
            <a
              href="#katalog"
              className="transition-colors hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              Katalog Game
            </a>
            <a
              href="#mapel"
              className="transition-colors hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              Fokus Mapel
            </a>
            <button
              type="button"
              onClick={() => onOpenStudyGuide('stage_1')}
              className="transition-colors hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              Panduan Belajar
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="transition-colors hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              Progres Siswa
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onOpenRiftbound}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
              Mainkan Riftbound
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {/* Featured Spotlight Hero — Crisp White Educational 2-Column Split */}
        <section className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold text-sky-700">
                Mari Belajar sambil Gaming · {PLATFORM_GAMES.length} Judul di Katalog ({playableCount}{' '}
                Siap Dimainkan)
              </p>
              <h1
                className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Satu tempat untuk bermain sekaligus menguasai mata pelajaran sekolah.
              </h1>
              <p className="mt-3.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                Pilih media belajar berbasis game sesuai fokus mata pelajaran yang ingin dikuasai.
                Setiap game di MBsG dilengkapi panduan materi terstruktur dan soal langsung di
                dalam permainan.
              </p>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                <span className="font-semibold text-slate-800">Unggulan:</span>
                <span className="text-slate-700">Riftbound</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-sky-700">Informatika</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-600 tabular-nums">3 Stage / 90 Soal</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenRiftbound}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 shrink-0 fill-current" />
                  Buka Game Riftbound
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStudyGuide('stage_1')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-sky-500 hover:text-sky-700 whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-4 w-4 shrink-0 text-sky-600" />
                  Lihat Panduan Materi
                </button>
              </div>
            </div>
          </div>

          {/* Right: Featured Game Preview Card framed on crisp white */}
          <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-6">
            <div className="relative h-56 overflow-hidden bg-slate-100 sm:h-64 lg:flex-1">
              <img
                src={riftboundHeroArt}
                alt="Cuplikan dunia Riftbound: Slayer Corps"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <div className="border-t border-slate-200 bg-white p-5 sm:px-6 sm:py-5">
              <div className="text-xs font-semibold text-sky-700">
                Informatika · Action Platformer · Siap Dimainkan
              </div>
              <div className="mt-1 font-pixel text-[13px] leading-snug text-slate-900 sm:text-base">
                RIFTBOUND: SLAYER CORPS
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Kuasai Berpikir Komputasional, Gerbang Logika, dan Sistem Biner untuk membuka 30
                chest soal di tiap stage dan mengalahkan 10 variasi boss.
              </p>
            </div>
          </div>
        </section>

        {/* Active Student Bar (if a student profile is already saved) */}
        {student && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs shadow-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 tabular-nums">
              <span>
                Profil Aktif: <strong className="text-slate-900">{student.username}</strong>
                {student.className ? ` (${student.className})` : ''}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                Riftbound:{' '}
                <strong className="text-sky-700">{student.completedStages.length}/3 Stage</strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                Soal Benar:{' '}
                <strong className="text-emerald-700">
                  {student.puzzlesCorrect}/{student.puzzlesAttempted}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenReport}
              className="font-semibold text-sky-700 transition hover:text-sky-900 whitespace-nowrap shrink-0"
            >
              Buka Catatan Progres →
            </button>
          </div>
        )}

        {/* Straightforward Multi-Game Library Catalog */}
        <section id="katalog" className="mt-10">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Katalog Game MBsG
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Setiap game dirancang untuk satu fokus mata pelajaran. Pilih ikon game untuk
                memulai belajar atau melihat silabus materinya.
              </p>
            </div>

            {/* Working Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Cari game atau mata pelajaran"
                placeholder="Cari game atau mapel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          {/* Subject Filter Segmented Controls */}
          <div
            id="mapel"
            className="mt-4 flex flex-wrap items-center gap-1.5"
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
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {subj}
                </button>
              );
            })}
          </div>

          {/* Game Cards Grid */}
          {filteredGames.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <p className="text-sm font-semibold text-slate-800">
                Tidak ada game yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSubject('Semua');
                  setSearchQuery('');
                }}
                className="mt-3 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-sky-700 hover:border-sky-500"
              >
                Tampilkan Semua Game
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredGames.map((game) => {
                const isPlayable = game.status === 'playable';
                return (
                  <article
                    key={game.id}
                    className={`group flex flex-col rounded-xl border bg-white p-5 shadow-sm transition-colors ${
                      isPlayable
                        ? 'border-sky-300 hover:border-sky-500'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {/* Top Row: Square Game Icon + Title + Subject Metadata */}
                    <div className="flex items-start gap-4">
                      <GameCoverIcon game={game} sizeClass="h-20 w-20 sm:h-24 sm:w-24" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span
                            className="font-bold"
                            style={{ color: game.accentColor }}
                          >
                            {game.subject}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={isPlayable ? 'font-semibold text-emerald-700' : ''}>
                            {isPlayable ? 'Siap Dimainkan' : 'Segera Hadir'}
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-bold leading-snug text-slate-900">
                          {game.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {game.genre} · {game.gradeRange}
                        </p>
                      </div>
                    </div>

                    {/* Subject Focus Explanation */}
                    <div className="mt-4 border-t border-slate-100 pt-3.5">
                      <div className="text-xs font-semibold text-slate-600">
                        Fokus Mapel: <span className="text-slate-900">{game.subjectFocus}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {game.summary}
                      </p>
                    </div>

                    {/* Card Footer Action */}
                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {game.stageCount} Stage · {game.questionCount} Soal
                      </span>

                      <button
                        type="button"
                        onClick={() => handleSelectGame(game)}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                          isPlayable
                            ? 'bg-sky-600 text-white hover:bg-sky-700'
                            : 'border border-slate-300 bg-white text-slate-700 hover:border-sky-500 hover:text-sky-700'
                        }`}
                      >
                        {isPlayable ? (
                          <>
                            <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                            Buka Game
                          </>
                        ) : (
                          <>
                            Lihat Silabus
                            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Clean White Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-8">
          <div>
            <span className="font-semibold text-slate-800">MBsG Platform</span> — Mari Belajar
            sambil Gaming · Media pembelajaran interaktif berbasis game per mata pelajaran.
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenRiftbound}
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
          </div>
        </div>
      </footer>

      {/* Upcoming Game Syllabus Preview Modal (Crisp Light Educational Surface) */}
      {previewGame && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Silabus ${previewGame.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-3.5">
                <GameCoverIcon game={previewGame} sizeClass="h-16 w-16" />
                <div>
                  <div className="text-xs font-bold" style={{ color: previewGame.accentColor }}>
                    {previewGame.subject} · Segera Hadir di MBsG
                  </div>
                  <h3 className="mt-0.5 text-lg font-bold text-slate-900">{previewGame.title}</h3>
                  <p className="text-xs text-slate-500">
                    {previewGame.genre} · {previewGame.gradeRange}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewGame(null)}
                aria-label="Tutup pratinjau game"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-500">Fokus Mata Pelajaran</div>
                <p className="mt-1 font-bold text-slate-900">{previewGame.subjectFocus}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {previewGame.summary}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-bold text-slate-800">
                  Materi yang Akan Dipelajari di Game Ini
                </div>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                  {previewGame.learningTopics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: previewGame.accentColor }}
                      />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setPreviewGame(null)}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-slate-400 hover:text-slate-900"
              >
                Kembali ke Katalog
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewGame(null);
                  onOpenRiftbound();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Coba Riftbound Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
