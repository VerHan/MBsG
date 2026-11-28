// ============================================================
// RIFTBOUND: SLAYER CORPS — Learning Report & Leaderboard Modal
// Bright white educational progress report displaying student
// accuracy per category, recent answers, and leaderboard.
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Cloud,
  CloudOff,
  Database,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import type { StudentProgress } from '../types';
import {
  clearCustomFirebaseConfig,
  getFirebaseConfig,
  isFirebaseConfigured,
  saveCustomFirebaseConfig,
} from '../services/firebase';
import { fetchLeaderboard } from '../services/progressService';

interface LearningReportModalProps {
  student: StudentProgress | null;
  onClose: () => void;
  onFirebaseConfigChanged?: () => void;
}

export function LearningReportModal({
  student,
  onClose,
  onFirebaseConfigChanged,
}: LearningReportModalProps) {
  const [leaderboard, setLeaderboard] = useState<StudentProgress[]>([]);
  const [lbSource, setLbSource] = useState<'firebase' | 'local'>('local');
  const [showConfig, setShowConfig] = useState(false);

  const existingCfg = getFirebaseConfig();
  const [apiKey, setApiKey] = useState(existingCfg?.apiKey ?? '');
  const [authDomain, setAuthDomain] = useState(existingCfg?.authDomain ?? '');
  const [projectId, setProjectId] = useState(existingCfg?.projectId ?? '');
  const [appId, setAppId] = useState(existingCfg?.appId ?? '');

  useEffect(() => {
    fetchLeaderboard().then((res) => {
      setLeaderboard(res.entries);
      setLbSource(res.source);
    });
  }, [student]);

  const categoryStats = useMemo(() => {
    if (!student) return [];
    const map = new Map<string, { attempted: number; correct: number }>();
    for (const log of student.recentAnswers) {
      const prev = map.get(log.category) ?? { attempted: 0, correct: 0 };
      prev.attempted++;
      if (log.correct) prev.correct++;
      map.set(log.category, prev);
    }
    return Array.from(map.entries()).map(([category, stat]) => ({
      category,
      ...stat,
      pct: stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : 0,
    }));
  }, [student]);

  const accuracy =
    student && student.puzzlesAttempted > 0
      ? Math.round((student.puzzlesCorrect / student.puzzlesAttempted) * 100)
      : 0;

  const handleSaveFirebase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || !projectId.trim()) return;
    saveCustomFirebaseConfig({
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim() || undefined,
      projectId: projectId.trim(),
      appId: appId.trim() || undefined,
    });
    setShowConfig(false);
    onFirebaseConfigChanged?.();
    fetchLeaderboard().then((res) => {
      setLeaderboard(res.entries);
      setLbSource(res.source);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl sm:p-6">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-5 w-5 text-sky-600" />
            <div>
              <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Catatan Progres Belajar
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {student
                  ? `Siswa: ${student.username}${student.className ? ` (${student.className})` : ''}`
                  : 'Belum ada profil siswa aktif'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowConfig((s) => !s)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                isFirebaseConfigured()
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              {isFirebaseConfigured() ? (
                <>
                  <Cloud className="h-3.5 w-3.5" /> Firebase Ready
                </>
              ) : (
                <>
                  <CloudOff className="h-3.5 w-3.5" /> Setup Firebase
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup catatan progres"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optional Firebase Setup Panel */}
        {showConfig && (
          <form
            onSubmit={handleSaveFirebase}
            className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
          >
            <div className="mb-2 flex items-center gap-1.5 font-bold text-slate-900">
              <Database className="h-4 w-4 text-sky-600" /> Konfigurasi Firebase Firestore (Opsional)
            </div>
            <p className="mb-3 text-xs text-slate-600">
              Tempel konfigurasi Web App dari Firebase Console (atau isi lewat file{' '}
              <code className="rounded bg-white px-1 py-0.5 text-sky-700">.env</code>). Progres siswa akan otomatis tersimpan ke koleksi{' '}
              <code className="rounded bg-white px-1 py-0.5 text-sky-700">students</code> di Firestore.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                placeholder="VITE_FIREBASE_API_KEY *"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
                required
              />
              <input
                type="text"
                placeholder="VITE_FIREBASE_PROJECT_ID *"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
                required
              />
              <input
                type="text"
                placeholder="VITE_FIREBASE_AUTH_DOMAIN"
                value={authDomain}
                onChange={(e) => setAuthDomain(e.target.value)}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
              />
              <input
                type="text"
                placeholder="VITE_FIREBASE_APP_ID"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-sky-600"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-3.5 py-2 font-bold text-white hover:bg-emerald-700"
              >
                Simpan &amp; Hubungkan Firebase
              </button>
              {isFirebaseConfigured() && (
                <button
                  type="button"
                  onClick={() => {
                    clearCustomFirebaseConfig();
                    setApiKey('');
                    setProjectId('');
                    setAuthDomain('');
                    setAppId('');
                    setShowConfig(false);
                    onFirebaseConfigChanged?.();
                  }}
                  className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Hapus Config Lokal
                </button>
              )}
            </div>
          </form>
        )}

        {/* Student Stats Summary */}
        {student && (
          <>
            <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-medium text-slate-500">Akurasi Jawaban</div>
                <div className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
                  {accuracy}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-medium text-slate-500">Soal Benar</div>
                <div className="mt-1 font-mono text-xl font-bold text-sky-700 tabular-nums">
                  {student.puzzlesCorrect}/{student.puzzlesAttempted}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-medium text-slate-500">Total Kills</div>
                <div className="mt-1 font-mono text-xl font-bold text-amber-700 tabular-nums">
                  {student.totalKills}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-medium text-slate-500">Shards · Stage</div>
                <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {student.totalShards} · {student.completedStages.length}/3
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="mb-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="mb-2.5 text-xs font-bold text-slate-900">
                  Penguasaan per Materi
                </div>
                {categoryStats.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada soal yang dijawab. Buka chest soal di dalam game!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {categoryStats.map((cat) => (
                      <div key={cat.category} className="text-xs">
                        <div className="mb-1 flex justify-between tabular-nums">
                          <span className="font-medium text-slate-700">{cat.category}</span>
                          <span className="font-semibold text-sky-700">
                            {cat.correct}/{cat.attempted} ({cat.pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-sky-600"
                            style={{ width: `${cat.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Answer Log */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="mb-2.5 text-xs font-bold text-slate-900">
                  Riwayat Jawaban Terbaru
                </div>
                {student.recentAnswers.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada riwayat jawaban.</p>
                ) : (
                  <ul className="max-h-40 space-y-1.5 overflow-y-auto pr-1 text-xs">
                    {student.recentAnswers.slice(0, 12).map((log, idx) => (
                      <li
                        key={`${log.questionId}_${idx}`}
                        className="flex items-center justify-between border-b border-slate-200/70 pb-1.5"
                      >
                        <span className="flex items-center gap-1.5 text-slate-700">
                          {log.correct ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                          )}
                          <span>
                            {log.questionId} · {log.category}
                          </span>
                        </span>
                        <span className="text-[11px] font-medium capitalize text-slate-500">
                          {log.difficulty}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}

        {/* Leaderboard */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Trophy className="h-4 w-4 text-amber-600" /> Papan Skor Siswa
            </span>
            <span className="text-[11px] text-slate-500">
              Sumber: {lbSource === 'firebase' ? 'Firebase Firestore (Cloud)' : 'Perangkat Lokal'}
            </span>
          </div>
          {leaderboard.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada data siswa.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-semibold">#</th>
                    <th className="px-3 py-2 font-semibold">Username</th>
                    <th className="px-3 py-2 font-semibold">Kelas</th>
                    <th className="px-3 py-2 font-semibold">Benar</th>
                    <th className="px-3 py-2 font-semibold">Akurasi</th>
                    <th className="px-3 py-2 font-semibold">Kills</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {leaderboard.map((row, idx) => {
                    const rowAcc =
                      row.puzzlesAttempted > 0
                        ? Math.round((row.puzzlesCorrect / row.puzzlesAttempted) * 100)
                        : 0;
                    const isSelf = student?.usernameKey === row.usernameKey;
                    return (
                      <tr
                        key={row.usernameKey}
                        className={isSelf ? 'bg-sky-50 font-semibold text-sky-900' : 'text-slate-700'}
                      >
                        <td className="px-3 py-2">{idx + 1}</td>
                        <td className="px-3 py-2">{row.username}</td>
                        <td className="px-3 py-2">{row.className || '-'}</td>
                        <td className="px-3 py-2">
                          {row.puzzlesCorrect}/{row.puzzlesAttempted}
                        </td>
                        <td className="px-3 py-2 font-semibold text-emerald-700">{rowAcc}%</td>
                        <td className="px-3 py-2">{row.totalKills}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
