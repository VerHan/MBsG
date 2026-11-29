// ============================================================
// MBsG — In-App PWA Install Button & Offline Indicator
// Automatically hides in standalone mode, handles Chromium
// install prompt, and provides clear iOS Safari instructions.
// ============================================================

import { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-sky-600 hover:text-sky-700 whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4 shrink-0 text-sky-600" />
        Pasang Aplikasi MBsG
      </button>
    );
  }

  // Helpful install guide trigger for iOS Safari or desktop browsers that haven't fired beforeinstallprompt yet
  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-sky-600 hover:text-sky-700 whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4 shrink-0 text-sky-600" />
        Pasang Aplikasi (PWA)
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cara memasang aplikasi MBsG"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/icon-192.png"
                  alt="Ikon Aplikasi MBsG"
                  className="h-12 w-12 rounded-xl border border-slate-200"
                />
                <div>
                  <h3 className="text-base font-bold text-slate-900">Pasang MBsG di Perangkat</h3>
                  <p className="text-xs text-slate-500">Mari Belajar sambil Gaming</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan pasang aplikasi"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600">
                <li>
                  <strong className="text-slate-900">1.</strong> Ketuk tombol{' '}
                  <strong className="text-slate-900">Bagikan (Share)</strong> pada bilah Safari.
                </li>
                <li>
                  <strong className="text-slate-900">2.</strong> Gulir ke bawah lalu pilih{' '}
                  <strong className="text-slate-900">Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                </li>
                <li>
                  <strong className="text-slate-900">3.</strong> Ketuk{' '}
                  <strong className="text-slate-900">Tambah</strong> untuk membuka MBsG layaknya aplikasi native.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600">
                <li>
                  <strong className="text-slate-900">1.</strong> Buka menu browser (ikon titik tiga
                  atau ikon pasang di ujung kanan bilah alamat Chrome/Edge).
                </li>
                <li>
                  <strong className="text-slate-900">2.</strong> Pilih{' '}
                  <strong className="text-slate-900">Install MBsG</strong> atau{' '}
                  <strong className="text-slate-900">Tambahkan ke Layar Utama</strong>.
                </li>
                <li>
                  <strong className="text-slate-900">3.</strong> Ikon MBsG akan langsung muncul di
                  HP atau komputer untuk akses cepat siswa dan guru.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[42px] w-full rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-700" />
      <span>Mode Offline — Menggunakan data lokal perangkat.</span>
    </div>
  );
}
