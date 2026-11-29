// ============================================================
// RIFTBOUND — Interactive Per-Stage & Per-Lesson Visual Diagrams
// Large-type, full-width hands-on educational schematics and
// live simulators (Flowchart, Stack/Queue, Binary Search,
// Interactive Logic Gates, Interactive 8-bit Binary & Hex Lab).
// ============================================================

import { useState } from 'react';
import type { StageKey } from '../types';

interface StudyVisualDiagramProps {
  stageKey: StageKey;
  lessonIndex: number;
}

/** Interactive Logic Gate Sandbox for Stage 2 */
function LogicGateInteractive({ mode }: { mode: 'basic' | 'derived' | 'adder' }) {
  const [a, setA] = useState<0 | 1>(1);
  const [b, setB] = useState<0 | 1>(0);

  const outputs =
    mode === 'basic'
      ? [
          { name: 'AND', expr: `${a} · ${b}`, val: a & b, rule: '1 jika semua input bernilai 1' },
          { name: 'OR', expr: `${a} + ${b}`, val: a | b, rule: '1 jika minimal satu input bernilai 1' },
          { name: 'NOT A', expr: `¬${a}`, val: a ? 0 : 1, rule: 'Membalik nilai input A' },
        ]
      : mode === 'derived'
        ? [
            { name: 'NAND', expr: `¬(${a}·${b})`, val: a & b ? 0 : 1, rule: 'Kebalikan dari gerbang AND' },
            { name: 'NOR', expr: `¬(${a}+${b})`, val: a | b ? 0 : 1, rule: 'Kebalikan dari gerbang OR' },
            { name: 'XOR', expr: `${a} ⊕ ${b}`, val: a ^ b, rule: '1 jika kedua input berbeda' },
            { name: 'XNOR', expr: `¬(${a}⊕${b})`, val: a ^ b ? 0 : 1, rule: '1 jika kedua input sama' },
          ]
        : [
            { name: 'SUM (XOR)', expr: `${a} ⊕ ${b}`, val: a ^ b, rule: 'Digit satuan hasil penjumlahan' },
            { name: 'CARRY (AND)', expr: `${a} · ${b}`, val: a & b, rule: 'Bit simpanan ke kolom kiri' },
          ];

  return (
    <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-base font-extrabold text-sky-900 sm:text-lg">
            Simulasi Interaktif{' '}
            {mode === 'basic'
              ? 'Gerbang Dasar (AND, OR, NOT)'
              : mode === 'derived'
                ? 'Gerbang Turunan (NAND, NOR, XOR, XNOR)'
                : 'Rangkaian Half Adder (Sum & Carry)'}
          </div>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            Klik tombol input A dan B di sebelah kanan untuk melihat perubahan output secara langsung.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setA((prev) => (prev === 1 ? 0 : 1))}
            className={`min-h-[46px] rounded-xl border px-4 py-2 font-mono text-sm font-bold transition tabular-nums sm:text-base ${
              a === 1
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:border-sky-400'
            }`}
          >
            Input A = {a}
          </button>
          <button
            type="button"
            onClick={() => setB((prev) => (prev === 1 ? 0 : 1))}
            className={`min-h-[46px] rounded-xl border px-4 py-2 font-mono text-sm font-bold transition tabular-nums sm:text-base ${
              b === 1
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:border-sky-400'
            }`}
          >
            Input B = {b}
          </button>
        </div>
      </div>

      <div
        className={`mt-5 grid gap-4 ${
          outputs.length === 4
            ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'
            : outputs.length === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {outputs.map((item) => (
          <div
            key={item.name}
            className="rounded-xl border border-slate-200 bg-white p-4 text-left sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-sm font-extrabold text-slate-900 sm:text-base">
                {item.name}
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums sm:text-sm">
                {item.expr}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2.5">
              <span
                className={`font-mono text-3xl font-extrabold tabular-nums sm:text-4xl ${
                  item.val === 1 ? 'text-emerald-700' : 'text-slate-400'
                }`}
              >
                {item.val}
              </span>
              <span
                className={`text-sm font-bold ${
                  item.val === 1 ? 'text-emerald-700' : 'text-slate-500'
                }`}
              >
                {item.val === 1 ? 'TRUE (Nyala)' : 'FALSE (Mati)'}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-slate-600">{item.rule}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Interactive 8-bit Binary to Decimal & Hex Calculator for Stage 3 */
function BinaryBitInteractive({ nibbleMode = false }: { nibbleMode?: boolean }) {
  const weights = nibbleMode ? [8, 4, 2, 1] : [128, 64, 32, 16, 8, 4, 2, 1];
  const [bits, setBits] = useState<number[]>(() =>
    nibbleMode ? [1, 0, 1, 0] : [0, 0, 0, 1, 0, 1, 1, 0]
  );

  const toggleBit = (idx: number) => {
    setBits((prev) => prev.map((v, i) => (i === idx ? (v ? 0 : 1) : v)));
  };

  const decimalValue = bits.reduce((acc, bit, i) => acc + bit * weights[i], 0);
  const hexValue = decimalValue.toString(16).toUpperCase().padStart(nibbleMode ? 1 : 2, '0');
  const activeWeights = weights.filter((_, i) => bits[i] === 1);

  return (
    <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-base font-extrabold text-violet-900 sm:text-lg">
            {nibbleMode
              ? 'Lab Konversi 4-Bit (1 Nibble) → Heksadesimal'
              : 'Lab Interaktif Konversi Biner 8-Bit → Desimal'}
          </div>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            Klik kotak bit 0 atau 1 di bawah untuk melihat bobot pangkat 2 dan hasil konversinya.
          </p>
        </div>
        <div className="font-mono text-sm font-bold text-violet-800 tabular-nums sm:text-base">
          Desimal: <span className="text-xl text-slate-900 sm:text-2xl">{decimalValue}</span>
          <span aria-hidden="true" className="mx-2.5 text-slate-300">
            ·
          </span>
          Hex: <span className="text-xl text-violet-700 sm:text-2xl">0x{hexValue}</span>
        </div>
      </div>

      <div
        className={`mt-5 grid gap-2.5 ${
          nibbleMode ? 'grid-cols-4' : 'grid-cols-4 sm:grid-cols-8'
        }`}
      >
        {weights.map((w, idx) => {
          const on = bits[idx] === 1;
          return (
            <button
              key={w}
              type="button"
              onClick={() => toggleBit(idx)}
              aria-label={`Ubah bit bobot ${w}, nilai saat ini ${bits[idx]}`}
              className={`flex min-h-[76px] flex-col items-center justify-center rounded-xl border px-2 py-2.5 transition ${
                on
                  ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-violet-400'
              }`}
            >
              <span
                className={`font-mono text-xs font-semibold tabular-nums ${
                  on ? 'text-violet-100' : 'text-slate-500'
                }`}
              >
                {w}
              </span>
              <span className="mt-1 font-mono text-2xl font-extrabold tabular-nums">
                {bits[idx]}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 font-mono text-sm text-slate-700 tabular-nums sm:text-base">
        Perhitungan:{' '}
        {activeWeights.length > 0 ? activeWeights.join(' + ') : '0'} ={' '}
        <strong className="text-violet-800">{decimalValue}</strong> (Biner:{' '}
        <strong>{bits.join('')}</strong>)
      </p>
    </div>
  );
}

export function StudyVisualDiagram({ stageKey, lessonIndex }: StudyVisualDiagramProps) {
  // STAGE 1: Berpikir Komputasional (Amber editorial diagrams)
  if (stageKey === 'stage_1') {
    if (lessonIndex === 0) {
      const pillars = [
        { num: '01', name: 'Dekomposisi', desc: 'Pecah masalah besar jadi bagian-bagian kecil' },
        { num: '02', name: 'Pengenalan Pola', desc: 'Cari kesamaan & pengulangan pola solusi' },
        { num: '03', name: 'Abstraksi', desc: 'Ambil inti masalah, buang detail yang rumit' },
        { num: '04', name: 'Algoritma', desc: 'Susun urutan langkah penyelesaian yang jelas' },
      ];
      return (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 sm:p-6">
          <div className="text-base font-extrabold text-amber-900 sm:text-lg">
            Alur 4 Pilar Berpikir Komputasional
          </div>
          <div className="mt-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {pillars.map((p) => (
              <div
                key={p.num}
                className="rounded-xl border border-amber-200/80 bg-white p-4"
              >
                <div className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                  {p.num}.
                </div>
                <div className="mt-1 text-base font-extrabold text-slate-900 sm:text-lg">
                  {p.name}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (lessonIndex === 1) {
      return (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 sm:p-6">
          <div className="text-base font-extrabold text-amber-900 sm:text-lg">
            Visual Bentuk Simbol Standar Flowchart
          </div>
          <svg
            viewBox="0 0 760 132"
            className="mt-4 h-auto w-full"
            role="img"
            aria-label="Diagram 4 simbol flowchart: Oval Mulai, Jajar Genjang Input, Persegi Panjang Proses, dan Belah Ketupat Keputusan"
          >
            {/* Oval Start */}
            <rect x="8" y="34" width="142" height="60" rx="30" fill="#FFFFFF" stroke="#D97706" strokeWidth="2.4" />
            <text x="79" y="61" textAnchor="middle" fill="#0F172A" fontSize="15" fontWeight="700">Oval</text>
            <text x="79" y="80" textAnchor="middle" fill="#475569" fontSize="12.5">Mulai / Selesai</text>
            <line x1="150" y1="64" x2="184" y2="64" stroke="#94A3B8" strokeWidth="2.4" />
            <polygon points="184,58 195,64 184,70" fill="#94A3B8" />

            {/* Parallelogram Input */}
            <polygon points="212,34 358,34 340,94 194,94" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" />
            <text x="276" y="61" textAnchor="middle" fill="#0F172A" fontSize="14.5" fontWeight="700">Jajar Genjang</text>
            <text x="276" y="80" textAnchor="middle" fill="#475569" fontSize="12.5">Input / Output</text>
            <line x1="350" y1="64" x2="384" y2="64" stroke="#94A3B8" strokeWidth="2.4" />
            <polygon points="384,58 395,64 384,70" fill="#94A3B8" />

            {/* Rectangle Process */}
            <rect x="398" y="34" width="154" height="60" rx="8" fill="#FFFFFF" stroke="#059669" strokeWidth="2.4" />
            <text x="475" y="61" textAnchor="middle" fill="#0F172A" fontSize="14.5" fontWeight="700">Persegi Panjang</text>
            <text x="475" y="80" textAnchor="middle" fill="#475569" fontSize="12.5">Proses / Hitung</text>
            <line x1="552" y1="64" x2="586" y2="64" stroke="#94A3B8" strokeWidth="2.4" />
            <polygon points="586,58 597,64 586,70" fill="#94A3B8" />

            {/* Diamond Decision */}
            <polygon points="676,12 752,64 676,116 600,64" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="2.4" />
            <text x="676" y="61" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="700">Belah Ketupat</text>
            <text x="676" y="79" textAnchor="middle" fill="#475569" fontSize="12.5">Ya / Tidak</text>
          </svg>
        </div>
      );
    }

    if (lessonIndex === 2) {
      return (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 sm:p-6">
          <div className="text-base font-extrabold text-amber-900 sm:text-lg">
            Perbandingan Visual: Stack (LIFO) vs Queue (FIFO)
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="text-sm font-extrabold text-amber-800 sm:text-base">
                Stack — Last In, First Out
              </div>
              <div className="mt-3 flex flex-col gap-2 font-mono text-sm sm:text-base">
                <div className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 font-bold text-amber-900">
                  3. Terakhir Masuk → Keluar Pertama (Top)
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-600">
                  2. Data Kedua
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-600">
                  1. Data Pertama (Dasar Tumpukan)
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="text-sm font-extrabold text-sky-800 sm:text-base">
                Queue — First In, First Out
              </div>
              <div className="mt-3 flex items-center gap-2 font-mono text-sm sm:text-base">
                <div className="flex-1 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-3.5 text-center font-bold text-emerald-900">
                  1 (Keluar)
                </div>
                <span aria-hidden="true" className="text-slate-400">
                  ←
                </span>
                <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-3.5 text-center text-slate-600">
                  2
                </div>
                <span aria-hidden="true" className="text-slate-400">
                  ←
                </span>
                <div className="flex-1 rounded-lg border border-sky-300 bg-sky-50 px-3 py-3.5 text-center font-bold text-sky-900">
                  3 (Masuk)
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                Seperti antrean loket: yang datang duluan dilayani lebih awal.
              </p>
            </div>
          </div>
        </div>
      );
    }

    // Lesson 4: Binary Search visual
    const arr = [2, 5, 8, 12, 16, 23, 38];
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 sm:p-6">
        <div className="text-base font-extrabold text-amber-900 sm:text-lg">
          Cara Kerja Binary Search (Mencari Angka 23 pada Daftar Terurut)
        </div>
        <div className="mt-4 grid grid-cols-7 gap-2 font-mono text-sm tabular-nums sm:text-lg">
          {arr.map((num, idx) => (
            <div
              key={num}
              className={`rounded-xl border px-2 py-3 text-center font-bold ${
                num === 23
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : idx === 3
                    ? 'border-amber-400 bg-amber-100 text-amber-900'
                    : idx < 3
                      ? 'border-slate-200 bg-slate-100 text-slate-400 line-through'
                      : 'border-slate-200 bg-white text-slate-800'
              }`}
            >
              {num}
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-700 sm:text-base">
          Cek tengah (<strong className="text-amber-800">12</strong>) → karena 23 &gt; 12, separuh
          kiri langsung dibuang → cek tengah kanan → langsung ketemu{' '}
          <strong className="text-emerald-700">23</strong>!
        </p>
      </div>
    );
  }

  // STAGE 2: Gerbang Logika & Aljabar Boolean (Interactive Sky Blue sandboxes)
  if (stageKey === 'stage_2') {
    if (lessonIndex === 0) return <LogicGateInteractive mode="basic" />;
    if (lessonIndex === 1) return <LogicGateInteractive mode="derived" />;
    if (lessonIndex === 2) {
      return (
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 sm:p-6">
          <div className="text-base font-extrabold text-sky-900 sm:text-lg">
            Trik Cepat Hukum De Morgan — &ldquo;Pecah Negasi, Balik Operator&rdquo;
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 font-mono">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="text-sm text-slate-500">Hukum 1 (AND → OR)</div>
              <div className="mt-2 text-base font-bold text-sky-800 sm:text-lg">
                NOT(A AND B) = (NOT A) OR (NOT B)
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="text-sm text-slate-500">Hukum 2 (OR → AND)</div>
              <div className="mt-2 text-base font-bold text-sky-800 sm:text-lg">
                NOT(A OR B) = (NOT A) AND (NOT B)
              </div>
            </div>
          </div>
        </div>
      );
    }
    return <LogicGateInteractive mode="adder" />;
  }

  // STAGE 3: Sistem Biner, Heksadesimal & Bitwise (Interactive Violet labs)
  if (lessonIndex === 0) return <BinaryBitInteractive nibbleMode={false} />;
  if (lessonIndex === 1) {
    return (
      <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-5 sm:p-6">
        <div className="text-base font-extrabold text-violet-900 sm:text-lg">
          Contoh Penjumlahan Biner &amp; Tangga Satuan Memori
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm tabular-nums sm:p-5 sm:text-base">
            <div className="text-slate-400">Carry: 1 1 1 0</div>
            <div className="mt-1.5 text-slate-900">&nbsp;&nbsp;1 0 1 0 &nbsp;(10)</div>
            <div className="text-slate-900">+ 0 1 1 0 &nbsp;(6)</div>
            <div className="mt-1.5 border-t border-slate-200 pt-1.5 font-bold text-violet-800">
              = 1 0 0 0 0 (16)
            </div>
          </div>
          <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 text-sm sm:p-5 sm:text-base">
            <div>
              <strong className="font-mono text-violet-700">1 Nibble</strong> = 4 bit
            </div>
            <div>
              <strong className="font-mono text-violet-700">1 Byte</strong> = 8 bit (maksimal 255)
            </div>
            <div>
              <strong className="font-mono text-violet-700">1 KB</strong> = 1.024 Byte
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (lessonIndex === 2) return <BinaryBitInteractive nibbleMode={true} />;

  // Stage 3 Lesson 4: ASCII & Bitwise shift visual
  return (
    <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-5 sm:p-6">
      <div className="text-base font-extrabold text-violet-900 sm:text-lg">
        Pola Cepat ASCII &amp; Pergeseran Bit (Bit Shift)
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 font-mono text-sm tabular-nums sm:text-base">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="font-sans text-sm font-extrabold text-slate-900 sm:text-base">
            Patokan ASCII
          </div>
          <div className="mt-2 space-y-1.5 text-slate-700">
            <div>&apos;0&apos; = 48 · &apos;1&apos; = 49 · &apos;2&apos; = 50</div>
            <div>&apos;A&apos; = 65 · &apos;B&apos; = 66 · &apos;C&apos; = 67</div>
            <div>&apos;a&apos; = 97 · &apos;b&apos; = 98 · &apos;c&apos; = 99</div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="font-sans text-sm font-extrabold text-slate-900 sm:text-base">
            Aturan Bit Shift
          </div>
          <div className="mt-2 space-y-1.5 text-slate-700">
            <div>
              <strong className="text-violet-700">5 &lt;&lt; 1</strong> = 5 × 2 = <strong>10</strong>
            </div>
            <div>
              <strong className="text-violet-700">6 &lt;&lt; 2</strong> = 6 × 4 = <strong>24</strong>
            </div>
            <div>
              <strong className="text-violet-700">20 &gt;&gt; 1</strong> = 20 ÷ 2 = <strong>10</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
