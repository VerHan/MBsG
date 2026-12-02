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

  // STAGE 2: Berpikir Komputasional Bagian 2 (Struktur Kendali & Bubble Sort)
  if (stageKey === 'stage_2') {
    if (lessonIndex === 0) {
      const structures = [
        {
          num: '01',
          name: 'Sekuensial (Sequence)',
          flow: 'Langkah 1 → Langkah 2 → Langkah 3',
          desc: 'Dijalankan lurus dari atas ke bawah tanpa melompati instruksi.',
        },
        {
          num: '02',
          name: 'Percabangan (Selection)',
          flow: 'Kondisi ? → [YA] atau [TIDAK]',
          desc: 'Memilih satu jalur eksekusi berdasarkan syarat bernilai True/False.',
        },
        {
          num: '03',
          name: 'Perulangan (Iteration)',
          flow: 'Ulangi i = 1..4 → total = total + i',
          desc: 'Mengulang blok instruksi yang sama hingga batas iterasi tercapai.',
        },
      ];
      return (
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 sm:p-6">
          <div className="text-base font-extrabold text-sky-900 sm:text-lg">
            Peta Alur Tiga Struktur Kendali Dasar Algoritma
          </div>
          <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
            {structures.map((s) => (
              <div key={s.num} className="rounded-xl border border-sky-200/80 bg-white p-4">
                <div className="font-mono text-sm font-bold text-sky-700 tabular-nums">{s.num}.</div>
                <div className="mt-1 text-base font-extrabold text-slate-900">{s.name}</div>
                <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs font-bold text-sky-800">
                  {s.flow}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Lesson 1: Bubble Sort Pass 1 visual
    const passBefore = [25, 10, 30, 5];
    const passAfter = [10, 25, 5, 30];
    return (
      <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 sm:p-6">
        <div className="text-base font-extrabold text-sky-900 sm:text-lg">
          Visual Efek 1 Pass Bubble Sort (Urutan Naik / Ascending)
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Daftar Awal
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-2 font-mono text-base font-bold tabular-nums">
              {passBefore.map((n, i) => (
                <div
                  key={`b-${i}`}
                  className={`rounded-lg border px-2 py-2.5 text-center ${
                    n === 30
                      ? 'border-amber-400 bg-amber-50 text-amber-900'
                      : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {n}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-white p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Setelah Pass 1 (30 Terkunci di Kanan)
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-2 font-mono text-base font-bold tabular-nums">
              {passAfter.map((n, i) => (
                <div
                  key={`a-${i}`}
                  className={`rounded-lg border px-2 py-2.5 text-center ${
                    i === 3
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-sky-200 bg-sky-50 text-sky-900'
                  }`}
                >
                  {n}
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-3 text-sm text-slate-700 sm:text-base">
          Bandingkan pasangan bersebelahan secara berurutan — nilai terbesar (
          <strong className="text-emerald-700">30</strong>) otomatis mengapung ke posisi paling kanan
          setelah Pass 1!
        </p>
      </div>
    );
  }

  // STAGE 4: Kecerdasan Artifisial (AI), Prompt & Cek Fakta (Cyan-Teal)
  if (stageKey === 'stage_4') {
    if (lessonIndex === 0) {
      const stages = [
        { num: '01', name: 'Teks Input', desc: 'Pertanyaanmu dipecah jadi potongan kata (Token).' },
        { num: '02', name: 'Pola Latihan', desc: 'Model mencocokkan pola dari miliaran teks latih.' },
        { num: '03', name: 'Prediksi Token', desc: 'AI menebak kata berikutnya yang paling masuk akal.' },
        { num: '04', name: 'Output Jawaban', desc: 'Kata disusun jadi kalimat utuh (bukan hasil "berpikir").' },
      ];
      return (
        <div className="rounded-2xl border border-cyan-200 bg-cyan-50/50 p-5 sm:p-6">
          <div className="text-base font-extrabold text-cyan-950 sm:text-lg">
            Alur Sederhana Cara Kerja AI Chat (LLM — seperti Autocomplete Super Cerdas)
          </div>
          <div className="mt-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {stages.map((s) => (
              <div key={s.num} className="rounded-xl border border-cyan-200/80 bg-white p-4">
                <div className="font-mono text-sm font-bold text-cyan-700 tabular-nums">{s.num}.</div>
                <div className="mt-1 text-base font-extrabold text-slate-900">{s.name}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (lessonIndex === 1) {
      const formula = [
        { code: 'R', name: 'Role', ex: 'Guru Informatika yang ramah' },
        { code: 'C', name: 'Context', ex: 'Untuk siswa kelas 10 belajar ujian' },
        { code: 'T', name: 'Task', ex: 'Jelaskan bedanya ML & AI' },
        { code: 'C', name: 'Constraints', ex: 'Maks. 120 kata, jangan ngarang data' },
        { code: 'F', name: 'Format', ex: 'Tabel perbandingan + 3 contoh harian' },
      ];
      return (
        <div className="rounded-2xl border border-cyan-200 bg-cyan-50/50 p-5 sm:p-6">
          <div className="text-base font-extrabold text-cyan-950 sm:text-lg">
            Rumus Prompt R-C-T-C-F — Makin Jelas Perintahmu, Makin Bagus Hasil AI
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {formula.map((item, idx) => (
              <div key={`${item.code}-${idx}`} className="rounded-xl border border-cyan-200/80 bg-white p-3.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-cyan-700 font-mono text-sm font-extrabold text-white">
                  {item.code}
                </span>
                <div className="mt-2 text-sm font-extrabold text-slate-900">{item.name}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.ex}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    const siftSteps = [
      { letter: 'S', title: 'Stop', desc: 'Jangan langsung copy-paste! Berhenti sejenak cek apakah klaimnya terasa aneh.' },
      { letter: 'I', title: 'Investigate', desc: 'Periksa siapa sumber aslinya — apakah buku/situs itu benar-benar ada?' },
      { letter: 'F', title: 'Find Better Coverage', desc: 'Bandingkan dengan 2–3 sumber terpercaya (buku pelajaran, BPS, Kemdikbud).' },
      { letter: 'T', title: 'Trace Claims', desc: 'Lacak sampai kutipan, angka, atau pasal aslinya sebelum dipakai di tugas.' },
    ];
    return (
      <div className="rounded-2xl border border-cyan-200 bg-cyan-50/50 p-5 sm:p-6">
        <div className="text-base font-extrabold text-cyan-950 sm:text-lg">
          Metode SIFT — 4 Langkah Anti-Kena Halusinasi AI
        </div>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {siftSteps.map((step) => (
            <div key={step.letter} className="rounded-xl border border-cyan-200/80 bg-white p-4">
              <div className="font-mono text-lg font-extrabold text-cyan-700">{step.letter}</div>
              <div className="mt-0.5 text-base font-extrabold text-slate-900">{step.title}</div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // STAGE 5: Keamanan Siber (Cyber Security) — Cobalt Blue
  if (stageKey === 'stage_5') {
    if (lessonIndex === 0) {
      return (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:p-6">
          <div className="text-base font-extrabold text-blue-950 sm:text-lg">
            Perbandingan Password Pendek vs Passphrase Panjang + 2FA
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-rose-200 bg-white p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-rose-700">
                Mudah Jebol (&lt; 1 Detik)
              </div>
              <div className="mt-2 font-mono text-lg font-extrabold text-slate-900">
                budi2009 / 123456
              </div>
              <p className="mt-1.5 text-sm text-slate-600">
                Pendek, pakai nama/tahun lahir, masuk daftar kamus tebakan otomatis (Dictionary Attack).
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                Sangat Kuat (Passphrase + 2FA)
              </div>
              <div className="mt-2 font-mono text-lg font-extrabold text-emerald-800">
                Kucing!Biru-Makan9Nanas
              </div>
              <p className="mt-1.5 text-sm text-slate-600">
                Mudah diingat otakmu, tapi punya entropi sangat tinggi + dilindungi kode 2FA Authenticator/Passkey.
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (lessonIndex === 1) {
      return (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:p-6">
          <div className="text-base font-extrabold text-blue-950 sm:text-lg">
            Cara Membaca Alamat Web (URL) Supaya Tidak Tertipu Phishing
          </div>
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm sm:text-base">
            <div className="flex flex-wrap items-center gap-1.5 leading-relaxed">
              <span className="rounded bg-slate-100 px-2 py-1 text-slate-600">https://</span>
              <span className="rounded bg-amber-100 px-2 py-1 text-amber-900">
                beasiswa-kemdikbud.
              </span>
              <span className="rounded bg-rose-100 px-2 py-1 font-extrabold text-rose-800">
                hadiah-kilat.xyz
              </span>
              <span className="rounded bg-slate-100 px-2 py-1 text-slate-600">/login</span>
            </div>
            <div className="mt-3 grid gap-2.5 font-sans text-xs text-slate-700 sm:grid-cols-3 sm:text-sm">
              <div>
                <strong className="text-slate-900">https://</strong> = Jalur terenkripsi, tapi situs penipu juga bisa pasang HTTPS gratis!
              </div>
              <div>
                <strong className="text-amber-800">Subdomain (Pengecoh)</strong> = Penipu bebas menaruh kata &ldquo;kemdikbud&rdquo; atau &ldquo;bank&rdquo; di kiri.
              </div>
              <div>
                <strong className="text-rose-700">Domain Asli (Sebelum &ldquo;/&rdquo;)</strong> = Pemilik situs sesungguhnya adalah <strong>hadiah-kilat.xyz</strong>!
              </div>
            </div>
          </div>
        </div>
      );
    }

    const rules4T = [
      { code: 'T1', name: 'Tangkap Layar', desc: 'Simpan bukti chat/komentar jahat sebelum dihapus pelaku.' },
      { code: 'T2', name: 'Tidak Membalas', desc: 'Jangan terpancing membalas dengan emosi atau ejekan balik.' },
      { code: 'T3', name: 'Tutup / Blokir', desc: 'Blokir akun pelaku dan pakai fitur Report (Laporkan) di aplikasi.' },
      { code: 'T4', name: 'Tindak Lanjut', desc: 'Ceritakan segera ke orang tua, guru BK, atau pihak berwenang.' },
    ];
    return (
      <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:p-6">
        <div className="text-base font-extrabold text-blue-950 sm:text-lg">
          Prinsip 4T Menghadapi Cyberbullying &amp; Pelanggaran Privasi
        </div>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {rules4T.map((r) => (
            <div key={r.code} className="rounded-xl border border-blue-200/80 bg-white p-4">
              <div className="font-mono text-sm font-bold text-blue-700">{r.code}</div>
              <div className="mt-1 text-base font-extrabold text-slate-900">{r.name}</div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // STAGE 3: Gerbang Logika & Aljabar Boolean Bagian 1 (Interactive Violet/Sky sandboxes)
  if (lessonIndex === 0) return <LogicGateInteractive mode="basic" />;
  if (lessonIndex === 1) return <LogicGateInteractive mode="derived" />;
  if (lessonIndex === 2) {
    return (
      <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-5 sm:p-6">
        <div className="text-base font-extrabold text-violet-900 sm:text-lg">
          Trik Cepat Hukum De Morgan — &ldquo;Pecah Negasi, Balik Operator&rdquo;
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 font-mono">
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="text-sm text-slate-500">Hukum 1 (AND → OR)</div>
            <div className="mt-2 text-base font-bold text-violet-800 sm:text-lg">
              NOT(A AND B) = (NOT A) OR (NOT B)
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="text-sm text-slate-500">Hukum 2 (OR → AND)</div>
            <div className="mt-2 text-base font-bold text-violet-800 sm:text-lg">
              NOT(A OR B) = (NOT A) AND (NOT B)
            </div>
          </div>
        </div>
      </div>
    );
  }
  return <LogicGateInteractive mode="adder" />;
}
