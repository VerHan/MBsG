// ============================================================
// MBsG — Teacher Media Upload Modal
// Allows teachers to publish new educational apps or learning
// media into the MBsG Play Store–style catalog cleanly.
// ============================================================

import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import {
  createTeacherAppEntry,
  sanitizeExternalUrl,
  type PlatformGameEntry,
  type PlatformSubject,
} from '../data/platformCatalog';

interface TeacherUploadModalProps {
  onClose: () => void;
  onPublish: (entry: PlatformGameEntry) => void;
}

const UPLOAD_SUBJECTS: Exclude<PlatformSubject, 'Semua'>[] = [
  'Informatika',
  'Matematika',
  'IPA',
  'Bahasa Inggris',
  'IPS',
];

export function TeacherUploadModal({ onClose, onPublish }: TeacherUploadModalProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Exclude<PlatformSubject, 'Semua'>>('Informatika');
  const [gradeRange, setGradeRange] = useState('SMP Kelas VIII');
  const [creator, setCreator] = useState('');
  const [mediaFormat, setMediaFormat] = useState('Game / Simulasi Web');
  const [subjectFocus, setSubjectFocus] = useState('');
  const [learningPurpose, setLearningPurpose] = useState('');
  const [topicsText, setTopicsText] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Judul aplikasi atau media pembelajaran wajib diisi.');
      return;
    }
    if (!subjectFocus.trim()) {
      setErrorMsg('Fokus materi mata pelajaran wajib diisi.');
      return;
    }
    if (externalUrl.trim() && !sanitizeExternalUrl(externalUrl)) {
      setErrorMsg('Tautan media harus diawali dengan https:// atau http:// yang valid.');
      return;
    }

    const entry = createTeacherAppEntry({
      title,
      subject,
      gradeRange,
      creator,
      mediaFormat,
      subjectFocus,
      learningPurpose,
      topicsText,
      externalUrl,
    });

    onPublish(entry);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Unggah Media Pembelajaran Guru"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Unggah Media Pembelajaran Baru
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Tambahkan aplikasi belajar, kuis interaktif, atau simulasi karya guru ke katalog MBsG.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir unggah media"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-6 py-5 text-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="upload-title" className="mb-1 block text-xs font-semibold text-slate-700">
                Judul Aplikasi / Media *
              </label>
              <input
                id="upload-title"
                type="text"
                required
                placeholder="Contoh: Lab Listrik Dinamis"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <div>
              <label htmlFor="upload-subject" className="mb-1 block text-xs font-semibold text-slate-700">
                Mata Pelajaran *
              </label>
              <select
                id="upload-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value as Exclude<PlatformSubject, 'Semua'>)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              >
                {UPLOAD_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="upload-creator" className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Guru / Penyusun
              </label>
              <input
                id="upload-creator"
                type="text"
                placeholder="Contoh: Ibu Rina, S.Pd."
                value={creator}
                onChange={(e) => setCreator(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <div>
              <label htmlFor="upload-grade" className="mb-1 block text-xs font-semibold text-slate-700">
                Jenjang / Kelas
              </label>
              <input
                id="upload-grade"
                type="text"
                placeholder="Contoh: SMP Kelas IX"
                value={gradeRange}
                onChange={(e) => setGradeRange(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <div>
              <label htmlFor="upload-format" className="mb-1 block text-xs font-semibold text-slate-700">
                Bentuk Media
              </label>
              <input
                id="upload-format"
                type="text"
                placeholder="Game / Simulasi / Kuis"
                value={mediaFormat}
                onChange={(e) => setMediaFormat(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="upload-focus" className="mb-1 block text-xs font-semibold text-slate-700">
              Fokus Materi Singkat *
            </label>
            <input
              id="upload-focus"
              type="text"
              required
              placeholder="Contoh: Rangkaian Seri-Paralel, Hukum Ohm & Daya Listrik"
              value={subjectFocus}
              onChange={(e) => setSubjectFocus(e.target.value)}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div>
            <label htmlFor="upload-purpose" className="mb-1 block text-xs font-semibold text-slate-700">
              Tujuan Pembelajaran Aplikasi
            </label>
            <textarea
              id="upload-purpose"
              rows={3}
              placeholder="Jelaskan manfaat dan tujuan belajar yang akan dicapai siswa saat menggunakan media ini..."
              value={learningPurpose}
              onChange={(e) => setLearningPurpose(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div>
            <label htmlFor="upload-topics" className="mb-1 block text-xs font-semibold text-slate-700">
              Daftar Pokok Materi (satu topik per baris)
            </label>
            <textarea
              id="upload-topics"
              rows={3}
              placeholder={"Bab 1: Konsep Arus & Tegangan Listrik\nBab 2: Menghitung Hambatan Seri & Paralel\nBab 3: Simulasi Uji Rangkaian"}
              value={topicsText}
              onChange={(e) => setTopicsText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div>
            <label htmlFor="upload-url" className="mb-1 block text-xs font-semibold text-slate-700">
              Tautan Web App / Media Interaktif (Opsional)
            </label>
            <input
              id="upload-url"
              type="url"
              placeholder="https://contoh-media-belajar.sch.id/app"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
            />
          </div>

          {errorMsg && <p className="text-xs font-semibold text-rose-700">{errorMsg}</p>}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-slate-400"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" />
              Terbitkan ke Katalog MBsG
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
