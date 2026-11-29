// ============================================================
// RIFTBOUND: SLAYER CORPS — Per-Stage Study Guides (Panduan Materi)
// Aligned directly with the 90 Informatics chest questions across
// Stage 1 (Berpikir Komputasional), Stage 2 (Gerbang Logika),
// and Stage 3 (Sistem Biner & Heksadesimal).
// ============================================================

import type { StageKey } from '../types';
import type { PlayableModeKey } from '../engine/LevelBuilder';

export interface StudyTopicBlock {
  title: string;
  summary: string;
  keyPoints: string[];
  example: string;
}

export interface StudyReferenceRow {
  label: string;
  meaning: string;
  note: string;
}

export interface StudyQuickCheck {
  question: string;
  answer: string;
  explanation: string;
}

export interface StageStudyGuide {
  stageKey: StageKey;
  stageNumber: 1 | 2 | 3;
  stageTitle: string;
  subjectTopic: string;
  chestMission: string;
  bossNote: string;
  intro: string;
  topics: StudyTopicBlock[];
  referenceTitle: string;
  referenceHeaders: [string, string, string];
  referenceRows: StudyReferenceRow[];
  quickChecks: StudyQuickCheck[];
  chestTips: string[];
}

export const STAGE_STUDY_GUIDES: Record<StageKey, StageStudyGuide> = {
  stage_1: {
    stageKey: 'stage_1',
    stageNumber: 1,
    stageTitle: 'Stage 1 — The Fallen Perimeter',
    subjectTopic: 'Berpikir Komputasional',
    chestMission: '30 Chest Soal · 1 Senjata Langka tersembunyi · 29 Chest HP/Energy/Item',
    bossNote: '1 Boss Acak (Mana Colossus / Quake Behemoth / Pyro Demolisher / Crimson Berserker)',
    intro:
      'Kuasai 4 pilar Berpikir Komputasional, simbol diagram alir (flowchart), struktur data dasar (Stack & Queue), serta cara membaca pseudocode agar setiap chest dapat dibuka dengan cepat.',
    topics: [
      {
        title: '1. Empat Pilar Berpikir Komputasional',
        summary:
          'Cara sistematis menyelesaikan masalah rumit menjadi langkah logis yang bisa dijalankan manusia maupun komputer.',
        keyPoints: [
          'Dekomposisi: memecah masalah besar menjadi bagian-bagian kecil.',
          'Pengenalan Pola (Pattern Recognition): menemukan kesamaan atau tren yang berulang.',
          'Abstraksi: menyaring informasi penting dan mengabaikan detail tidak relevan.',
          'Algoritma: menyusun urutan langkah yang terurut, jelas, dan sistematis.',
        ],
        example:
          'Peta MRT hanya menampilkan stasiun & jalur tanpa gambar gedung di sekitarnya -> contoh Abstraksi.',
      },
      {
        title: '2. Diagram Alir (Flowchart) & Pseudocode',
        summary:
          'Flowchart memvisualisasikan alur algoritma dengan bentuk standar, sedangkan Pseudocode menuliskan logika dalam bahasa sehari-hari mirip kode.',
        keyPoints: [
          'Oval (Terminator): menandai titik Mulai (Start) dan Selesai (End).',
          'Persegi Panjang (Process): proses perhitungan atau pengubahan nilai variabel.',
          'Belah Ketupat (Decision): percabangan keputusan Ya / Tidak (IF–ELSE).',
          'Jajar Genjang (Input/Output): memasukkan data atau menampilkan hasil.',
        ],
        example:
          'x = 5; ulangi 3 kali: x = x + 2 -> hasil akhir x = 11 (Iterasi / perulangan).',
      },
      {
        title: '3. Struktur Data Dasar: Stack & Queue',
        summary:
          'Cara komputer menyimpan dan mengambil urutan data secara efisien sesuai kebutuhan.',
        keyPoints: [
          'Stack (Tumpukan) memakai prinsip LIFO (Last In, First Out) — yang terakhir masuk keluar pertama (seperti tumpukan piring atau tombol Undo).',
          'Queue (Antrean) memakai prinsip FIFO (First In, First Out) — yang pertama masuk keluar pertama (seperti antrean loket tiket).',
          'Array menyimpan elemen berurutan yang diakses menggunakan indeks (mulai dari 0).',
        ],
        example:
          'Fitur Undo pada editor teks menyimpan riwayat perubahan menggunakan struktur data Stack.',
      },
      {
        title: '4. Pencarian, Pengurutan, Rekursi & Debugging',
        summary:
          'Algoritma klasik untuk menemukan data dengan cepat, mengurutkan daftar, dan memperbaiki kesalahan kode.',
        keyPoints: [
          'Binary Search: mencari pada daftar TERURUT dengan terus membagi dua area pencarian (sangat cepat, O(log n)).',
          'Linear Search: memeriksa elemen satu per satu dari awal hingga ketemu (O(n)).',
          'Bubble Sort: membandingkan dan menukar dua elemen bersebelahan hingga terurut.',
          'Rekursi: fungsi yang memanggil dirinya sendiri hingga mencapai base case. Debugging: mencari dan memperbaiki error.',
        ],
        example:
          'Pola 2, 6, 12, 20, 30 bertambah +4, +6, +8, +10, maka angka selanjutnya 30 + 12 = 42.',
      },
    ],
    referenceTitle: 'Ringkasan Cepat Simbol Flowchart & Kompleksitas',
    referenceHeaders: ['Simbol / Konsep', 'Fungsi Utama', 'Contoh Pemakaian'],
    referenceRows: [
      { label: 'Oval (Terminator)', meaning: 'Mulai & Selesai alur', note: 'Start / End program' },
      { label: 'Persegi Panjang', meaning: 'Proses / Perhitungan', note: 'total = harga * qty' },
      { label: 'Belah Ketupat', meaning: 'Keputusan (Ya/Tidak)', note: 'Apakah HP > 0?' },
      { label: 'Jajar Genjang', meaning: 'Input & Output', note: 'Baca nama / Cetak skor' },
      { label: 'Stack vs Queue', meaning: 'LIFO vs FIFO', note: 'Undo (Stack) · Printer (Queue)' },
      { label: 'Binary Search', meaning: 'Bagi 2 daftar terurut', note: 'Jauh lebih cepat dari Linear' },
    ],
    quickChecks: [
      {
        question: 'Simbol flowchart berbentuk Belah Ketupat (Diamond) digunakan untuk apa?',
        answer: 'Keputusan / Percabangan (Decision)',
        explanation: 'Diamond bercabang dua (Ya/Tidak atau True/False) untuk menentukan alur berikutnya.',
      },
      {
        question: 'Prinsip LIFO (Last In, First Out) dimiliki oleh struktur data apa?',
        answer: 'Stack (Tumpukan)',
        explanation: 'Data yang terakhir masuk diletakkan di paling atas dan diambil pertama kali.',
      },
      {
        question: 'Syarat wajib agar Binary Search dapat bekerja dengan benar adalah...',
        answer: 'Data harus sudah dalam keadaan terurut',
        explanation: 'Binary Search membandingkan elemen tengah untuk membuang separuh kiri atau kanan.',
      },
    ],
    chestTips: [
      'Baca kata kunci soal terlebih dahulu (misal: "memecah masalah" = Dekomposisi, "mengabaikan detail" = Abstraksi).',
      'Chest Senjata Langka hanya ada 1 per stage dan butuh 2 jawaban benar berturut-turut — pastikan baca soal dengan teliti!',
      'Di arena Boss, aktifkan Runic Pillar dengan menjawab soal untuk mematahkan Perisai Mana & membuat Boss stun 4 detik.',
    ],
  },

  stage_2: {
    stageKey: 'stage_2',
    stageNumber: 2,
    stageTitle: 'Stage 2 — Foundry of Logic',
    subjectTopic: 'Gerbang Logika & Aljabar Boolean',
    chestMission: '30 Chest Soal · 1 Senjata Langka tersembunyi · 29 Chest HP/Energy/Item',
    bossNote: '1 Boss Acak (Forge Titan / Obsidian Juggernaut / Aegis Warden / Void Artillery)',
    intro:
      'Semua keputusan di dalam prosesor komputer dibangun dari nilai logika 1 (True) dan 0 (False). Kuasai tabel kebenaran 7 gerbang logika dan Hukum De Morgan untuk menaklukkan chest Stage 2.',
    topics: [
      {
        title: '1. Gerbang Logika Dasar (AND, OR, NOT)',
        summary:
          'Tiga gerbang pondasi yang menjadi pembentuk seluruh rangkaian digital.',
        keyPoints: [
          'AND (·): output bernilai 1 HANYA jika SEMUA input bernilai 1 (1 AND 1 = 1).',
          'OR (+): output bernilai 1 jika MINIMAL SATU input bernilai 1 (0 OR 1 = 1).',
          'NOT (¬ / Inverter): membalikkan input (NOT 1 = 0, NOT 0 = 1).',
        ],
        example:
          'Pintu brankas hanya terbuka jika kunci A DAN kode B benar -> ini adalah logika AND.',
      },
      {
        title: '2. Gerbang Turunan (NAND, NOR, XOR, XNOR)',
        summary:
          'Kombinasi gerbang dasar yang sering muncul pada soal chest tingkat menengah hingga sulit.',
        keyPoints: [
          'NAND = NOT(AND): hasil 0 HANYA jika semua input 1 (kebalikan AND).',
          'NOR = NOT(OR): hasil 1 HANYA jika semua input 0 (kebalikan OR).',
          'XOR (Exclusive OR): hasil 1 jika kedua input BERBEDA (1 XOR 0 = 1; 1 XOR 1 = 0).',
          'XNOR: hasil 1 jika kedua input SAMA (0 XNOR 0 = 1; 1 XNOR 1 = 1).',
        ],
        example:
          'Untuk input A = 1, B = 1: AND = 1, OR = 1, XOR = 0, NAND = 0, XNOR = 1.',
      },
      {
        title: '3. Aljabar Boolean & Hukum De Morgan',
        summary:
          'Aturan penyederhanaan ekspresi logika — ingat trik "Pecah garis, ganti tanda!" untuk De Morgan.',
        keyPoints: [
          'Hukum De Morgan 1: NOT(A AND B) = (NOT A) OR (NOT B).',
          'Hukum De Morgan 2: NOT(A OR B) = (NOT A) AND (NOT B).',
          'Identitas: A AND 1 = A · A OR 0 = A · A AND 0 = 0 · A OR 1 = 1.',
          'Komplemen: A AND (NOT A) = 0 · A OR (NOT A) = 1 · NOT(NOT A) = A.',
        ],
        example:
          'Jika A = 1 dan B = 0, maka (A AND B) OR (NOT B) = 0 OR 1 = 1.',
      },
      {
        title: '4. Rangkaian Digital & Urutan Evaluasi',
        summary:
          'Saat mengevaluasi ekspresi bertingkat, kerjakan tanda kurung dan NOT lebih dulu, lalu AND, kemudian OR.',
        keyPoints: [
          'Prioritas operator: Kurung () -> NOT -> AND -> OR.',
          'Half Adder (penjumlah 1-bit): Sum = A XOR B, Carry = A AND B.',
          'NAND dan NOR disebut Gerbang Universal karena bisa membentuk semua gerbang lainnya.',
        ],
        example:
          'Pada Half Adder dengan A=1, B=1: Sum = 1 XOR 1 = 0, Carry = 1 AND 1 = 1 (hasil biner 10).',
      },
    ],
    referenceTitle: 'Tabel Kebenaran Lengkap (Input A, B)',
    referenceHeaders: ['Gerbang', 'Input (0,0 · 0,1 · 1,0 · 1,1)', 'Aturan Mudah Diingat'],
    referenceRows: [
      { label: 'AND', meaning: '0 · 0 · 0 · 1', note: '1 hanya jika SEMUA input 1' },
      { label: 'OR', meaning: '0 · 1 · 1 · 1', note: '1 jika ADA minimal satu 1' },
      { label: 'NAND', meaning: '1 · 1 · 1 · 0', note: 'Kebalikan dari AND' },
      { label: 'NOR', meaning: '1 · 0 · 0 · 0', note: '1 hanya jika SEMUA input 0' },
      { label: 'XOR', meaning: '0 · 1 · 1 · 0', note: '1 jika kedua input BERBEDA' },
      { label: 'XNOR', meaning: '1 · 0 · 0 · 1', note: '1 jika kedua input SAMA' },
    ],
    quickChecks: [
      {
        question: 'Berapa hasil dari (1 XOR 1) OR (NOT 0)?',
        answer: '1 (True)',
        explanation: '1 XOR 1 = 0, sedangkan NOT 0 = 1. Lalu 0 OR 1 = 1.',
      },
      {
        question: 'Menurut Hukum De Morgan, NOT(A OR B) setara dengan...',
        answer: '(NOT A) AND (NOT B)',
        explanation: 'Negasi masuk ke masing-masing variabel dan operator OR berubah menjadi AND.',
      },
      {
        question: 'Pada rangkaian Half Adder, gerbang apa yang menghasilkan bit Sum?',
        answer: 'Gerbang XOR',
        explanation: 'Sum = A XOR B, sedangkan bit simpanan (Carry) menggunakan gerbang AND.',
      },
    ],
    chestTips: [
      'Ingat pasangan kebalikan: AND <-> NAND, OR <-> NOR, XOR <-> XNOR.',
      'Jika bertemu Boss Ber-Armor (Obsidian Juggernaut / Forge Titan), gunakan serangan Impact/Slam untuk memecahkan Armor Plate lebih cepat.',
      'Jika melawan Boss Blocker (Aegis Warden), serang dari belakang saat tameng depannya aktif agar masuk Flank Crit 1.25x!',
    ],
  },

  stage_3: {
    stageKey: 'stage_3',
    stageNumber: 3,
    stageTitle: 'Stage 3 — The Binary Sanctum',
    subjectTopic: 'Sistem Biner, Heksadesimal & Arsitektur Data',
    chestMission: '30 Chest Soal · 1 Senjata Epic tersembunyi · 29 Chest HP/Energy/Item',
    bossNote: '1 Boss Acak (Aetherion / Zephyr Seraph / Void Artillery / Crimson Berserker)',
    intro:
      'Komputer menyimpan teks, warna, angka, dan suara dalam deretan bit 0 dan 1. Pahami bobot pangkat 2, konversi Heksadesimal, penjumlahan biner, ASCII, dan operasi bitwise untuk menguasai Stage 3.',
    topics: [
      {
        title: '1. Konversi Biner (Basis 2) <-> Desimal (Basis 10)',
        summary:
          'Setiap digit biner dari kanan ke kiri mewakili pangkat 2: 1, 2, 4, 8, 16, 32, 64, 128.',
        keyPoints: [
          'Biner -> Desimal: jumlahkan nilai bobot pada posisi yang memiliki angka 1.',
          'Desimal -> Biner: bagi 2 berulang kali lalu baca sisa pembagian dari bawah ke atas (atau pecah jadi jumlah pangkat 2).',
          'Nilai maksimum 4-bit = 15 (1111), sedangkan 8-bit (1 Byte) = 255 (11111111).',
        ],
        example:
          'Biner 10110 = 16 + 0 + 4 + 2 + 0 = 22 desimal. Sebaliknya 13 = 8 + 4 + 1 = 1101 biner.',
      },
      {
        title: '2. Penjumlahan Biner & Satuan Memori',
        summary:
          'Aturan tambah biner mirip desimal, tetapi membawa simpanan (carry) setiap mencapai 2.',
        keyPoints: [
          '0 + 0 = 0 · 0 + 1 = 1 · 1 + 0 = 1 · 1 + 1 = 10 (tulis 0, simpan 1) · 1 + 1 + 1 = 11 (tulis 1, simpan 1).',
          '1 Nibble = 4 bit · 1 Byte = 8 bit · 1 Kilobyte (KB) = 1024 Byte.',
          'Bit paling kiri disebut MSB (Most Significant Bit), paling kanan LSB (Least Significant Bit).',
        ],
        example:
          '1010 (10) + 0110 (6) = 10000 (16).',
      },
      {
        title: '3. Heksadesimal (Basis 16) & Oktal (Basis 8)',
        summary:
          'Heksadesimal meringkas deretan biner panjang: 1 digit hex = tepat 4 bit biner!',
        keyPoints: [
          'Digit Hex: 0–9 lalu A=10, B=11, C=12, D=13, E=14, F=15.',
          'Konversi Biner -> Hex: kelompokkan 4 bit dari kanan, lalu ubah tiap grup (contoh: 1111 = F, 1010 = A).',
          'Kode warna web RGB memakai 2 digit hex per saluran (misal #FF0000 = merah penuh).',
          'Oktal (Basis 8) memakai digit 0–7 dan 1 digit oktal = 3 bit biner.',
        ],
        example:
          'Hex 1A = (1 × 16) + 10 = 26 desimal. Biner 1100 0101 = C5 dalam heksadesimal.',
      },
      {
        title: '4. Representasi ASCII & Operasi Bitwise',
        summary:
          'Karakter teks dikodekan dengan standar ASCII, sedangkan operasi bitwise memanipulasi bit secara langsung.',
        keyPoints: [
          'ASCII penting: huruf "A" = 65, "a" = 97, angka "0" = 48 (urutan alfabet naik +1).',
          'Left Shift (<< 1) mengalikan bilangan dengan 2; Right Shift (>> 1) membagi 2 (dibulatkan ke bawah).',
          'Bitwise AND (&), OR (|), dan XOR (^) diterapkan pada tiap pasangan bit yang sejajar.',
        ],
        example:
          '5 << 1 = 10 (geser kiri 1 bit kali 2). Jika "A" = 65, maka "C" = 67.',
      },
    ],
    referenceTitle: 'Tabel Bobot Biner & Konversi Heksadesimal',
    referenceHeaders: ['Bobot / Hex', 'Nilai Biner', 'Nilai Desimal'],
    referenceRows: [
      { label: '8-bit Pangkat 2', meaning: '128 · 64 · 32 · 16 · 8 · 4 · 2 · 1', note: 'Jumlahkan posisi bit = 1' },
      { label: 'Hex A & B', meaning: 'A = 1010 · B = 1011', note: 'A = 10 · B = 11' },
      { label: 'Hex C & D', meaning: 'C = 1100 · D = 1101', note: 'C = 12 · D = 13' },
      { label: 'Hex E & F', meaning: 'E = 1110 · F = 1111', note: 'E = 14 · F = 15' },
      { label: 'Satuan Data', meaning: '1 Byte = 8 bit · 1 Nibble = 4 bit', note: '1 KB = 1024 Byte' },
      { label: 'Bit Shift', meaning: 'x << n = x × 2^n', note: 'x >> n = floor(x / 2^n)' },
    ],
    quickChecks: [
      {
        question: 'Berapa nilai desimal dari bilangan biner 10101?',
        answer: '21',
        explanation: '16 + 0 + 4 + 0 + 1 = 21.',
      },
      {
        question: 'Bilangan heksadesimal 2F jika diubah ke desimal bernilai...',
        answer: '47',
        explanation: '(2 × 16) + 15 = 32 + 15 = 47.',
      },
      {
        question: 'Berapa hasil operasi bitwise 6 << 2?',
        answer: '24',
        explanation: 'Geser kiri 2 bit sama dengan mengalikan 2^2 (4): 6 × 4 = 24.',
      },
    ],
    chestTips: [
      'Hafalkan bobot 4 bit pertama (8 · 4 · 2 · 1) — hampir semua soal Biner & Hex bisa dihitung dalam 5 detik!',
      'Untuk soal konversi panjang, pecah biner per 4 bit dari kanan agar tidak salah hitung.',
      'Di Stage 3 musuh lebih padat & Boss Terbang (Aetherion / Zephyr Seraph) aktif di udara — bawa senjata jarak jauh atau manfaatkan Jump Spin.',
    ],
  },
};

export const STAGE_GUIDE_ORDER: readonly StageKey[] = ['stage_1', 'stage_2', 'stage_3'];

export type StudyPageKind = 'overview' | 'lesson' | 'reference' | 'practice';

export interface StudyBookPage {
  id: string;
  pageNumber: number;
  totalPages: number;
  kind: StudyPageKind;
  shortTitle: string;
  heading: string;
  subtitle: string;
  lessonIndex?: number;
  topic?: StudyTopicBlock;
}

export interface StageVisualTheme {
  accentHex: string;
  accentText: string;
  accentBg: string;
  accentHoverBg: string;
  accentSoftBg: string;
  accentBorder: string;
  progressBarBg: string;
  label: string;
}

export const STAGE_STUDY_THEMES: Record<StageKey, StageVisualTheme> = {
  stage_1: {
    accentHex: '#B45309',
    accentText: 'text-amber-700',
    accentBg: 'bg-amber-600',
    accentHoverBg: 'hover:bg-amber-700',
    accentSoftBg: 'bg-amber-50',
    accentBorder: 'border-amber-200',
    progressBarBg: 'bg-amber-600',
    label: 'Fondasi Logika & Algoritma',
  },
  stage_2: {
    accentHex: '#0284C7',
    accentText: 'text-sky-700',
    accentBg: 'bg-sky-600',
    accentHoverBg: 'hover:bg-sky-700',
    accentSoftBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    progressBarBg: 'bg-sky-600',
    label: 'Sirkuit & Aljabar Boolean',
  },
  stage_3: {
    accentHex: '#6D28D9',
    accentText: 'text-violet-700',
    accentBg: 'bg-violet-600',
    accentHoverBg: 'hover:bg-violet-700',
    accentSoftBg: 'bg-violet-50',
    accentBorder: 'border-violet-200',
    progressBarBg: 'bg-violet-600',
    label: 'Representasi Bit & Memori',
  },
};

/**
 * Converts a StageStudyGuide into discrete, bite-sized workbook pages
 * (Overview -> Individual Concept Lessons -> Reference Table -> Quick Check & Tips).
 * Automatically scales whenever new stages or topics are added later.
 */
export function buildStagePages(guide: StageStudyGuide): StudyBookPage[] {
  const rawPages: Omit<StudyBookPage, 'pageNumber' | 'totalPages'>[] = [
    {
      id: `${guide.stageKey}_overview`,
      kind: 'overview',
      shortTitle: 'Pengantar & Peta Misi',
      heading: guide.subjectTopic,
      subtitle: `${guide.stageTitle} · Peta Materi & Target Chest`,
    },
    ...guide.topics.map((topic, idx) => ({
      id: `${guide.stageKey}_lesson_${idx + 1}`,
      kind: 'lesson' as const,
      shortTitle: topic.title.replace(/^\d+\.\s*/, ''),
      heading: topic.title,
      subtitle: `Materi Inti ${idx + 1} dari ${guide.topics.length} · ${guide.subjectTopic}`,
      lessonIndex: idx,
      topic,
    })),
    {
      id: `${guide.stageKey}_reference`,
      kind: 'reference',
      shortTitle: 'Tabel Ringkas',
      heading: guide.referenceTitle,
      subtitle: `Lembar Contekan Cepat · Stage ${guide.stageNumber}`,
    },
    {
      id: `${guide.stageKey}_practice`,
      kind: 'practice',
      shortTitle: 'Uji Cepat & Strategi',
      heading: `Uji Cepat Pemahaman & Strategi Stage ${guide.stageNumber}`,
      subtitle: 'Latihan 3 Soal Sebelum Membuka 30 Chest di Arena',
    },
  ];

  const totalPages = rawPages.length;
  return rawPages.map((p, i) => ({
    ...p,
    pageNumber: i + 1,
    totalPages,
  }));
}

export interface PageNavTarget {
  stageKey: StageKey;
  pageIndex: number;
  changedStage: boolean;
}

/**
 * Resolves Next/Previous page navigation within a stage, and seamlessly
 * transitions across Stage 1 <-> Stage 2 <-> Stage 3 at chapter boundaries.
 */
export function getAdjacentPageTarget(
  currentStage: StageKey,
  currentPageIndex: number,
  direction: 'prev' | 'next'
): PageNavTarget | null {
  const currentPages = buildStagePages(STAGE_STUDY_GUIDES[currentStage]);
  const stageIdx = STAGE_GUIDE_ORDER.indexOf(currentStage);

  if (direction === 'next') {
    if (currentPageIndex + 1 < currentPages.length) {
      return {
        stageKey: currentStage,
        pageIndex: currentPageIndex + 1,
        changedStage: false,
      };
    }
    if (stageIdx >= 0 && stageIdx + 1 < STAGE_GUIDE_ORDER.length) {
      return {
        stageKey: STAGE_GUIDE_ORDER[stageIdx + 1],
        pageIndex: 0,
        changedStage: true,
      };
    }
    return null;
  }

  if (currentPageIndex - 1 >= 0) {
    return {
      stageKey: currentStage,
      pageIndex: currentPageIndex - 1,
      changedStage: false,
    };
  }
  if (stageIdx > 0) {
    const prevStage = STAGE_GUIDE_ORDER[stageIdx - 1];
    const prevPages = buildStagePages(STAGE_STUDY_GUIDES[prevStage]);
    return {
      stageKey: prevStage,
      pageIndex: prevPages.length - 1,
      changedStage: true,
    };
  }
  return null;
}

export function getStudyGuideForMode(mode: PlayableModeKey): StageStudyGuide {
  if (mode === 'stage_2' || mode === 'defense') return STAGE_STUDY_GUIDES.stage_2;
  if (mode === 'stage_3') return STAGE_STUDY_GUIDES.stage_3;
  return STAGE_STUDY_GUIDES.stage_1;
}
