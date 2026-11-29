// ============================================================
// MBsG — Editorial App Profile Modal (Play Store–inspired)
// Opens when a student or teacher clicks any app card in the
// catalog. Explains the app's learning purpose, objectives,
// curriculum coverage, and classroom guidance — zero AI slop.
// ============================================================

import { BookOpen, ExternalLink, Play, Trash2, X } from 'lucide-react';
import type { StageKey } from '../types';
import type { PlatformGameEntry } from '../data/platformCatalog';
import riftboundHeroArt from '../assets/images/riftbound_hero_keyart_1795870107488.jpg';

interface AppProfileModalProps {
  game: PlatformGameEntry;
  iconElement: React.ReactNode;
  onClose: () => void;
  onLaunchRiftbound: () => void;
  onOpenStudyGuide: (stage: StageKey) => void;
  onDeleteTeacherApp?: (id: string) => void;
}

export function AppProfileModal({
  game,
  iconElement,
  onClose,
  onLaunchRiftbound,
  onOpenStudyGuide,
  onDeleteTeacherApp,
}: AppProfileModalProps) {
  const isRiftbound = game.id === 'riftbound';
  const isExternal = game.status === 'external' && Boolean(game.externalUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Profil aplikasi ${game.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        {/* Top Close Strip */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-3.5 sm:px-8">
          <div className="text-xs font-medium text-slate-500">
            Profil Media Pembelajaran <span aria-hidden="true">·</span>{' '}
            <span className="font-semibold" style={{ color: game.accentColor }}>
              {game.subject}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup profil aplikasi"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Editorial Profile Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-7">
          {/* App Store–Style Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="shrink-0">{iconElement}</div>

            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-slate-500">
                <span className="font-semibold" style={{ color: game.accentColor }}>
                  {game.subject}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{game.creator}</span>
                <span aria-hidden="true"> · </span>
                <span className={isRiftbound || isExternal ? 'font-semibold text-emerald-700' : ''}>
                  {isRiftbound
                    ? 'Siap Dimainkan'
                    : isExternal
                      ? 'Media Tautan Aktif'
                      : game.isTeacherUploaded
                        ? 'Karya Guru MBsG'
                        : 'Segera Hadir'}
                </span>
              </div>

              <h2
                className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                {game.title}
              </h2>

              <p className="mt-1.5 text-sm text-slate-600">{game.subjectFocus}</p>

              {/* Single Dominant Primary CTA + Quiet Secondary Action */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {isRiftbound ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onLaunchRiftbound();
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0"
                    >
                      <Play className="h-4 w-4 shrink-0 fill-current" />
                      Buka &amp; Mainkan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenStudyGuide('stage_1');
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-sky-500 hover:text-sky-700 whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="h-4 w-4 shrink-0 text-sky-600" />
                      Baca Panduan Materi
                    </button>
                  </>
                ) : isExternal && game.externalUrl ? (
                  <a
                    href={game.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    Buka Media Pembelajaran
                  </a>
                ) : game.isTeacherUploaded ? (
                  <span className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-600">
                    Profil media tersimpan di katalog (belum melampirkan tautan web)
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLaunchRiftbound();
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 whitespace-nowrap shrink-0"
                  >
                    <Play className="h-4 w-4 shrink-0 fill-current" />
                    Coba Riftbound yang Sudah Siap
                  </button>
                )}

                {game.isTeacherUploaded && onDeleteTeacherApp && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTeacherApp(game.id);
                      onClose();
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" />
                    Hapus dari Katalog
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Hairline-Divided Metadata Strip (No Boxy Cards) */}
          <dl className="mt-7 grid grid-cols-2 divide-y divide-slate-200 border-y border-slate-200 py-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="pb-3 pr-4 sm:pb-0">
              <dt className="text-[11px] font-medium text-slate-500">Mata Pelajaran</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">{game.subject}</dd>
            </div>
            <div className="pb-3 pl-4 sm:px-4 sm:pb-0">
              <dt className="text-[11px] font-medium text-slate-500">Jenjang Sasaran</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">{game.gradeRange}</dd>
            </div>
            <div className="pt-3 pr-4 sm:px-4 sm:pt-0">
              <dt className="text-[11px] font-medium text-slate-500">Bentuk Media</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">{game.mediaFormat}</dd>
            </div>
            <div className="pt-3 pl-4 sm:pl-4 sm:pt-0">
              <dt className="text-[11px] font-medium text-slate-500">Struktur Materi</dt>
              <dd className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums">
                {game.stageCount} Stage · {game.questionCount} Soal
              </dd>
            </div>
          </dl>

          {/* Learning Purpose Section */}
          <section className="mt-7">
            <h3 className="text-base font-bold text-slate-900">Tujuan Media Pembelajaran</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{game.learningPurpose}</p>
          </section>

          {/* Visual Preview for Riftbound */}
          {isRiftbound && (
            <figure className="mt-7">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img
                  src={riftboundHeroArt}
                  alt="Cuplikan gameplay Riftbound: Slayer Corps"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/8] w-full object-cover"
                />
              </div>
              <figcaption className="mt-2 text-xs text-slate-500">
                Cuplikan dunia Riftbound: Slayer Corps — 3 stage prosedural, 30 chest soal per
                stage, dan 10 variasi Boss penjaga.
              </figcaption>
            </figure>
          )}

          {/* Learning Objectives — Clean Editorial Numbering */}
          <section className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="text-base font-bold text-slate-900">Capaian Belajar Siswa</h3>
            <ol className="mt-3 space-y-3">
              {game.learningObjectives.map((objective, index) => (
                <li key={objective} className="flex items-baseline gap-3.5 text-sm leading-relaxed text-slate-700">
                  <span className="font-mono text-xs font-bold text-sky-700 tabular-nums shrink-0">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <span>{objective}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Curriculum / Topics List — Clean Hairline Dividers */}
          <section className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="text-base font-bold text-slate-900">Cakupan Materi di Dalam Aplikasi</h3>
            <ul className="mt-3 divide-y divide-slate-100 border-y border-slate-100">
              {game.learningTopics.map((topic) => (
                <li key={topic} className="py-3 text-sm text-slate-700">
                  {topic}
                </li>
              ))}
            </ul>
          </section>

          {/* Classroom Guidance for Teachers */}
          <section className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="text-base font-bold text-slate-900">Catatan Penggunaan untuk Guru</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{game.classroomNote}</p>
          </section>
        </div>

        {/* Clean Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5 sm:px-8">
          <span className="text-xs text-slate-500">
            Disusun oleh <strong className="text-slate-800">{game.creator}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Kembali ke Katalog
          </button>
        </div>
      </div>
    </div>
  );
}
