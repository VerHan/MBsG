// ============================================================
// MBsG — Full-Screen Pre-Game Information Page (AppProfilePage)
// Shown full-screen when a student opens any app from the MBsG
// catalog BEFORE entering the game lobby:
//   - Tujuan Aplikasi & Materi yang Diampu
//   - Capaian Pembelajaran (CP) & Tujuan Pembelajaran
//   - Instruksi & Aturan Dasar Bermain (Rules only — NO stage breakdown)
//   - Primary CTA to enter the full-screen Game Lobby & Per-Stage Guide
// ============================================================

import { ArrowLeft, ArrowRight, ExternalLink, Trash2 } from 'lucide-react';
import {
  getEntryCpStatement,
  getEntryGameRules,
  type PlatformGameEntry,
} from '../data/platformCatalog';
import { AppTileIcon } from './AppTileIcon';
import riftboundHeroArt from '../assets/images/riftbound_hero_keyart_1795870107488.jpg';

export interface AppProfilePageProps {
  game: PlatformGameEntry;
  onBackToCatalog: () => void;
  onEnterGameLobby: () => void;
  onDeleteTeacherApp?: (id: string) => void;
}

export function AppProfilePage({
  game,
  onBackToCatalog,
  onEnterGameLobby,
  onDeleteTeacherApp,
}: AppProfilePageProps) {
  const isRiftbound = game.id === 'riftbound';
  const isExternal = game.status === 'external' && Boolean(game.externalUrl);
  const cpStatement = getEntryCpStatement(game);
  const gameRules = getEntryGameRules(game);

  return (
    <div
      data-page="app-info"
      className="min-h-[100dvh] w-full bg-white text-slate-900"
    >
      {/* Strict 3-Zone Sticky White Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8 sm:py-3.5">
          {/* Zone 1: Back to MBsG Catalog */}
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 sm:gap-2 sm:px-3.5 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">Katalog MBsG</span>
            <span className="hidden sm:inline">Kembali ke Katalog MBsG</span>
          </button>

          {/* Zone 2: Quiet Context Label */}
          <div className="hidden min-w-0 truncate text-xs font-medium text-slate-500 md:block">
            Informasi Media Pembelajaran <span aria-hidden="true">·</span>{' '}
            <span className="font-semibold" style={{ color: game.accentColor }}>
              {game.subject}
            </span>
          </div>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {isRiftbound ? (
              <button
                type="button"
                onClick={onEnterGameLobby}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0 sm:gap-2 sm:px-4 sm:text-sm"
              >
                <span className="sm:hidden">Masuk Game</span>
                <span className="hidden sm:inline">Masuk ke Panduan Game</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            ) : isExternal && game.externalUrl ? (
              <a
                href={game.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0 sm:gap-2 sm:px-4 sm:text-sm"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                <span>Buka Media</span>
              </a>
            ) : (
              <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                {game.isTeacherUploaded ? 'Karya Guru MBsG' : 'Segera Hadir'}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Full-Screen Editorial Content Container */}
      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-11">
        {/* Hero Header */}
        <section className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="shrink-0">
            <AppTileIcon game={game} sizeClass="h-24 w-24 sm:h-28 sm:w-28" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-slate-500 sm:text-sm">
              <span className="font-semibold" style={{ color: game.accentColor }}>
                {game.subject}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{game.gradeRange}</span>
              <span aria-hidden="true"> · </span>
              <span
                className={
                  isRiftbound || isExternal ? 'font-semibold text-emerald-700' : 'text-slate-600'
                }
              >
                {isRiftbound
                  ? 'Siap Dimainkan'
                  : isExternal
                    ? 'Media Tautan Aktif'
                    : game.isTeacherUploaded
                      ? 'Karya Guru MBsG'
                      : 'Segera Hadir'}
              </span>
            </div>

            <h1
              className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {game.title}
            </h1>

            <p className="mt-2 text-sm font-medium text-slate-600 sm:text-base">
              Materi yang diampu: <strong className="text-slate-900">{game.subjectFocus}</strong>
            </p>

            {/* Primary Entry Action */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isRiftbound ? (
                <button
                  type="button"
                  data-enter-lobby="true"
                  onClick={onEnterGameLobby}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  <span>Masuk ke Lobi &amp; Panduan Game</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              ) : isExternal && game.externalUrl ? (
                <a
                  href={game.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  <span>Buka Media Pembelajaran</span>
                </a>
              ) : game.isTeacherUploaded ? (
                <span className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-600">
                  Profil media tersimpan di katalog MBsG (belum melampirkan tautan web)
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onEnterGameLobby}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  <span>Coba Riftbound yang Sudah Siap</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              )}

              {game.isTeacherUploaded && onDeleteTeacherApp && (
                <button
                  type="button"
                  onClick={() => onDeleteTeacherApp(game.id)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-4 w-4 shrink-0" />
                  <span>Hapus dari Katalog</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 4-Column Hairline Metadata Strip */}
        <dl className="mt-8 grid grid-cols-2 border-y border-slate-200 py-5 sm:grid-cols-4 sm:divide-x sm:divide-slate-200">
          <div className="pb-4 pr-4 sm:pb-0">
            <dt className="text-xs font-medium text-slate-500">Mata Pelajaran</dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">{game.subject}</dd>
          </div>
          <div className="pb-4 pl-4 sm:px-5 sm:pb-0">
            <dt className="text-xs font-medium text-slate-500">Jenjang Sasaran</dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">{game.gradeRange}</dd>
          </div>
          <div className="border-t border-slate-100 pt-4 pr-4 sm:border-t-0 sm:px-5 sm:pt-0">
            <dt className="text-xs font-medium text-slate-500">Bentuk Media</dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">{game.mediaFormat}</dd>
          </div>
          <div className="border-t border-slate-100 pt-4 pl-4 sm:border-t-0 sm:pl-5 sm:pt-0">
            <dt className="text-xs font-medium text-slate-500">Penyusun</dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">{game.creator}</dd>
          </div>
        </dl>

        {/* Section 01: Tujuan Aplikasi & Materi yang Diampu */}
        <section className="mt-9 grid gap-8 lg:grid-cols-12">
          <div className={isRiftbound ? 'lg:col-span-7' : 'lg:col-span-12'}>
            <div className="font-mono text-xs font-bold text-sky-700">01 · PROFIL PEMBELAJARAN</div>
            <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900">
              Tujuan Aplikasi &amp; Materi yang Diampu
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              {game.learningPurpose}
            </p>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="text-xs font-semibold text-slate-500">Fokus Materi yang Diampu</div>
              <div className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                {game.subjectFocus}
              </div>
            </div>
          </div>

          {isRiftbound && (
            <figure className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img
                  src={riftboundHeroArt}
                  alt="Cuplikan tampilan permainan Riftbound: Slayer Corps"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <figcaption className="mt-2 text-xs text-slate-500">
                Cuplikan dunia Riftbound: Slayer Corps — media belajar Informatika berbasis aksi 2D.
              </figcaption>
            </figure>
          )}
        </section>

        {/* Section 02: Capaian Pembelajaran (CP) & Tujuan Pembelajaran */}
        <section className="mt-10 border-t border-slate-200 pt-9">
          <div className="font-mono text-xs font-bold text-sky-700">02 · KURIKULUM &amp; CAPAIAN</div>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900">
            Capaian Pembelajaran (CP) &amp; Tujuan Pembelajaran
          </h2>

          <div className="mt-4 rounded-xl border border-sky-200/80 bg-sky-50/50 p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-800">
              Capaian Pembelajaran (CP)
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-800 sm:text-base">
              {cpStatement}
            </p>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-bold text-slate-900">
              Tujuan Pembelajaran yang Ditargetkan
            </h3>
            <ol className="mt-3 divide-y divide-slate-100 border-y border-slate-200">
              {game.learningObjectives.map((objective, index) => (
                <li
                  key={objective}
                  className="flex items-baseline gap-4 py-3.5 text-sm leading-relaxed text-slate-700"
                >
                  <span className="font-mono text-xs font-bold text-sky-700 tabular-nums shrink-0">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <span>{objective}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Section 03: Instruksi & Aturan Bermain (Rules Only — NO Stage Breakdown) */}
        <section className="mt-10 border-t border-slate-200 pt-9">
          <div className="font-mono text-xs font-bold text-sky-700">03 · ATURAN BERMAIN</div>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900">
            Instruksi &amp; Aturan Dasar Game
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Pahami aturan dasar berikut sebelum masuk ke lobi permainan. Penjelasan isi permainan
            dan panduan materi per stage tersedia di halaman berikutnya.
          </p>

          <ol className="mt-5 space-y-3">
            {gameRules.map((rule, index) => (
              <li
                key={rule}
                className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700"
              >
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-xs font-bold text-slate-800 tabular-nums">
                  {index + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Quiet Teacher Note */}
        <section className="mt-10 border-t border-slate-200 pt-8">
          <h3 className="text-sm font-bold text-slate-900">Catatan Penggunaan untuk Guru</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{game.classroomNote}</p>
        </section>

        {/* Bottom Primary CTA Footer */}
        <div className="mt-10 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-slate-200 pt-7 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Kembali ke Katalog MBsG</span>
          </button>

          {isRiftbound ? (
            <button
              type="button"
              onClick={onEnterGameLobby}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap"
            >
              <span>Lanjut ke Lobi &amp; Panduan Game</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          ) : isExternal && game.externalUrl ? (
            <a
              href={game.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>Buka Media Pembelajaran</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onEnterGameLobby}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap"
            >
              <span>Masuk ke Lobi Riftbound</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
