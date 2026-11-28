// ============================================================
// MBsG PLATFORM (Mari Belajar sambil Gaming) — Outer Game Hub
// Steam-inspired educational gaming library where students browse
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
        className={`${sizeClass} shrink-0 overflow-hidden rounded-lg border border-slate-700/80 bg-slate-900`}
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
      className={`${sizeClass} flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-700/80 bg-gradient-to-br from-[#1B1330] via-[#101828] to-[#0B1220]`}
      aria-label={`Ilustrasi ${game.title}`}
    >
      <svg viewBox="0 0 96 96" className="h-full w-full p-2" fill="none">
        <circle cx="48" cy="48" r="36" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
        <ellipse
          cx="48"
          cy="48"
          rx="32"
          ry="13"
          transform="rotate(30 48 48)"
          stroke="#A855F7"
          strokeWidth="2.2"
        />
        <ellipse
          cx="48"
          cy="48"
          rx="32"
          ry="13"
          transform="rotate(-30 48 48)"
          stroke="#38BDF8"
          strokeWidth="2.2"
        />
        <ellipse
          cx="48"
          cy="48"
          rx="32"
          ry="13"
          transform="rotate(90 48 48)"
          stroke="#F59E0B"
          strokeWidth="1.8"
          strokeOpacity="0.85"
        />
        <circle cx="48" cy="48" r="9" fill="#A855F7" />
        <circle cx="46" cy="46" r="3.5" fill="#E9D5FF" />
        <circle cx="75" cy="63" r="3.5" fill="#38BDF8" />
        <circle cx="22" cy="33" r="3.5" fill="#F59E0B" />
        <circle cx="48" cy="16" r="3.5" fill="#C084FC" />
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
    <div className="min-h-[100dvh] w-full bg-[#0A0E17] text-slate-100">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0A0E17]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Single wordmark */}
          <a
            href="#top"
            className="text-base font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 sm:text-lg"
          >
            MBsG Platform
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Navigasi utama platform"
            className="hidden items-center gap-7 text-sm font-medium text-slate-400 md:flex"
          >
            <a
              href="#katalog"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Katalog Game
            </a>
            <a
              href="#mapel"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Fokus Mapel
            </a>
            <button
              type="button"
              onClick={() => onOpenStudyGuide('stage_1')}
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Panduan Belajar
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Progres Siswa
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onOpenRiftbound}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
              Mainkan Riftbound
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {/* Featured Spotlight Hero — 2-Column Balanced Split */}
        <section className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#111725] p-6 sm:p-8 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold text-sky-400">
                Mari Belajar sambil Gaming · {PLATFORM_GAMES.length} Judul di Katalog ({playableCount}{' '}
                Siap Dimainkan)
              </p>
              <h1
                className="mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Satu tempat untuk bermain sekaligus menguasai mata pelajaran sekolah.
              </h1>
              <p className="mt-3.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Pilih game sesuai fokus mata pelajaran yang ingin dipelajari. Setiap game di MBsG
                dilengkapi panduan materi singkat dan tantangan langsung di dalam permainan.
              </p>
            </div>

            <div className="mt-6 border-t border-slate-800 pt-5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                <span className="font-semibold text-slate-200">Unggulan:</span>
                <span>Riftbound</span>
                <span aria-hidden="true">·</span>
                <span className="text-sky-400">Informatika</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">3 Stage / 90 Soal</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenRiftbound}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400 whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 shrink-0 fill-current" />
                  Buka Game Riftbound
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStudyGuide('stage_1')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-4 w-4 shrink-0 text-sky-400" />
                  Lihat Panduan Materi
                </button>
              </div>
            </div>
          </div>

          {/* Right: Featured Game Key Art Card */}
          <div className="group relative overflow-hidden rounded-xl border border-slate-800 bg-[#111725] lg:col-span-6">
            <img
              src={riftboundHeroArt}
              alt="Cuplikan dunia Riftbound: Slayer Corps"
              referrerPolicy="no-referrer"
              className="h-64 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] sm:h-80 lg:h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E17] via-[#0A0E17]/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <div className="text-xs font-semibold text-sky-300">
                Informatika · Action Platformer · Siap Dimainkan
              </div>
              <div className="mt-1 font-pixel text-[13px] leading-snug text-white sm:text-base">
                RIFTBOUND: SLAYER CORPS
              </div>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-300">
                Kuasai Berpikir Komputasional, Gerbang Logika, dan Sistem Biner untuk membuka 30
                chest di tiap stage dan mengalahkan 10 variasi boss.
              </p>
            </div>
          </div>
        </section>

        {/* Active Student Bar (if a student profile is already saved) */}
        {student && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#111725] px-5 py-3.5 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-300 tabular-nums">
              <span>
                Profil Aktif: <strong className="text-white">{student.username}</strong>
                {student.className ? ` (${student.className})` : ''}
              </span>
              <span aria-hidden="true" className="text-slate-700">
                ·
              </span>
              <span>
                Riftbound: <strong className="text-sky-400">{student.completedStages.length}/3 Stage</strong>
              </span>
              <span aria-hidden="true" className="text-slate-700">
                ·
              </span>
              <span>
                Soal Benar:{' '}
                <strong className="text-emerald-400">
                  {student.puzzlesCorrect}/{student.puzzlesAttempted}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenReport}
              className="font-semibold text-sky-400 transition hover:text-sky-300 whitespace-nowrap shrink-0"
            >
              Buka Catatan Progres →
            </button>
          </div>
        )}

        {/* Straightforward Multi-Game Library Catalog */}
        <section id="katalog" className="mt-10">
          <div className="flex flex-col gap-4 border-b border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Katalog Game MBsG
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Setiap game dirancang untuk satu fokus mata pelajaran. Pilih ikon game untuk
                memulai atau melihat silabus materinya.
              </p>
            </div>

            {/* Working Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                aria-label="Cari game atau mata pelajaran"
                placeholder="Cari game atau mapel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-800 bg-[#111725] pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-sky-500"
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
                      ? 'bg-sky-500 text-slate-950'
                      : 'border border-slate-800 bg-[#111725] text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {subj}
                </button>
              );
            })}
          </div>

          {/* Game Cards Grid */}
          {filteredGames.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-800 bg-[#111725] p-8 text-center">
              <p className="text-sm font-semibold text-slate-200">
                Tidak ada game yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSubject('Semua');
                  setSearchQuery('');
                }}
                className="mt-3 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-sky-400 hover:border-sky-500"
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
                    className={`group flex flex-col rounded-xl border bg-[#111725] p-5 transition-colors ${
                      isPlayable
                        ? 'border-sky-500/50 hover:border-sky-400'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Top Row: Square Game Icon + Title + Subject Metadata */}
                    <div className="flex items-start gap-4">
                      <GameCoverIcon game={game} sizeClass="h-20 w-20 sm:h-24 sm:w-24" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                          <span
                            className="font-semibold"
                            style={{ color: game.accentColor }}
                          >
                            {game.subject}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{isPlayable ? 'Siap Dimainkan' : 'Segera Hadir'}</span>
                        </div>
                        <h3 className="mt-1 text-base font-bold leading-snug text-white">
                          {game.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {game.genre} · {game.gradeRange}
                        </p>
                      </div>
                    </div>

                    {/* Subject Focus Explanation */}
                    <div className="mt-4 border-t border-slate-800/80 pt-3.5">
                      <div className="text-xs font-semibold text-slate-300">
                        Fokus Mapel: <span className="text-white">{game.subjectFocus}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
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
                            ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                            : 'border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 hover:text-white'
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

      {/* Clean Footer */}
      <footer className="mt-12 border-t border-slate-800/80 bg-[#080B12]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-8">
          <div>
            <span className="font-semibold text-slate-300">MBsG Platform</span> — Mari Belajar
            sambil Gaming · Katalog game edukasi interaktif per mata pelajaran.
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenRiftbound}
              className="text-slate-400 transition hover:text-white"
            >
              Riftbound: Slayer Corps
            </button>
            <button
              type="button"
              onClick={() => onOpenStudyGuide('stage_1')}
              className="text-slate-400 transition hover:text-white"
            >
              Panduan Materi
            </button>
          </div>
        </div>
      </footer>

      {/* Upcoming Game Syllabus Preview Modal */}
      {previewGame && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Silabus ${previewGame.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080E]/85 p-4"
        >
          <div className="w-full max-w-xl overflow-hidden rounded-xl border border-slate-700 bg-[#0E131F] text-slate-100 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4">
              <div className="flex items-center gap-3.5">
                <GameCoverIcon game={previewGame} sizeClass="h-16 w-16" />
                <div>
                  <div className="text-xs font-semibold" style={{ color: previewGame.accentColor }}>
                    {previewGame.subject} · Segera Hadir di MBsG
                  </div>
                  <h3 className="mt-0.5 text-lg font-bold text-white">{previewGame.title}</h3>
                  <p className="text-xs text-slate-400">
                    {previewGame.genre} · {previewGame.gradeRange}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewGame(null)}
                aria-label="Tutup pratinjau game"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-400">Fokus Mata Pelajaran</div>
                <p className="mt-1 font-semibold text-white">{previewGame.subjectFocus}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {previewGame.summary}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#121826] p-4">
                <div className="text-xs font-bold text-slate-200">
                  Materi yang Akan Dipelajari di Game Ini
                </div>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-300">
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

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-800 bg-[#0B0F19] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setPreviewGame(null)}
                className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500"
              >
                Kembali ke Katalog
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewGame(null);
                  onOpenRiftbound();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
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
