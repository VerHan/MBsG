import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  CYBER_INSPECTION_CASES,
  TWO_FA_METHODS,
  analyzePasswordStrength,
  evaluateThreatInspection,
  type TwoFaMethodId,
} from '../engine/cyberLabRules';

type CyberLabTab = 'password' | 'phishing';

const SAMPLE_PASSWORDS = [
  { label: 'Pola Umum', value: '123456' },
  { label: 'Nama + Tahun', value: 'budi2009' },
  { label: 'Passphrase Kuat', value: 'Kucing!Biru-Makan9Nanas' },
];

export function CyberSecurityLab() {
  const [activeTab, setActiveTab] = useState<CyberLabTab>('password');
  const [samplePassword, setSamplePassword] = useState('budi2009');
  const [twoFaId, setTwoFaId] = useState<TwoFaMethodId>('totp_app');
  const [caseIndex, setCaseIndex] = useState(0);
  const [selectedByCase, setSelectedByCase] = useState<Record<string, string[]>>({});
  const [checkedByCase, setCheckedByCase] = useState<Record<string, boolean>>({});

  const analysis = useMemo(() => analyzePasswordStrength(samplePassword), [samplePassword]);
  const activeTwoFa =
    TWO_FA_METHODS.find((m) => m.id === twoFaId) ?? TWO_FA_METHODS[0];

  const activeCase = CYBER_INSPECTION_CASES[caseIndex] ?? CYBER_INSPECTION_CASES[0];
  const selectedSpots = selectedByCase[activeCase.id] ?? [];
  const isCaseChecked = Boolean(checkedByCase[activeCase.id]);
  const inspection = useMemo(
    () => evaluateThreatInspection(activeCase.id, selectedSpots),
    [activeCase.id, selectedSpots]
  );

  const toggleSpot = (spotId: string) => {
    setSelectedByCase((prev) => {
      const current = prev[activeCase.id] ?? [];
      const next = current.includes(spotId)
        ? current.filter((id) => id !== spotId)
        : [...current, spotId];
      return { ...prev, [activeCase.id]: next };
    });
  };

  const resetCase = () => {
    setSelectedByCase((prev) => ({ ...prev, [activeCase.id]: [] }));
    setCheckedByCase((prev) => ({ ...prev, [activeCase.id]: false }));
  };

  const verdictColor =
    analysis.verdict === 'SANGAT KUAT' || analysis.verdict === 'KUAT'
      ? 'text-emerald-700'
      : analysis.verdict === 'CUKUP'
        ? 'text-amber-700'
        : 'text-rose-700';

  const entropyPercent = Math.min(100, Math.round((analysis.effectiveEntropyBits / 100) * 100));

  return (
    <section
      data-testid="cyber-security-lab"
      className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm"
    >
      {/* Lab Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-blue-700">
            Lab Interaktif · Stage 5 (Cyber Security)
          </div>
          <h3 className="mt-0.5 text-lg font-extrabold text-slate-900 sm:text-xl">
            Lab Cek Kekuatan Password, 2FA &amp; Detektif Phishing
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Mode Lab Cyber Security"
          className="grid w-full grid-cols-1 gap-1.5 rounded-lg border border-slate-200 bg-white p-1 sm:inline-flex sm:w-auto sm:items-center"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'password'}
            data-testid="cyber-lab-tab-password"
            onClick={() => setActiveTab('password')}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition sm:whitespace-nowrap sm:text-sm ${
              activeTab === 'password'
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <KeyRound className="h-4 w-4 shrink-0" />
            <span>1. Ukur Password &amp; 2FA</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'phishing'}
            data-testid="cyber-lab-tab-phishing"
            onClick={() => setActiveTab('phishing')}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition sm:whitespace-nowrap sm:text-sm ${
              activeTab === 'phishing'
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>2. Detektif Phishing &amp; Privasi</span>
          </button>
        </div>
      </div>

      {/* MODE 1: PASSWORD ENTROPY & 2FA SIMULATOR */}
      {activeTab === 'password' && (
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-12">
          {/* Left Zone: Password Input + Presets + 2FA Selector */}
          <div className="space-y-5 lg:col-span-6">
            <div>
              <label
                htmlFor="cyber-sample-password"
                className="block text-sm font-extrabold text-slate-900 sm:text-base"
              >
                Coba Uji Contoh Password (Bukan Sandi Pribadimu!)
              </label>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                Semua hitungan terjadi 100% di browsermu dan tidak dikirim ke mana pun. Bandingkan
                sandi pendek vs passphrase 4 kata acak.
              </p>
              <input
                id="cyber-sample-password"
                data-testid="cyber-password-input"
                type="text"
                value={samplePassword}
                onChange={(e) => setSamplePassword(e.target.value)}
                placeholder="Contoh: Kucing!Biru-Makan9Nanas"
                className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 sm:text-base"
              />
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Contoh cepat:</span>
                {SAMPLE_PASSWORDS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    data-testid={`cyber-preset-${preset.label.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => setSamplePassword(preset.value)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 whitespace-nowrap"
                  >
                    {preset.label}: <span className="font-mono">{preset.value}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2FA Layer Selector */}
            <div className="space-y-2.5 border-t border-slate-200 pt-4">
              <div className="text-sm font-extrabold text-slate-900 sm:text-base">
                Pilih Lapisan 2FA / MFA untuk Akunmu
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {TWO_FA_METHODS.map((method) => {
                  const selected = method.id === twoFaId;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      data-testid={`cyber-2fa-${method.id}`}
                      aria-pressed={selected}
                      onClick={() => setTwoFaId(method.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        selected
                          ? 'border-blue-600 bg-blue-50/80 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-sm font-bold text-slate-900">{method.label}</div>
                      <p className="mt-1 text-xs leading-snug text-slate-600">
                        {method.everydayExample}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Zone: Live Entropy Readout & Defense Matrix */}
          <div className="space-y-4 lg:col-span-6">
            {/* Entropy Formula Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Hasil Rumus Entropi: H = L × log₂(N)
                </span>
                <span
                  data-testid="cyber-password-verdict"
                  className={`inline-flex items-center gap-1.5 text-sm font-extrabold ${verdictColor}`}
                >
                  {analysis.verdict === 'SANGAT KUAT' || analysis.verdict === 'KUAT' ? (
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                  )}
                  {analysis.verdict}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 sm:p-3">
                  <div className="text-xs text-slate-500">Panjang (L)</div>
                  <div className="mt-1 font-mono text-base font-extrabold text-slate-900 tabular-nums sm:text-lg">
                    {analysis.length}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 sm:p-3">
                  <div className="text-xs text-slate-500">Variasi (N)</div>
                  <div className="mt-1 font-mono text-base font-extrabold text-slate-900 tabular-nums sm:text-lg">
                    {analysis.charsetSize}
                  </div>
                </div>
                <div className="col-span-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:col-span-1 sm:p-3">
                  <div className="text-xs text-slate-500">Entropi (H)</div>
                  <div
                    data-testid="cyber-entropy-bits"
                    className="mt-1 whitespace-nowrap font-mono text-lg font-extrabold text-blue-700 tabular-nums"
                  >
                    {analysis.effectiveEntropyBits} bit
                  </div>
                </div>
              </div>

              {/* Strength Bar */}
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full transition-all duration-200 ${
                    analysis.verdict === 'SANGAT KUAT' || analysis.verdict === 'KUAT'
                      ? 'bg-emerald-600'
                      : analysis.verdict === 'CUKUP'
                        ? 'bg-amber-500'
                        : 'bg-rose-600'
                  }`}
                  style={{ width: `${entropyPercent}%` }}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="text-slate-600">Estimasi jebol Brute Force GPU:</span>
                <span
                  data-testid="cyber-crack-time"
                  className="font-mono font-extrabold text-slate-900 tabular-nums"
                >
                  {analysis.crackTimeLabel}
                </span>
              </div>

              <p className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {analysis.advice}
              </p>
            </div>

            {/* 2FA Attack Resistance Card */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 sm:p-5">
              <div className="text-sm font-extrabold text-slate-900">
                Simulasi Ketahanan Lapisan 2FA: {activeTwoFa.label}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {activeTwoFa.summary}
              </p>

              <ul className="mt-3 space-y-2 text-xs sm:text-sm">
                <li className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 border border-slate-200">
                  <span className="font-medium text-slate-700">
                    Jika Password Bocor (Credential Stuffing)
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-bold whitespace-nowrap ${
                      activeTwoFa.blocksStolenPassword ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {activeTwoFa.blocksStolenPassword ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 shrink-0" /> Terblokir
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 shrink-0" /> Rentan
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 border border-slate-200">
                  <span className="font-medium text-slate-700">
                    Serangan Bajak Kartu SIM (SIM Swapping)
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-bold whitespace-nowrap ${
                      activeTwoFa.resistsSimSwap ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {activeTwoFa.resistsSimSwap ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 shrink-0" /> Tahan
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 shrink-0" /> Rentan
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 border border-slate-200">
                  <span className="font-medium text-slate-700">
                    Situs Tiruan (Phishing Domain Palsu)
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-bold whitespace-nowrap ${
                      activeTwoFa.resistsFakePhishingDomain
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {activeTwoFa.resistsFakePhishingDomain ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 shrink-0" /> Otomatis Tolak
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 shrink-0" /> Tetap Cek Domain!
                      </>
                    )}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: PHISHING & PRIVACY INSPECTOR */}
      {activeTab === 'phishing' && (
        <div className="space-y-5 p-5 sm:p-6">
          {/* Case Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {CYBER_INSPECTION_CASES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`cyber-case-btn-${idx}`}
                  onClick={() => setCaseIndex(idx)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-bold transition whitespace-nowrap sm:text-sm ${
                    idx === caseIndex
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={resetCase}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi Kasus
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-blue-700">
              {activeCase.channel}
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900 sm:text-base">
              {activeCase.scenario}
            </p>
            <p className="mt-1.5 text-xs font-bold text-slate-700 sm:text-sm">
              Tugasmu: Klik bagian yang BERBAHAYA / BERISIKO, lalu tekan &ldquo;Periksa Analisis
              Ancaman&rdquo;.
            </p>
          </div>

          <div className="space-y-3">
            {activeCase.hotspots.map((spot, idx) => {
              const isPicked = selectedSpots.includes(spot.id);
              let style = isPicked
                ? 'border-blue-600 bg-blue-50/70'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50';

              if (isCaseChecked) {
                if (spot.isThreat) {
                  style = isPicked
                    ? 'border-emerald-500 bg-emerald-50/70'
                    : 'border-rose-400 bg-rose-50/70';
                } else {
                  style = isPicked
                    ? 'border-amber-400 bg-amber-50/70'
                    : 'border-slate-200 bg-slate-50/60';
                }
              }

              return (
                <div key={spot.id} className={`rounded-xl border p-4 transition ${style}`}>
                  <button
                    type="button"
                    data-testid={`cyber-spot-${spot.id}`}
                    aria-pressed={isPicked}
                    onClick={() => toggleSpot(spot.id)}
                    className="flex w-full items-start gap-3 text-left"
                  >
                    <span
                      className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono text-xs font-bold ${
                        isPicked
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-300 bg-white text-slate-500'
                      }`}
                    >
                      {isPicked ? '✓' : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-extrabold text-slate-900 sm:text-base">
                        {spot.label}
                      </div>
                      <p className="mt-1 font-mono text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {spot.snippet}
                      </p>
                    </div>
                  </button>

                  {isCaseChecked && (
                    <div className="mt-3 border-t border-slate-200/80 pt-3 text-xs leading-relaxed sm:text-sm">
                      <div
                        className={`flex items-center gap-1.5 font-extrabold ${
                          spot.isThreat ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {spot.isThreat ? (
                          <ShieldAlert className="h-4 w-4 shrink-0" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        )}
                        <span>
                          {spot.isThreat ? 'BERBAHAYA' : 'BUKAN ANCAMAN UTAMA'} · {spot.category}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-700">{spot.explanation}</p>
                      <p className="mt-1 font-semibold text-blue-900">
                        Tindakan Aman: {spot.safeAction}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
            <div data-testid="cyber-audit-status" className="text-sm font-bold text-slate-800">
              {!isCaseChecked ? (
                <span>Bagian ditandai berbahaya: {selectedSpots.length}</span>
              ) : inspection.isComplete ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Mantap! Semua ({inspection.foundThreats}/{inspection.totalThreats}) tanda bahaya
                  berhasil kamu kenali dengan tepat.
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-amber-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Tanda bahaya ditemukan: {inspection.foundThreats}/{inspection.totalThreats} ·
                  Salah tandai: {inspection.falsePositives}. Pelajari penjelasannya di atas!
                </span>
              )}
            </div>

            <button
              type="button"
              data-testid="cyber-check-audit-btn"
              onClick={() => setCheckedByCase((prev) => ({ ...prev, [activeCase.id]: true }))}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-800 whitespace-nowrap sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Periksa Analisis Ancaman
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
