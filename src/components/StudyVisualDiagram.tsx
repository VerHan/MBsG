// ============================================================
// RIFTBOUND — Interactive Per-Stage & Per-Lesson Visual Diagrams
// Gives each Stage & Lesson page its own distinct hands-on
// educational schematic or mini-simulator (Flowchart, Stack/Queue,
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
          { name: 'AND', expr: `${a} · ${b}`, val: a & b, rule: '1 jika semua 1' },
          { name: 'OR', expr: `${a} + ${b}`, val: a | b, rule: '1 jika ada minimal satu 1' },
          { name: 'NOT A', expr: `¬${a}`, val: a ? 0 : 1, rule: 'Membalik nilai A' },
        ]
      : mode === 'derived'
        ? [
            { name: 'NAND', expr: `¬(${a}·${b})`, val: a & b ? 0 : 1, rule: 'Kebalikan AND' },
            { name: 'NOR', expr: `¬(${a}+${b})`, val: a | b ? 0 : 1, rule: 'Kebalikan OR' },
            { name: 'XOR', expr: `${a} ⊕ ${b}`, val: a ^ b, rule: '1 jika berbeda' },
            { name: 'XNOR', expr: `¬(${a}⊕${b})`, val: a ^ b ? 0 : 1, rule: '1 jika sama' },
          ]
        : [
            { name: 'SUM (XOR)', expr: `${a} ⊕ ${b}`, val: a ^ b, rule: 'Digit satuan hasil tambah' },
            { name: 'CARRY (AND)', expr: `${a} · ${b}`, val: a & b, rule: 'Bit simpanan ke kolom kiri' },
          ];

  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-sky-900">
            Simulasi Interaktif{' '}
            {mode === 'basic'
              ? 'Gerbang Dasar (AND, OR, NOT)'
              : mode === 'derived'
                ? 'Gerbang Turunan (NAND, NOR, XOR, XNOR)'
                : 'Rangkaian Half Adder (Sum & Carry)'}
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            Klik tombol input A dan B di sebelah kanan untuk melihat perubahan output secara langsung.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setA((prev) => (prev === 1 ? 0 : 1))}
            className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 font-mono text-xs font-bold transition tabular-nums ${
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
            className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 font-mono text-xs font-bold transition tabular-nums ${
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
        className={`mt-4 grid gap-3 ${
          outputs.length === 4
            ? 'grid-cols-2 sm:grid-cols-4'
            : outputs.length === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {outputs.map((item) => (
          <div
            key={item.name}
            className="rounded-lg border border-slate-200 bg-white p-3.5 text-left"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-slate-900">{item.name}</span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">{item.expr}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`font-mono text-2xl font-extrabold tabular-nums ${
                  item.val === 1 ? 'text-emerald-700' : 'text-slate-400'
                }`}
              >
                {item.val}
              </span>
              <span
                className={`text-xs font-semibold ${
                  item.val === 1 ? 'text-emerald-700' : 'text-slate-500'
                }`}
              >
                {item.val === 1 ? 'TRUE (Nyala)' : 'FALSE (Mati)'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">{item.rule}</p>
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
    <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-violet-900">
            {nibbleMode
              ? 'Lab Konversi 4-Bit (1 Nibble) → Heksadesimal'
              : 'Lab Interaktif Konversi Biner 8-Bit → Desimal'}
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            Klik kotak bit 0 atau 1 di bawah untuk melihat bobot pangkat 2 dan hasil konversinya.
          </p>
        </div>
        <div className="font-mono text-xs font-bold text-violet-800 tabular-nums">
          Desimal: <span className="text-base text-slate-900">{decimalValue}</span>
          <span aria-hidden="true" className="mx-2 text-slate-300">
            ·
          </span>
          Hex: <span className="text-base text-violet-700">0x{hexValue}</span>
        </div>
      </div>

      <div
        className={`mt-4 grid gap-2 ${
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
              className={`flex min-h-[64px] flex-col items-center justify-center rounded-lg border px-2 py-2 transition ${
                on
                  ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-violet-400'
              }`}
            >
              <span
                className={`font-mono text-[10px] tabular-nums ${
                  on ? 'text-violet-100' : 'text-slate-400'
                }`}
              >
                {w}
              </span>
              <span className="mt-0.5 font-mono text-lg font-extrabold tabular-nums">
                {bits[idx]}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 font-mono text-xs text-slate-700 tabular-nums">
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
        { num: '01', name: 'Dekomposisi', desc: 'Pecah masalah besar jadi bagian kecil' },
        { num: '02', name: 'Pola', desc: 'Cari kesamaan & pengulangan' },
        { num: '03', name: 'Abstraksi', desc: 'Ambil inti, buang detail rumit' },
        { num: '04', name: 'Algoritma', desc: 'Susun urutan langkah jelas' },
      ];
      return (
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
          <div className="text-xs font-bold text-amber-900">
            Alur 4 Pilar Berpikir Komputasional
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-4">
            {pillars.map((p) => (
              <div
                key={p.num}
                className="rounded-lg border border-amber-200/80 bg-white p-3"
              >
                <div className="font-mono text-xs font-bold text-amber-700 tabular-nums">
                  {p.num}.
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900">{p.name}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (lessonIndex === 1) {
      return (
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
          <div className="text-xs font-bold text-amber-900">
            Visual Bentuk Simbol Standar Flowchart
          </div>
          <svg
            viewBox="0 0 680 120"
            className="mt-3 h-auto w-full"
            role="img"
            aria-label="Diagram 4 simbol flowchart: Oval Mulai, Jajar Genjang Input, Persegi Panjang Proses, dan Belah Ketupat Keputusan"
          >
            {/* Oval Start */}
            <rect x="8" y="34" width="120" height="48" rx="24" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
            <text x="68" y="56" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">Oval</text>
            <text x="68" y="72" textAnchor="middle" fill="#64748B" fontSize="10">Mulai / Selesai</text>
            <line x1="128" y1="58" x2="164" y2="58" stroke="#94A3B8" strokeWidth="2" />
            <polygon points="164,53 174,58 164,63" fill="#94A3B8" />

            {/* Parallelogram Input */}
            <polygon points="190,34 318,34 302,82 174,82" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
            <text x="246" y="56" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">Jajar Genjang</text>
            <text x="246" y="72" textAnchor="middle" fill="#64748B" fontSize="10">Input / Output</text>
            <line x1="312" y1="58" x2="348" y2="58" stroke="#94A3B8" strokeWidth="2" />
            <polygon points="348,53 358,58 348,63" fill="#94A3B8" />

            {/* Rectangle Process */}
            <rect x="360" y="34" width="132" height="48" rx="6" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
            <text x="426" y="56" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="700">Persegi Panjang</text>
            <text x="426" y="72" textAnchor="middle" fill="#64748B" fontSize="10">Proses / Hitung</text>
            <line x1="492" y1="58" x2="528" y2="58" stroke="#94A3B8" strokeWidth="2" />
            <polygon points="528,53 538,58 528,63" fill="#94A3B8" />

            {/* Diamond Decision */}
            <polygon points="604,16 668,58 604,100 540,58" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="2" />
            <text x="604" y="56" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="700">Belah Ketupat</text>
            <text x="604" y="70" textAnchor="middle" fill="#64748B" fontSize="10">Ya / Tidak</text>
          </svg>
        </div>
      );
    }

    if (lessonIndex === 2) {
      return (
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
          <div className="text-xs font-bold text-amber-900">
            Perbandingan Visual: Stack (LIFO) vs Queue (FIFO)
          </div>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="text-xs font-bold text-amber-800">Stack — Last In, First Out</div>
              <div className="mt-2.5 flex flex-col gap-1.5 font-mono text-xs">
                <div className="rounded border border-amber-300 bg-amber-50 px-3 py-1.5 font-bold text-amber-900">
                  3. Data Terakhir Masuk → Keluar Pertama (Top)
                </div>
                <div className="rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-600">
                  2. Data Kedua
                </div>
                <div className="rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-600">
                  1. Data Pertama (Dasar Tumpukan)
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="text-xs font-bold text-sky-800">Queue — First In, First Out</div>
              <div className="mt-2.5 flex items-center gap-1.5 font-mono text-xs">
                <div className="flex-1 rounded border border-emerald-300 bg-emerald-50 px-2.5 py-3 text-center font-bold text-emerald-900">
                  1 (Keluar)
                </div>
                <span aria-hidden="true" className="text-slate-400">
                  ←
                </span>
                <div className="flex-1 rounded border border-slate-200 bg-slate-50 px-2.5 py-3 text-center text-slate-600">
                  2
                </div>
                <span aria-hidden="true" className="text-slate-400">
                  ←
                </span>
                <div className="flex-1 rounded border border-sky-300 bg-sky-50 px-2.5 py-3 text-center font-bold text-sky-900">
                  3 (Masuk)
                </div>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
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
      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
        <div className="text-xs font-bold text-amber-900">
          Cara Kerja Binary Search (Mencari Angka 23 pada Daftar Terurut)
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1.5 font-mono text-xs tabular-nums">
          {arr.map((num, idx) => (
            <div
              key={num}
              className={`rounded-lg border px-2 py-2.5 text-center font-bold ${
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
        <p className="mt-2.5 text-xs text-slate-600">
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
        <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 sm:p-5">
          <div className="text-xs font-bold text-sky-900">
            Trik Cepat Hukum De Morgan — &ldquo;Pecah Negasi, Balik Operator&rdquo;
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 font-mono text-xs">
            <div className="rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="text-slate-500">Hukum 1 (AND → OR)</div>
              <div className="mt-1.5 text-sm font-bold text-sky-800">
                NOT(A AND B) = (NOT A) OR (NOT B)
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="text-slate-500">Hukum 2 (OR → AND)</div>
              <div className="mt-1.5 text-sm font-bold text-sky-800">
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
      <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4 sm:p-5">
        <div className="text-xs font-bold text-violet-900">
          Contoh Penjumlahan Biner &amp; Tangga Satuan Memori
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-3.5 font-mono text-xs tabular-nums">
            <div className="text-slate-400">Carry: 1 1 1 0</div>
            <div className="mt-1 text-slate-900">&nbsp;&nbsp;1 0 1 0 &nbsp;(10)</div>
            <div className="text-slate-900">+ 0 1 1 0 &nbsp;(6)</div>
            <div className="mt-1 border-t border-slate-200 pt-1 font-bold text-violet-800">
              = 1 0 0 0 0 (16)
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs space-y-1.5">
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
    <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4 sm:p-5">
      <div className="text-xs font-bold text-violet-900">
        Pola Cepat ASCII &amp; Pergeseran Bit (Bit Shift)
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 font-mono text-xs tabular-nums">
        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="font-sans text-xs font-bold text-slate-900">Patokan ASCII</div>
          <div className="mt-1.5 space-y-1 text-slate-700">
            <div>&apos;0&apos; = 48 · &apos;1&apos; = 49 · &apos;2&apos; = 50</div>
            <div>&apos;A&apos; = 65 · &apos;B&apos; = 66 · &apos;C&apos; = 67</div>
            <div>&apos;a&apos; = 97 · &apos;b&apos; = 98 · &apos;c&apos; = 99</div>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="font-sans text-xs font-bold text-slate-900">Aturan Bit Shift</div>
          <div className="mt-1.5 space-y-1 text-slate-700">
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
