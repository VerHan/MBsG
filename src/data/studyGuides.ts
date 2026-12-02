// ============================================================
// RIFTBOUND: SLAYER CORPS — Per-Stage Study Guides (Panduan Materi)
// Stage 1: Overhauled 5-Part Berpikir Komputasional Curriculum
//          + Slayer Helm Terminal Interactive Flowchart Simulator
// Stage 2: Gerbang Logika & Aljabar Boolean
// Stage 3: Sistem Biner, Heksadesimal & Arsitektur Data
// Stage 4–9: Coming Soon Roadmap (synced with WORLD_STAGE_LORE)
// ============================================================

import type { StageKey, StageNumber } from '../types';
import type { PlayableModeKey } from '../engine/LevelBuilder';

export interface StudySubConceptCard {
  code: string;
  title: string;
  definition: string;
  whyImportant: string;
  dailyExample: string;
  gameExample: string;
  extraLabel?: string;
  extraText?: string;
}

export interface StudySymbolTable {
  caption: string;
  headers: [string, string, string, string];
  rows: Array<{
    name: string;
    shape: string;
    role: string;
    sample: string;
  }>;
}

export interface StudyCodeBlock {
  title: string;
  caption?: string;
  code: string;
}

export interface StudyControlStructure {
  number: string;
  title: string;
  description: string;
  exampleLine?: string;
  code?: string;
  traceSteps?: string[];
  traceTable?: {
    headers: string[];
    rows: string[][];
    conclusion: string;
  };
}

export interface StudyBubbleSortWalkthrough {
  introLabel: string;
  initialArray: number[];
  steps: Array<{
    stepTitle: string;
    explanation: string;
    swapped: boolean;
    resultArray: number[];
  }>;
  conclusion: string;
  finalSorted: number[];
}

export interface StudyTopicBlock {
  title: string;
  summary: string;
  keyPoints: string[];
  example: string;
  /** Optional rich sub-concept cards (e.g., 4 Pillars with Definisi, Mengapa Penting, Contoh) */
  subConcepts?: StudySubConceptCard[];
  /** Optional 4-column Flowchart symbol table */
  symbolTable?: StudySymbolTable;
  /** Optional formatted Pseudocode block */
  codeBlock?: StudyCodeBlock;
  /** Optional 3 Control Structures + Tracing + Trace Table */
  controlStructures?: StudyControlStructure[];
  /** Optional Bubble Sort 1-Pass step-by-step walkthrough */
  sortWalkthrough?: StudyBubbleSortWalkthrough;
  /** When true, mounts the interactive 6-node Slayer Helm Terminal FlowchartSimulator */
  embedFlowchartSimulator?: boolean;
  /** When true, mounts the interactive Stage 4 AI Prompt & Hallucination Detective Lab */
  embedAiLab?: boolean;
  /** When true, mounts the interactive Stage 5 Cyber Security Password & Phishing Lab */
  embedCyberLab?: boolean;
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
  stageNumber: StageNumber;
  stageTitle: string;
  subjectTopic: string;
  chestMission: string;
  bossNote: string;
  intro: string;
  introSecondary?: string;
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
    stageTitle: 'Stage 1 — Permukaan Tercemar & Zona Jatuh Pod',
    subjectTopic: 'Berpikir Komputasional (Bagian 1)',
    chestMission:
      '16 Chest Soal Live · Level Dasar · Upgrade Core & 50% peluang Nano-Vial (maks. 10) · Wajib buka 10–15 Chest acak untuk memunculkan Boss',
    bossNote:
      '1 Boss Acak Penjaga Mulut Goa (drop senjata baru!) · Materi terkunci selama di dalam arena',
    intro:
      'Berpikir Komputasional (Computational Thinking) adalah metode pemecahan masalah secara sistematis, logis, dan terstruktur agar dapat dijalankan efektif oleh manusia maupun komputer. Pada Bagian 1 (Stage 1), kamu akan menguasai Empat Pilar Utama serta cara menyajikan algoritma lewat Flowchart dan Pseudocode.',
    introSecondary:
      'Materi Berpikir Komputasional dibagi menjadi 2 stage (Stage 1 & Stage 2). Bersihkan monster di sekitar sebelum membuka chest (Live Arena), dan buka minimal 10–15 chest (diacak tiap run) agar Boss muncul. Pahami materi di Lobi karena selama bermain panduan terkunci.',
    topics: [
      {
        title: '1. Empat Pilar Utama Berpikir Komputasional',
        summary:
          'Berpikir komputasional bertumpu pada empat fondasi utama yang saling melengkapi saat menyelesaikan masalah kompleks: Decomposing memecah satu bentuk utuh menjadi cabang-cabang kecil, Pattern Recognition mengenali kemiripan susunan elemen, Abstraction menyederhanakan kubus 3D menjadi bidang 2D agar fokus pada sisi penting saja, dan Algorithms menyusunnya menjadi alur langkah terurut.',
        keyPoints: [
          'Dekomposisi: memecah masalah besar dan kompleks menjadi sub-masalah kecil yang mudah dikelola.',
          'Pengenalan Pola (Pattern Recognition): menemukan kesamaan, tren, atau keteraturan agar solusi bisa diterapkan kembali.',
          'Abstraksi: mempertahankan informasi penting (relevan) dan membuang detail kecil yang tidak diperlukan.',
          'Algoritma: urutan langkah logis, terurut, pasti (definite), dan memiliki batas berhenti jelas (finite).',
        ],
        example:
          'Peta KRL/TransJakarta hanya menampilkan nama stasiun, garis rute, dan titik transit tanpa gambar gedung/pepohonan → contoh Abstraksi.',
        subConcepts: [
          {
            code: 'A',
            title: 'Dekomposisi (Decomposition)',
            definition:
              'Proses memecah masalah besar dan kompleks menjadi sub-masalah (sub-problems) yang lebih kecil, spesifik, dan mudah dikelola.',
            whyImportant:
              'Masalah raksasa sulit langsung diselesaikan sekaligus. Ketika dipecah menjadi bagian kecil, setiap bagian bisa diselesaikan satu per satu atau dikerjakan oleh tim secara paralel.',
            dailyExample:
              'Saat diminta mengorganisasi acara pentas seni sekolah, panitia memecahnya menjadi divisi kecil: seksi acara, konsumsi, publikasi, perlengkapan, dan keamanan.',
            gameExample:
              'Membuat game tidak dikerjakan sebagai satu tugas raksasa, melainkan dipecah menjadi modul terpisah: sistem pergerakan karakter, desain peta, kecerdasan musuh, sistem senjata, dan antarmuka puzzle.',
          },
          {
            code: 'B',
            title: 'Pengenalan Pola (Pattern Recognition)',
            definition:
              'Kemampuan mengamati, menemukan, dan menganalisis kesamaan, tren, atau keteraturan dari beberapa masalah maupun data yang ada.',
            whyImportant:
              'Jika kita mengenali pola yang berulang, kita tidak perlu menciptakan solusi dari nol. Solusi yang berhasil pada satu kasus dapat diterapkan kembali pada kasus serupa.',
            dailyExample:
              'Melihat deret angka 2, 5, 8, 11, ... dan langsung tahu angka berikutnya adalah 14 karena mengenali pola penambahan +3. Contoh lain: pengemudi tahu jalan protokol selalu macet pukul 07.00–08.00 pada hari kerja, sehingga memilih jalur alternatif di jam tersebut.',
            gameExample:
              'Pemain mengamati bahwa setiap kali Boss mengangkat pedangnya selama 1 detik, ia pasti akan melakukan serangan tebasan meluncur. Dengan mengenali pola ini, pemain bisa memprediksi waktu yang tepat untuk melakukan dash.',
          },
          {
            code: 'C',
            title: 'Abstraksi (Abstraction)',
            definition:
              'Proses menyaring dan mempertahankan informasi yang benar-benar penting (relevan) sambil mengabaikan detail kecil yang tidak diperlukan untuk menyelesaikan masalah saat itu.',
            whyImportant:
              'Detail yang berlebihan membuat pikiran kewalahan dan solusi menjadi lambat. Abstraksi menghasilkan model sederhana yang tetap akurat untuk tujuan utamanya.',
            dailyExample:
              'Peta jalur KRL/TransJakarta. Peta tersebut hanya menampilkan nama stasiun, garis rute, dan titik transit. Peta sengaja membuang detail gedung, pepohonan, belokan jalan raya, dan lebar rel karena penumpang tidak membutuhkan informasi itu untuk berpindah stasiun.',
            gameExample:
              'Pada layar HUD (Head-Up Display) karakter, pemain cukup melihat batang HP, Energy, dan Senjata Aktif—tidak perlu menampilkan data koordinat piksel mentah atau berat gram setiap baut pada armor karakter.',
          },
          {
            code: 'D',
            title: 'Algoritma (Algorithms)',
            definition:
              'Urutan langkah-langkah logis, terurut, dan pasti (tidak ambigu) yang dirancang untuk menyelesaikan suatu masalah dari kondisi awal (input) hingga mencapai hasil yang diinginkan (output).',
            whyImportant:
              'Urutan langkah yang tegas memastikan siapa pun atau komputer mana pun yang menjalankannya akan selalu memperoleh keluaran yang benar dan konsisten.',
            extraLabel: 'Syarat Algoritma yang Baik',
            extraText:
              'Memiliki titik mulai dan titik berhenti yang jelas (finite), setiap instruksi tegas tidak bermakna ganda (definite), efektif dijalankan, dan menghasilkan keluaran yang benar.',
            dailyExample:
              'Resep memasak mie instan atau prosedur menyeduh kopi—jika urutannya dibalik (misalnya menuang air dingin dulu sebelum membuka bungkus), hasilnya gagal.',
            gameExample:
              'Langkah pemeriksaan saat pemain membuka peti: cek apakah pemain menekan tombol E, tampilkan soal, periksa apakah jawaban benar; jika benar buka peti dan berikan hadiah, jika salah kurangi 10% HP pemain.',
          },
        ],
      },
      {
        title: '2. Cara Menyajikan Algoritma: Flowchart & Pseudocode',
        summary:
          'Sebelum algoritma ditulis ke dalam bahasa pemrograman (seperti Python atau TypeScript), perancang sistem menuangkannya dalam dua bentuk utama agar mudah dipahami dan diuji logikanya: Flowchart (Diagram Alir) secara visual dan Pseudocode (Kode Semu) secara teks terstruktur.',
        keyPoints: [
          'Flowchart adalah representasi visual dari algoritma menggunakan simbol-simbol standar yang dihubungkan oleh garis panah (Flow).',
          'Lima simbol inti Flowchart: Terminator (Oval), Flow (Garis Panah), Input/Output (Jajar Genjang), Process (Persegi Panjang), dan Decision (Belah Ketupat).',
          'Pseudocode menuliskan algoritma dengan teks terstruktur menyerupai kode tetapi memakai bahasa sehari-hari, bebas sintaks ketat bahasa pemrograman tertentu.',
        ],
        example:
          'MULAI → INPUT hp → IF hp < 50 THEN status = "KRITIS" ELSE status = "AMAN" END IF → OUTPUT status → SELESAI.',
        symbolTable: {
          caption:
            'A. Flowchart (Diagram Alir) — Lima simbol inti berikut paling sering digunakan dalam perancangan program dasar:',
          headers: ['Nama Simbol', 'Bentuk Visual', 'Fungsi Utama', 'Contoh Isi di Dalam Simbol'],
          rows: [
            {
              name: 'Terminator',
              shape: 'Kapsul / Oval',
              role: 'Menandai titik Mulai (Start) atau Selesai (End) dari alur program.',
              sample: 'Mulai, Selesai',
            },
            {
              name: 'Flow',
              shape: 'Garis Panah',
              role: 'Menghubungkan antar simbol dan menunjukkan arah urutan eksekusi.',
              sample: 'Arah alur atas ke bawah',
            },
            {
              name: 'Input/output',
              shape: 'Jajar Genjang (Parallelogram)',
              role: 'Menunjukkan aktivitas memasukkan data (input) atau menampilkan hasil (output).',
              sample: 'Baca nilai HP, Tampilkan status',
            },
            {
              name: 'Process',
              shape: 'Persegi Panjang',
              role: 'Menyatakan proses pengolahan data, perhitungan matematika, atau pemberian nilai variabel.',
              sample: 'total = total + i',
            },
            {
              name: 'Decision',
              shape: 'Belah Ketupat (Diamond)',
              role: 'Pengujian kondisi logika yang bercabang menjadi dua jalur: Ya (True) atau Tidak (False).',
              sample: 'Apakah HP kurang dari 50?',
            },
          ],
        },
        codeBlock: {
          title: 'B. Pseudocode (Kode Semu)',
          caption:
            'Pseudocode adalah cara menuliskan algoritma menggunakan teks terstruktur yang menyerupai bahasa pemrograman, tetapi tetap memakai bahasa sehari-hari sehingga bebas dari aturan sintaks ketat bahasa tertentu.',
          code: `MULAI
  INPUT hp
  IF hp < 50 THEN
    status = "KRITIS"
  ELSE
    status = "AMAN"
  END IF
  OUTPUT status
SELESAI`,
        },
      },
      {
        title: '3. Simulasi Interaktif: Mengenal Simbol & Alur Flowchart',
        summary:
          'Gunakan simulator di bawah ini untuk mengklik setiap simbol Flowchart (Terminator, Input, Decision, Process, Output) dan melihat bagaimana perubahan nilai HP mengubah jalur eksekusi program secara langsung.',
        keyPoints: [
          'Klik langsung salah satu dari 6 simbol di dalam diagram SVG untuk membuka penjelasan resmi fungsinya pada Kartu Info Simbol.',
          'Geser Slider HP (0–100) untuk menguji bagaimana simbol Decision (Belah Ketupat) memisahkan kondisi TRUE dan FALSE.',
          'Tekan Langkah Berikutnya untuk menelusuri alur mulai dari Terminator MULAI hingga SELESAI.',
        ],
        example:
          'Saat hp = 40 (< 50), jalur aktif melintasi cabang kiri YA → status = "KRITIS". Saat hp = 50 atau lebih, jalur berpindah ke cabang kanan TIDAK → status = "AMAN".',
        embedFlowchartSimulator: true,
      },
    ],
    referenceTitle: 'Ringkasan Cepat 4 Pilar & 5 Simbol Flowchart (Stage 1)',
    referenceHeaders: ['Simbol / Pilar', 'Bentuk / Prinsip', 'Contoh Pemakaian'],
    referenceRows: [
      { label: 'Dekomposisi', meaning: 'Pecah masalah besar → kecil', note: 'Membagi panitia pentas seni per divisi' },
      { label: 'Abstraksi', meaning: 'Ambil inti, buang detail', note: 'Peta KRL hanya memuat rute & stasiun' },
      { label: 'Terminator', meaning: 'Kapsul / Oval', note: 'Mulai (Start) & Selesai (End)' },
      { label: 'Input/output', meaning: 'Jajar Genjang', note: 'Baca nilai HP / Tampilkan status' },
      { label: 'Process', meaning: 'Persegi Panjang', note: 'Pengolahan data / status = "KRITIS"' },
      { label: 'Decision', meaning: 'Belah Ketupat (Diamond)', note: 'Apakah HP < 50? (YA / TIDAK)' },
    ],
    quickChecks: [
      {
        question: 'Peta KRL hanya menampilkan nama stasiun & garis rute tanpa gambar gedung. Ini contoh pilar apa?',
        answer: 'Abstraksi (Abstraction)',
        explanation:
          'Abstraksi menyaring informasi penting yang relevan dan mengabaikan detail yang tidak dibutuhkan.',
      },
      {
        question: 'Simbol flowchart berbentuk Belah Ketupat (Diamond) digunakan untuk apa?',
        answer: 'Decision (Keputusan / Percabangan)',
        explanation:
          'Belah ketupat menguji syarat logika yang bercabang menjadi jalur YA (True) atau TIDAK (False), seperti "HP < 50 ?".',
      },
      {
        question: 'Simbol apa yang digunakan untuk membaca input nilai HP atau menampilkan output status?',
        answer: 'Jajar Genjang (Parallelogram — Input/Output)',
        explanation:
          'Jajar Genjang selalu mewakili aktivitas memasukkan data (input) atau menampilkan hasil (output).',
      },
    ],
    chestTips: [
      'Stage 1 memuat 12 Chest fokus (Level Dasar) — materi terkunci saat bermain, jadi kuasai 4 Pilar & 5 Simbol Flowchart dulu!',
      'Soal chest berlangsung secara LIVE tanpa pause: bersihkan dulu monster di sekitar peti agar kamu bisa membaca soal dengan aman.',
      'Buka minimal 5 dari 12 Chest untuk mematahkan Segel Boss & kumpulkan Upgrade Core senjata sebelum melawan Boss penjaga Mulut Goa!',
    ],
  },

  stage_2: {
    stageKey: 'stage_2',
    stageNumber: 2,
    stageTitle: 'Stage 2 — Terowongan Bawah Tanah (-450 m)',
    subjectTopic: 'Berpikir Komputasional (Bagian 2)',
    chestMission:
      '17 Chest Soal Live · Level Menengah · Upgrade Core & 50% peluang Nano-Vial (maks. 10) · Wajib buka 10–15 Chest acak untuk memunculkan Boss',
    bossNote:
      '1 Boss Acak Bawah Tanah (drop senjata baru!) · Materi terkunci selama di dalam arena',
    intro:
      'Melanjutkan Berpikir Komputasional ke Bagian 2 (Stage 2): kini kamu akan menelusuri cara kerja program secara mendalam lewat Tiga Struktur Kendali Dasar (Sekuensial, Percabangan, Perulangan), membaca Trace Table, dan menerapkan algoritma pengurutan Bubble Sort.',
    introSecondary:
      'Di Terowongan Bawah Tanah tersedia 17 Chest (Live Arena — bersihkan mob sekitar dulu). Buka minimal 10–15 chest acak untuk memunculkan Boss. Pastikan kamu bisa melakukan tracing kode & 1 pass Bubble Sort sebelum turun!',
    topics: [
      {
        title: '1. Tiga Struktur Kendali Dasar Algoritma',
        summary:
          'Seluruh program komputer—mulai dari kalkulator sederhana hingga game modern—hanya dibangun dari kombinasi tiga struktur kendali dasar berikut: Sekuensial (Sequence), Percabangan (Selection / Branching), dan Perulangan (Iteration / Looping).',
        keyPoints: [
          'Sekuensial (Sequence): instruksi dijalankan satu per satu secara berurutan dari atas ke bawah tanpa melompati langkah.',
          'Percabangan (Selection / Branching): memilih jalur eksekusi berdasarkan syarat Benar (True) atau Salah (False).',
          'Perulangan (Iteration / Looping): menjalankan blok instruksi yang sama secara berulang selama syarat masih terpenuhi.',
          'Trace Table (Tabel Penelusuran) dipakai untuk melacak perubahan nilai variabel di setiap iterasi agar tidak salah hitung.',
        ],
        example:
          'total = 0; ULANGI i = 1 sampai 4: total = total + i → hasil akhir total = 10 (0+1+2+3+4).',
        controlStructures: [
          {
            number: '1',
            title: 'Sekuensial (Sequence)',
            description:
              'Instruksi dijalankan satu per satu secara berurutan dari baris pertama hingga baris terakhir tanpa melompati langkah.',
            exampleLine:
              'Contoh: (1) Ambil nilai panjang, (2) Ambil nilai lebar, (3) Hitung luas = panjang * lebar, (4) Tampilkan luas.',
          },
          {
            number: '2',
            title: 'Percabangan (Selection / Branching)',
            description:
              'Program memilih satu jalur eksekusi berdasarkan syarat kondisi tertentu (bernilai Benar/True atau Salah/False).',
            code: `hp = 40
IF hp < 50 THEN
    status = "KRITIS"
ELSE
    status = "AMAN"
END IF`,
            traceSteps: [
              'Langkah 1: Variabel hp diisi nilai 40.',
              'Langkah 2: Program menguji syarat apakah 40 kurang dari 50. Hasilnya Benar (True).',
              'Langkah 3: Karena syarat terpenuhi, program menjalankan blok THEN dan mengabaikan blok ELSE.',
              'Hasil Akhir: status bernilai "KRITIS".',
            ],
          },
          {
            number: '3',
            title: 'Perulangan (Iteration / Looping)',
            description:
              'Program menjalankan blok instruksi yang sama secara berulang-ulang selama kondisi perulangan masih terpenuhi, sehingga menghemat penulisan kode.',
            code: `total = 0
ULANGI untuk i = 1 sampai 4:
    total = total + i
AKHIR ULANGI`,
            traceTable: {
              headers: ['Putaran (Iterasi)', 'Nilai i', 'Perhitungan (total + i)', 'Nilai total Baru'],
              rows: [
                ['Awal', '—', '—', '0'],
                ['ke-1', '1', '0 + 1', '1'],
                ['ke-2', '2', '1 + 2', '3'],
                ['ke-3', '3', '3 + 3', '6'],
                ['ke-4', '4', '6 + 4', '10'],
              ],
              conclusion:
                'Setelah i mencapai batas akhir 4, perulangan berhenti dan nilai akhir total adalah 10.',
            },
          },
        ],
      },
      {
        title: '2. Penerapan Algoritma: Pengurutan Data (Bubble Sort)',
        summary:
          'Salah satu penerapan klasik berpikir komputasional adalah pengurutan data (sorting). Bubble Sort bekerja dengan cara membandingkan dua elemen yang bersebelahan secara berulang dan menukarnya jika urutannya salah. Pada pengurutan naik (ascending), nilai terbesar akan perlahan "mengapung" ke posisi paling kanan pada akhir setiap putaran (pass).',
        keyPoints: [
          'Bubble Sort selalu membandingkan pasangan elemen yang bersebelahan: (indeks 0 & 1), (indeks 1 & 2), (indeks 2 & 3), dst.',
          'Jika urutan naik (ascending) dan elemen kiri > elemen kanan, maka kedua elemen ditukar (swap).',
          'Di akhir Pass 1, elemen terbesar pasti sudah terkunci di posisi paling kanan daftar.',
          'Proses diulang pada Pass 2 dan Pass 3 hingga seluruh elemen terurut sempurna dari kecil ke besar.',
        ],
        example:
          'Daftar awal [25, 10, 30, 5] setelah tepat 1 pass Bubble Sort (ascending) menjadi [10, 25, 5, 30], lalu berlanjut hingga [5, 10, 25, 30].',
        sortWalkthrough: {
          introLabel: 'Contoh Penelusuran 1 Pass pada Daftar [25, 10, 30, 5] (Urutan Naik):',
          initialArray: [25, 10, 30, 5],
          steps: [
            {
              stepTitle: 'Bandingkan indeks 0 dan 1 (25 dan 10)',
              explanation: 'Karena 25 lebih besar dari 10, keduanya ditukar.',
              swapped: true,
              resultArray: [10, 25, 30, 5],
            },
            {
              stepTitle: 'Bandingkan indeks 1 dan 2 (25 dan 30)',
              explanation: 'Karena 25 lebih kecil dari 30, posisi tetap.',
              swapped: false,
              resultArray: [10, 25, 30, 5],
            },
            {
              stepTitle: 'Bandingkan indeks 2 dan 3 (30 dan 5)',
              explanation: 'Karena 30 lebih besar dari 5, keduanya ditukar.',
              swapped: true,
              resultArray: [10, 25, 5, 30],
            },
          ],
          conclusion:
            'Kesimpulan Pass 1: Setelah tepat 1 pass selesai, susunan akhir adalah [10, 25, 5, 30], di mana elemen terbesar (30) sudah terkunci di ujung paling kanan. Proses yang sama akan diulang pada Pass 2 dan Pass 3 hingga seluruh data terurut menjadi [5, 10, 25, 30].',
          finalSorted: [5, 10, 25, 30],
        },
      },
      {
        title: '3. Simulasi Interaktif: Tracing Keputusan & Variabel',
        summary:
          'Latih kemampuan penelusuran (tracing) percabanganmu sebelum menghadapi 17 Chest Menengah di Stage 2. Ubah nilai HP dan amati Live Variable Panel di setiap langkah eksekusi.',
        keyPoints: [
          'Geser Slider HP ke nilai batas (misal 49, 50, 51) untuk menguji perbedaan syarat hp < 50 secara presisi.',
          'Gunakan tombol Langkah Sebelumnya, Langkah Berikutnya, dan Reset untuk mengecek nilai variabel hp dan status.',
          'Pastikan kamu bisa menebak hasil sebelum menekan tombol langkah berikutnya!',
        ],
        example:
          'Batas kritis adalah hp < 50: pada hp = 49 hasilnya TRUE ("KRITIS"), sedangkan tepat di hp = 50 hasilnya FALSE ("AMAN").',
        embedFlowchartSimulator: true,
      },
    ],
    referenceTitle: 'Ringkasan Cepat Struktur Kendali, Trace Table & Bubble Sort (Stage 2)',
    referenceHeaders: ['Konsep', 'Prinsip Kerja', 'Hasil / Contoh Kunci'],
    referenceRows: [
      { label: 'Sekuensial', meaning: 'Urut dari atas ke bawah', note: 'Input p, Input l, luas = p * l, Output' },
      { label: 'Percabangan', meaning: 'Pilih cabang True / False', note: 'hp = 40 < 50 → status = "KRITIS"' },
      { label: 'Perulangan', meaning: 'Ulang blok selama syarat benar', note: 'i = 1..4 → total = 0+1+2+3+4 = 10' },
      { label: 'Trace Table', meaning: 'Catat variabel tiap iterasi', note: 'Mencegah salah hitung saat looping' },
      { label: 'Bubble Sort (Pass 1)', meaning: 'Tukar elemen bersebelahan jika kiri > kanan', note: '[25,10,30,5] → [10,25,5,30]' },
      { label: 'Bubble Sort (Akhir)', meaning: 'Nilai terbesar mengapung ke kanan tiap pass', note: 'Hasil akhir ascending: [5,10,25,30]' },
    ],
    quickChecks: [
      {
        question: 'Pada perulangan total = 0; ULANGI i = 1 sampai 4: total = total + i, berapa nilai akhir total?',
        answer: '10',
        explanation:
          'Trace Table: awal 0 → i=1 jadi 1 → i=2 jadi 3 → i=3 jadi 6 → i=4 jadi 10.',
      },
      {
        question: 'Setelah tepat 1 pass Bubble Sort (urutan naik) pada [25, 10, 30, 5], susunan daftar menjadi...',
        answer: '[10, 25, 5, 30]',
        explanation:
          '25 & 10 ditukar ([10,25,30,5]), 25 & 30 tetap, lalu 30 & 5 ditukar ([10,25,5,30]) sehingga nilai terbesar 30 terkunci di paling kanan.',
      },
      {
        question: 'Jika hp = 50 pada kondisi IF hp < 50 THEN "KRITIS" ELSE "AMAN", apa nilai status?',
        answer: '"AMAN"',
        explanation:
          'Karena 50 tidak kurang dari 50 (50 < 50 bernilai False), maka program menjalankan cabang ELSE yaitu "AMAN".',
      },
    ],
    chestTips: [
      'Stage 2 memuat 17 Chest soal (Live Arena) dan membutuhkan 10–15 Chest acak untuk memunculkan Boss!',
      'HP & Energy melanjutkan dari Stage 1: tiap chest memberi Upgrade Core & 50% peluang +1 Nano-Vial (kapasitas maks. 10).',
      'Jika melawan Boss Blocker (Aegis Warden), serang dari belakang saat tameng depannya aktif agar masuk Flank Crit 1.25x!',
    ],
  },

  stage_3: {
    stageKey: 'stage_3',
    stageNumber: 3,
    stageTitle: 'Stage 3 — Gua Kristal Abyssal (-1.100 m)',
    subjectTopic: 'Gerbang Logika & Aljabar Boolean (Bagian 1)',
    chestMission:
      '18 Chest Soal Live · Level Lanjutan · Upgrade Core & 50% peluang Nano-Vial (maks. 10) · Wajib buka 10–15 Chest acak untuk memunculkan Boss',
    bossNote:
      '1 Boss Acak Gua Dalam (drop senjata baru!) · Materi terkunci selama di dalam arena',
    intro:
      'Semua keputusan di dalam prosesor komputer dibangun dari nilai logika 1 (True) dan 0 (False). Kuasai tabel kebenaran 7 gerbang logika, Hukum De Morgan, dan Half Adder di Lobi sebelum turun ke Gua Kristal Abyssal Stage 3.',
    introSecondary:
      'Stage 3 adalah tantangan Lanjutan dengan 18 Chest (Live Arena — bersihkan mob dulu; buka 10–15 chest acak untuk memunculkan Boss). Bagian 2 dari Gerbang Logika akan berlanjut di Stage 4 (Coming Soon).',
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
          'Pintu brankas hanya terbuka jika kunci A DAN kode B benar → ini adalah logika AND.',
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
          'Prioritas operator: Kurung () → NOT → AND → OR.',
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
        explanation:
          'Negasi masuk ke masing-masing variabel dan operator OR berubah menjadi AND.',
      },
      {
        question: 'Pada rangkaian Half Adder, gerbang apa yang menghasilkan bit Sum?',
        answer: 'Gerbang XOR',
        explanation: 'Sum = A XOR B, sedangkan bit simpanan (Carry) menggunakan gerbang AND.',
      },
    ],
    chestTips: [
      'Stage 3 memuat 17 Chest (Level Lanjutan) dan membutuhkan minimal 7 Chest untuk mematahkan Segel Boss!',
      'Musuh Stage 3 paling padat—bersihkan dulu area sekitar chest sebelum membuka soal live agar aman.',
      'Kumpulkan Upgrade Core untuk meningkatkan senjata hasil drop Boss dari Stage 1–2 sebelum menghadapi Boss Terbang!',
    ],
  },

  stage_4: {
    stageKey: 'stage_4',
    stageNumber: 4,
    stageTitle: 'Stage 4 — Aqueduct Mana Beku (-1.750 m)',
    subjectTopic: 'Kecerdasan Artifisial (AI), Prompt & Cek Fakta',
    chestMission:
      '18 Chest Soal Live · Materi AI SMA · Upgrade Core & 50% peluang Nano-Vial (maks. 10) · Wajib buka 10–15 Chest acak untuk memunculkan Boss',
    bossNote:
      '1 Boss Acak Penjaga Saluran Mana Beku (drop senjata baru!) · Materi terkunci selama di dalam arena',
    intro:
      'Kecerdasan Artifisial (AI) bukan "otak ajaib" yang benar-benar sadar seperti manusia, melainkan program pintar yang belajar mengenali pola dari data. Di Stage 4 ini, kamu akan memahami cara kerja AI dan LLM dengan bahasa sederhana dan contoh sehari-hari, belajar merakit prompt yang tepat, sampai mendeteksi halusinasi AI sebelum dipakai untuk tugas sekolah.',
    introSecondary:
      'Stage 4 memuat 18 Chest soal kasus nyata seputar AI (Live Arena — bersihkan monster sekitar peti terlebih dulu). Pelajari keempat bab dan coba Lab Interaktif AI di bawah sebelum terjun ke Aqueduct Mana Beku!',
    topics: [
      {
        title: '1. Cara Kerja AI, Machine Learning & LLM (Bahasa Mudah)',
        summary:
          'Bayangkan kamu belajar membedakan buah mangga matang dan mentah dengan melihat ratusan contohnya — itulah cara kerja Machine Learning! AI chat modern (Large Language Model / LLM) bekerja seperti fitur saran kata (autocomplete) di keyboard HP, hanya saja dilatih dari miliaran teks sehingga bisa menebak kata berikutnya dengan sangat lancar.',
        keyPoints: [
          'AI adalah payung besarnya; Machine Learning (ML) adalah cabang AI yang belajar pola dari data tanpa ditulis aturan manual satu per satu.',
          'Tiga cara belajar ML: Supervised (belajar pakai kunci jawaban, misal filter spam Gmail), Unsupervised (mengelompokkan sendiri, misal rekomendasi FYP TikTok), dan Reinforcement Learning (belajar lewat hadiah/hukuman, misal bot game).',
          'LLM memecah kalimat menjadi potongan kecil bernama Token (Tokenization) lalu memprediksi token berikutnya secara probabilistik, bukan "mengerti" makna seperti manusia.',
          'Context Window ibarat "ingatan jangka pendek" AI dalam satu obrolan; jika chat terlalu panjang, bagian paling awal bisa mulai terlupakan.',
        ],
        example:
          'Saat kamu mengetik "Selamat pagi, apa..." di HP lalu muncul saran "kabar?", itulah analogi sederhana prediksi token pada LLM.',
        subConcepts: [
          {
            code: 'A',
            title: 'Supervised Learning (Belajar dengan Kunci Jawaban)',
            definition:
              'Komputer dilatih memakai data yang sudah diberi label benar oleh manusia, supaya bisa menebak data baru dengan pola serupa.',
            whyImportant:
              'Cocok saat kita sudah tahu kategori jawabannya dan ingin komputer menyortir data baru secara otomatis.',
            dailyExample:
              'Filter Spam di Gmail: jutaan email sudah ditandai "Spam" atau "Bukan Spam", sehingga Gmail otomatis memisahkan email penipuan ke folder Spam.',
            gameExample:
              'Sistem moderasi chat game yang belajar mengenali pesan kasar dari ribuan contoh laporan pemain sebelumnya.',
          },
          {
            code: 'B',
            title: 'Unsupervised Learning (Mengelompokkan Pola Sendiri)',
            definition:
              'Komputer diberi data mentah tanpa label, lalu mencari sendiri kemiripan atau kelompok (clustering) di dalamnya.',
            whyImportant:
              'Berguna untuk menemukan pola tersembunyi pada jutaan data pengguna yang mustahil dikelompokkan manual.',
            dailyExample:
              'Rekomendasi FYP TikTok, YouTube, atau Spotify yang mengelompokkan penonton dengan selera tontonan yang mirip.',
            gameExample:
              'Mengelompokkan gaya bermain pemain (agresif, bertahan, atau penjelajah) dari catatan data permainan.',
          },
          {
            code: 'C',
            title: 'Reinforcement Learning (Belajar dari Coba-Coba)',
            definition:
              'Agen AI belajar lewat percobaan: tindakan benar diberi skor hadiah (reward), tindakan salah diberi penalti sampai menemukan strategi terbaik.',
            whyImportant:
              'Sangat ampuh untuk masalah bertahap yang membutuhkan strategi jangka panjang.',
            dailyExample:
              'Robot penyedot debu pintar yang belajar rute terbaik mengelilingi meja kursi tanpa menabrak tembok.',
            gameExample:
              'Bot AI catur atau karakter musuh yang makin pintar menghindari jebakan setelah berlatih jutaan ronde.',
          },
          {
            code: 'D',
            title: 'Tokenization, Context Window & Temperature',
            definition:
              'LLM memotong teks jadi Token, mengingat obrolan sebatas Context Window, dan mengatur variasi kata memakai tombol kreativitas bernama Temperature.',
            whyImportant:
              'Mengetahui tiga konsep ini menjelaskan kenapa chat kepanjangan bisa "lupa" dan kenapa hasil AI bisa berubah-ubah.',
            extraLabel: 'Analogi Cepat Temperature',
            extraText:
              'Temperature rendah (0.0–0.3) = jawaban fokus & stabil untuk belajar/fakta. Temperature tinggi (0.7–1.0) = jawaban kreatif untuk cerita/puisi, tapi lebih gampang mengarang.',
            dailyExample:
              'Memakai Temperature rendah saat merangkum materi Biologi, tetapi Temperature lebih tinggi saat mencari ide judul poster pentas seni.',
            gameExample:
              'Seperti pengaturan tingkat acak loot: angka rendah hasilnya stabil, angka tinggi hasilnya penuh kejutan.',
          },
        ],
      },
      {
        title: '2. Merakit Prompt yang Bagus (Rumus R-C-T-C-F & Teknik Prompt)',
        summary:
          'Prompt adalah perintah yang kamu ketik ke AI. Ibarat memesan makanan di kantin: jika kamu cuma bilang "Bu, pesan makan", ibu kantin pasti bingung. Tetapi jika kamu bilang "Bu, nasi goreng tidak pedas, telur dadar, dibungkus", hasilnya langsung pas! Di dunia AI, rumus jelasnya adalah R-C-T-C-F.',
        keyPoints: [
          'Rumus R-C-T-C-F: Role (Peran), Context (Situasi), Task (Tugas Spesifik), Constraints (Batasan), dan Format (Bentuk hasil seperti tabel/poin).',
          'Zero-Shot Prompting: langsung memberi perintah tanpa contoh. Cocok untuk tugas ringan dan umum.',
          'Few-Shot Prompting: memberi 2–3 contoh pasangan input-output agar AI meniru gaya, format, atau pola yang kamu inginkan.',
          'Chain-of-Thought (CoT): meminta AI "jelaskan langkah demi langkah" supaya jauh lebih teliti saat mengerjakan soal logika atau hitungan.',
        ],
        example:
          'Prompt Buruk: "Jelasin AI." vs Prompt Bagus: "Berperanlah sebagai guru Informatika (R). Untuk siswa kelas 10 (C), jelaskan beda AI dan ML (T) maksimal 100 kata dengan bahasa santai (C) dalam bentuk tabel 2 kolom (F)."',
        symbolTable: {
          caption: 'Perbandingan Teknik Prompt Sehari-hari untuk Pelajar:',
          headers: ['Teknik', 'Artinya', 'Kapan Dipakai?', 'Contoh Singkat'],
          rows: [
            {
              name: 'Zero-Shot',
              shape: 'Langsung perintah',
              role: 'Pertanyaan cepat tanpa perlu format khusus.',
              sample: '"Sebutkan 3 dampak sampah plastik."',
            },
            {
              name: 'Few-Shot',
              shape: 'Beri 2–3 contoh dulu',
              role: 'Ingin AI meniru pola atau gaya bahasa yang konsisten.',
              sample: '"Contoh: Senang -> Positif. Kecewa -> Negatif. Sekarang nilai: Lumayan bagus -> ..."',
            },
            {
              name: 'Chain-of-Thought',
              shape: 'Minta urut langkah',
              role: 'Soal matematika, logika, atau analisis sebab-akibat.',
              sample: '"Hitung langkah demi langkah sebelum menulis jawaban akhir."',
            },
            {
              name: 'Constraints',
              shape: 'Pagar batasan',
              role: 'Mencegah jawaban kepanjangan atau mengarang data.',
              sample: '"Maks. 5 poin; jika tidak yakin datanya, katakan tidak tahu."',
            },
          ],
        },
      },
      {
        title: '3. Halusinasi AI, Bias Data & Cek Fakta Metode SIFT',
        summary:
          'Pernah dengar teman yang bercerita dengan sangat percaya diri padahal ceritanya mengarang? AI juga bisa begitu! Kondisi ketika AI mengarang fakta, judul buku, nomor pasal, atau angka statistik dengan bahasa meyakinkan disebut AI Hallucination. Selain itu, AI juga bisa mewarisi prasangka (Algorithmic Bias) dari data latihnya.',
        keyPoints: [
          'AI Hallucination terjadi karena LLM menebak kata yang terdengar cocok, bukan memeriksa kebenaran fakta di dunia nyata.',
          'Contoh halusinasi klasik di sekolah: AI membuat judul buku, nama profesor, nomor halaman, atau nomor pasal undang-undang fiktif untuk daftar pustaka.',
          'Algorithmic Bias muncul jika data latih AI tidak seimbang — misalnya AI rekrutmen kerja yang meremehkan kelompok tertentu karena data masa lalu timpang.',
          'Selalu cek jawaban penting dengan SIFT: Stop (berhenti dulu), Investigate (cek sumbernya), Find better coverage (bandingkan sumber resmi), Trace claims (lacak kutipan aslinya).',
        ],
        example:
          'AI menulis "Menurut buku Sejarah Nusantara Modern hal. 214..." -> jangan langsung disalin! Cek dulu di Perpusnas/Google Scholar (SIFT).',
      },
      {
        title: '4. Lab Interaktif: Rakit Prompt & Detektif Halusinasi AI',
        summary:
          'Sekarang giliranmu bereksperimen langsung! Di Mode 1, nyalakan komponen R-C-T-C-F dan geser slider Temperature untuk melihat perubahan output AI. Di Mode 2, jadilah detektif cek fakta dan temukan kalimat halusinasi AI dalam 3 kasus tugas sekolah.',
        keyPoints: [
          'Coba bedakan hasil prompt kosong ("Jelaskan sampah plastik") dengan prompt lengkap R-C-T-C-F + Chain-of-Thought.',
          'Amati efek menggeser Temperature dari 0.2 (fokus & stabil) ke 0.9 (kreatif tapi berisiko melebar).',
          'Selesaikan ketiga kasus Detektif Halusinasi agar matamu terlatih menangkap sitasi fiktif, statistik karangan, dan pasal palsu.',
        ],
        example:
          'Gunakan Temperature 0.1–0.3 untuk rangkuman pelajaran & hitungan, lalu selalu verifikasi angka/kutipan memakai metode SIFT.',
        embedAiLab: true,
      },
    ],
    referenceTitle: 'Ringkasan Cepat Istilah AI, Prompt & Cek Fakta (Stage 4)',
    referenceHeaders: ['Istilah', 'Arti Mudah', 'Contoh Sehari-hari'],
    referenceRows: [
      { label: 'Machine Learning', meaning: 'Program belajar pola dari data', note: 'Filter spam Gmail & rekomendasi FYP' },
      { label: 'Tokenization', meaning: 'Memecah kalimat jadi potongan kata', note: 'Cara LLM membaca & menebak kata berikutnya' },
      { label: 'Context Window', meaning: 'Batas ingatan dalam 1 sesi chat', note: 'Chat kepanjangan bikin instruksi awal lupa' },
      { label: 'Temperature', meaning: 'Pengatur stabil vs kreatif (0.0–1.0)', note: '0.2 untuk fakta/hitung; 0.8 untuk cerita' },
      { label: 'R-C-T-C-F', meaning: 'Role, Context, Task, Constraints, Format', note: 'Rumus prompt jelas seperti pesan makanan rinci' },
      { label: 'AI Hallucination', meaning: 'AI mengarang info dengan percaya diri', note: 'Judul buku / nomor pasal fiktif di makalah' },
      { label: 'Metode SIFT', meaning: 'Stop, Investigate, Find, Trace', note: 'Wajib dipakai sebelum salin data AI ke tugas' },
    ],
    quickChecks: [
      {
        question: 'Kenapa AI chat bisa mengarang judul buku atau nomor pasal yang tidak pernah ada?',
        answer: 'AI Hallucination (Halusinasi AI)',
        explanation:
          'LLM bekerja memprediksi rangkaian kata yang paling mungkin terdengar meyakinkan, bukan memverifikasi kenyataan di dunia nyata.',
      },
      {
        question: 'Agar jawaban AI saat menghitung soal cerita lebih teliti, teknik prompt apa yang paling cocok?',
        answer: 'Chain-of-Thought (CoT — minta jelaskan langkah demi langkah)',
        explanation:
          'Meminta AI menguraikan langkah berpikir secara bertahap mengurangi kesalahan lompat kesimpulan.',
      },
      {
        question: 'Jika ingin merangkum materi ujian supaya akurat dan tidak melebar, sebaiknya Temperature diatur rendah atau tinggi?',
        answer: 'Rendah (sekitar 0.0 – 0.3)',
        explanation:
          'Temperature rendah membuat AI memilih kata paling pasti dan konsisten, sehingga risiko mengarang lebih kecil.',
      },
    ],
    chestTips: [
      'Stage 4 berisi 18 Chest soal kasus AI sehari-hari (Live Arena — bersihkan monster sekitar chest lebih dulu).',
      'Buka 10–15 Chest acak untuk memunculkan Boss penjaga Aqueduct Mana Beku dan raih drop senjata baru!',
      'Ingat 3 kunci utama: bedakan Supervised/Unsupervised/RL, hafal rumus prompt R-C-T-C-F, dan kuasai cek fakta SIFT!',
    ],
  },

  stage_5: {
    stageKey: 'stage_5',
    stageNumber: 5,
    stageTitle: 'Stage 5 — Bengkel Ekstraksi Core Lama (-2.350 m)',
    subjectTopic: 'Keamanan Siber (Cyber Security), Privasi & Etika Digital',
    chestMission:
      '18 Chest Soal Live · Materi Cyber Security SMA · Upgrade Core & 50% peluang Nano-Vial (maks. 10) · Wajib buka 10–15 Chest acak untuk memunculkan Boss',
    bossNote:
      '1 Boss Final Penjaga Bengkel Core Lama · Materi terkunci selama di dalam arena',
    intro:
      'Setiap hari kamu memakai HP untuk chat, belajar, main game, dan media sosial. Keamanan Siber (Cyber Security) adalah cara melindungi akun, data pribadi, dan kenyamananmu di dunia digital — ibarat mengunci pintu rumah, tidak membuka pintu untuk orang asing yang mengaku kurir, dan menjaga barang berharga. Di Stage 5 ini, kamu akan menguasai cara membuat password super kuat, memasang 2FA, membongkar penipuan phishing, serta melindungi privasi dan menghadapi cyberbullying.',
    introSecondary:
      'Stage 5 adalah puncak ekspedisi dengan 18 Chest kasus Cyber Security sehari-hari. Coba langsung Lab Ukur Password & Detektif Phishing di Bab 4 sebelum turun ke Bengkel Ekstraksi Core Lama!',
    topics: [
      {
        title: '1. Password Super Kuat (Passphrase & Entropi), Hashing & 2FA',
        summary:
          'Banyak akun media sosial atau game diretas bukan karena peretas memakai sihir, melainkan karena pemiliknya memakai password pendek seperti "123456" atau nama + tanggal lahir, lalu memakainya sama di semua aplikasi! Kunci pertahanan pertama adalah Passphrase panjang, penyimpanan aman (Hashing + Salt), dan gembok lapis kedua bernama 2FA.',
        keyPoints: [
          'Passphrase (gabungan 4 kata acak + angka + simbol, misal "Kucing!Biru-Makan9Nanas") jauh lebih kuat sekaligus lebih mudah diingat daripada sandi pendek.',
          'Kekuatan password diukur dari Entropi: H = L × log₂(N), di mana L = panjang karakter dan N = jumlah variasi karakter (huruf kecil 26, kapital 26, angka 10, simbol 32).',
          'Website aman tidak pernah menyimpan password aslimu dalam teks biasa, melainkan mengacaknya satu arah memakai Hashing + Salt (garam acak) agar kebocoran database sulit dibongkar.',
          '2FA / MFA menggabungkan minimal 2 faktor (sesuatu yang kamu tahu = password + sesuatu yang kamu miliki = HP/Authenticator App/Passkey). Authenticator (TOTP) & Passkey jauh lebih aman daripada SMS OTP.',
        ],
        example:
          'Panjang 6 angka ("123456") ditebak komputer < 1 detik, sedangkan passphrase 20+ karakter acak butuh jutaan tahun — ditambah 2FA membuat pencuri password tetap gagal masuk!',
        subConcepts: [
          {
            code: 'A',
            title: 'Passphrase & Rumus Entropi (H = L × log₂ N)',
            definition:
              'Semakin panjang sandi (L) dan semakin beragam jenis karakternya (N), semakin besar jumlah kombinasi yang harus ditebak mesin peretas (Brute Force).',
            whyImportant:
              'Menambah panjang karakter meningkatkan keamanan berkali-kali lipat lebih cepat dibanding sandi pendek yang cuma diganti "@" atau "0".',
            dailyExample:
              'Memakai "Sepeda!Hijau-Minum7Es" yang mudah dibayangkan di kepala, bukan "budi2009" yang langsung ketebak dari bio Instagram.',
            gameExample:
              'Seperti pintu brankas dengan 20 roda angka acak dibanding gembok koper 3 angka.',
          },
          {
            code: 'B',
            title: 'Password Manager & Bahaya Credential Stuffing',
            definition:
              'Credential Stuffing adalah serangan ketika peretas mencoba password yang bocor dari satu situs untuk masuk ke akun email, game, atau bank milikmu yang lain.',
            whyImportant:
              'Satu akun game kecil yang bocor bisa membahayakan akun email utamamu jika password-nya sama.',
            dailyExample:
              'Pakai password unik berbeda di tiap akun, dan simpan di Password Manager terpercaya (seperti Bitwarden atau pengelola sandi bawaan perangkat).',
            gameExample:
              'Jangan pakai satu kunci yang sama untuk pintu rumah, loker sekolah, dan brankas utama.',
          },
          {
            code: 'C',
            title: 'Hashing + Salt (Cara Server Menyimpan Sandi)',
            definition:
              'Hashing mengubah password menjadi kode acak satu arah yang tidak bisa dikembalikan ke teks asli; Salt adalah kode acak unik tiap user agar dua sandi sama punya hasil hash berbeda.',
            whyImportant:
              'Melindungi pengguna dari tabel tebakan siap pakai (Rainbow Table) saat database sebuah situs dibobol.',
            dailyExample:
              'Itulah alasan layanan aman tidak pernah bisa "mengirimkan kembali password lamamu" saat lupa sandi — mereka hanya menyediakan tombol Reset Password.',
            gameExample:
              'Seperti mesin penghancur kertas satu arah: mudah memeriksa sidik jari kertasnya cocok, mustahil menyusun ulang teks aslinya.',
          },
          {
            code: 'D',
            title: '2FA / MFA: SMS OTP vs Authenticator (TOTP) vs Passkey',
            definition:
              'Verifikasi 2 langkah menuntut bukti tambahan selain password, sehingga pencuri yang tahu password-mu tetap mentok di depan pintu.',
            whyImportant:
              'SMS OTP masih berisiko dibajak lewat penipuan kartu SIM (SIM Swapping), sedangkan Authenticator App (TOTP) dan Passkey (FIDO2) jauh lebih kebal.',
            extraLabel: 'Aturan Emas OTP',
            extraText:
              'KODE OTP ITU RAHASIA! Bank, kurir, panitia beasiswa, atau admin game resmi TIDAK PERNAH meminta kode OTP lewat telepon atau chat.',
            dailyExample:
              'Saat login di komputer lab sekolah, selain mengetik password, kamu memasukkan 6 digit kode dari Google Authenticator atau sidik jari Passkey di HP.',
            gameExample:
              'Gembok ganda: kunci fisik + scan sidik jari untuk membuka ruang utama.',
          },
        ],
      },
      {
        title: '2. Membongkar Phishing, Social Engineering & Mitos HTTPS',
        summary:
          'Penipu digital (Social Engineer) jarang membobol server raksasa — mereka jauh lebih sering "meretas emosi manusia": membuatmu panik ("Akunmu diblokir 10 menit lagi!"), tergiur ("Selamat menang HP gratis!"), atau penasaran ("Cek foto resi paket di file .apk ini!").',
        keyPoints: [
          'Variasi penipuan: Phishing (via email/web palsu), Smishing (via SMS/WhatsApp, misal jebakan file Resi.apk), Vishing (via telepon mengaku bank/polisi), dan Quishing (via QR Code palsu).',
          'Typosquatting: memakai nama domain mirip aslinya dengan salah ketik kecil, misalnya "g00gle-login.com" atau "bn1-hadiah.xyz".',
          'Cara cek domain asli: baca kata PALING KANAN tepat sebelum garis miring pertama "/". Pada "https://kemdikbud.klaim-hadiah.xyz/login", pemilik aslinya adalah "klaim-hadiah.xyz"!',
          'Ikon gembok HTTPS hanya berarti jalur internet terenkripsi — situs penipu juga bisa memasang HTTPS gratis! Jadi HTTPS bukan jaminan situs itu resmi.',
        ],
        example:
          'Ada pesan WA kurir mengirim "Undangan_Nikah.apk" atau "Resi_Paket.apk" -> JANGAN DIKLIK! File gambar itu .jpg/.png, sedangkan .apk adalah aplikasi Android yang bisa mencuri SMS OTP!',
        symbolTable: {
          caption: '4 Modus Social Engineering Paling Sering Menyasar Pelajar & Keluarga:',
          headers: ['Modus', 'Medianya', 'Ciri Bahaya Utama', 'Cara Aman'],
          rows: [
            {
              name: 'Phishing',
              shape: 'Email / Web Tiruan',
              role: 'Link domain aneh meminta login password & OTP dengan ancaman akun hangus.',
              sample: 'Cek domain sebelum "/", buka situs resmi manual.',
            },
            {
              name: 'Smishing',
              shape: 'SMS / WhatsApp',
              role: 'Kirim file .apk berkedok foto resi kurir, surat tilang, atau undangan.',
              sample: 'Jangan install .apk dari chat; blokir & laporkan.',
            },
            {
              name: 'Vishing',
              shape: 'Telepon / Voice Call',
              role: 'Mengaku CS bank/kurir/polisi lalu mendesak sebutkan kode OTP.',
              sample: 'Tutup telepon, hubungi call center resmi sendiri.',
            },
            {
              name: 'Quishing',
              shape: 'QR Code Tempelan',
              role: 'Stiker QR palsu ditempel di atas QR pembayaran/formulir asli.',
              sample: 'Pratinjau alamat URL tujuan sebelum membuka/bayar.',
            },
          ],
        },
      },
      {
        title: '3. Jejak Digital, Privasi Data (UU PDP) & Anti-Cyberbullying',
        summary:
          'Setiap komentar, foto story, dan pencarian yang kamu lakukan di internet meninggalkan Jejak Digital yang bisa bertahan bertahun-tahun. Melindungi data pribadi bukan cuma soal takut di-hack, tapi juga melindungi masa depanmu, keluargamu, dan teman-temanmu dari doxxing maupun perundungan siber.',
        keyPoints: [
          'Jejak Digital Aktif = yang sengaja kamu unggah (postingan, komentar, foto). Jejak Digital Pasif = yang tercatat otomatis (alamat IP, riwayat lokasi, Tracking Cookies, Browser Fingerprinting).',
          'Data Pribadi (PII) seperti NIK, NISN, alamat rumah, foto kartu pelajar, dan lokasi real-time tidak boleh diumbar di media sosial publik. Foto mentah juga bisa menyimpan Metadata EXIF (koordinat GPS & tipe HP)!',
          'Prinsip Least Privilege: hanya berikan izin aplikasi yang masuk akal. Jika aplikasi kalkulator meminta izin Kontak dan GPS, langsung tolak!',
          'Di Indonesia, perlindungan data diatur oleh UU PDP No. 27 Tahun 2022. Jika mengalami Cyberbullying atau Doxxing, terapkan 4T: Tangkap layar bukti, Tidak membalas emosi, Tutup/blokir & laporkan, Tindak lanjut ke orang tua/guru BK.',
        ],
        example:
          'Memfoto tiket konser beserta barcode-nya lalu diunggah ke story publik bisa membuat orang lain menyalin barcode dan masuk memakai tiketmu!',
      },
      {
        title: '4. Lab Interaktif: Ukur Password, 2FA & Detektif Phishing',
        summary:
          'Uji langsung teorimu di simulator! Di Mode 1, ketik contoh sandi uji (bukan sandi pribadimu) untuk melihat rumus entropi H = L × log₂(N) dan bandingkan perlindungan 2FA. Di Mode 2, bedah 3 kasus nyata (Chat WA kurir .apk, Email Beasiswa ber-HTTPS, dan Story Privasi).',
        keyPoints: [
          'Bandingkan berapa cepat "123456" atau "budi2009" jebol dibanding passphrase 4 kata acak + simbol.',
          'Klik tiap jenis 2FA (Tanpa 2FA, SMS OTP, Authenticator TOTP, Passkey) untuk melihat perbedaannya saat menghadapi SIM Swapping dan situs phishing.',
          'Temukan seluruh tanda bahaya di 3 kasus Detektif Phishing & Privasi sebelum menghadapi Chest Stage 5!',
        ],
        example:
          'Passphrase panjang + Authenticator/Passkey + kebiasaan cek domain sebelum "/" sudah memblokir sebagian besar serangan siber harian.',
        embedCyberLab: true,
      },
    ],
    referenceTitle: 'Ringkasan Cepat Pertahanan Cyber Security & Privasi (Stage 5)',
    referenceHeaders: ['Konsep', 'Inti Aturan', 'Contoh Nyata'],
    referenceRows: [
      { label: 'Entropi Password', meaning: 'H = L × log₂(N)', note: 'Panjang >= 12 + variasi karakter (Passphrase)' },
      { label: 'Hashing + Salt', meaning: 'Acak satu arah + garam unik', note: 'Cara server aman menyimpan sandi pengguna' },
      { label: '2FA / Passkey', meaning: 'Gembok lapis kedua', note: 'Authenticator (TOTP) / Passkey > SMS OTP' },
      { label: 'Cek Domain URL', meaning: 'Baca paling kanan sebelum "/"', note: 'kemdikbud.hadiah.xyz -> milik hadiah.xyz!' },
      { label: 'Mitos HTTPS', meaning: 'Terenkripsi ≠ pasti resmi', note: 'Web penipu juga bisa pakai gembok HTTPS' },
      { label: 'Least Privilege', meaning: 'Beri izin aplikasi seperlunya', note: 'Tolak kalkulator yang minta Kontak & GPS' },
      { label: 'UU PDP & 4T', meaning: 'UU No. 27/2022 & Tangkap-Tidak-Tutup-Tindak', note: 'Lindungi PII, hindari doxxing & cyberbullying' },
    ],
    quickChecks: [
      {
        question: 'Pada alamat "https://beasiswa-sekolah.klaim-gratis.xyz/login", mana domain pemilik situs sebenarnya?',
        answer: 'klaim-gratis.xyz (bukan beasiswa-sekolah!)',
        explanation:
          'Domain asli selalu bagian paling kanan tepat sebelum tanda garis miring pertama "/". Kata di kirinya hanyalah subdomain pengecoh.',
      },
      {
        question: 'Kenapa Authenticator App (TOTP) atau Passkey lebih disarankan daripada OTP lewat SMS?',
        answer: 'Lebih aman dari serangan pembajakan kartu SIM (SIM Swapping) & penyadapan SMS',
        explanation:
          'Kode TOTP dibuat lokal di perangkatmu, dan Passkey bahkan otomatis menolak login di domain situs palsu.',
      },
      {
        question: 'Temanmu menerima pesan WA dari kurir asing berisi file "Resi_Paket.apk". Apa tindakan paling aman?',
        answer: 'Jangan klik atau install file .apk — blokir nomornya dan cek resi di aplikasi belanja resmi',
        explanation:
          'File .apk adalah installer aplikasi Android berbahaya (Smishing/Malware) yang bisa mencuri data dan SMS OTP.',
      },
    ],
    chestTips: [
      'Stage 5 memuat 18 Chest kasus Cyber Security sehari-hari — bersihkan monster sekitar chest dulu karena soal berjalan Live!',
      'Buka 10–15 Chest acak untuk memanggil Boss Final Bengkel Ekstraksi Core Lama dan menuntaskan seluruh 5 Stage Riftbound!',
      'Ingat 3 pegangan utama: Passphrase + 2FA, baca domain sebelum "/" (waspada .apk & HTTPS palsu), dan jaga PII/Metadata + aturan 4T!',
    ],
  },
};

export const STAGE_GUIDE_ORDER: readonly StageKey[] = [
  'stage_1',
  'stage_2',
  'stage_3',
  'stage_4',
  'stage_5',
];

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
    label: 'Komputasional · Bagian 1',
  },
  stage_2: {
    accentHex: '#0284C7',
    accentText: 'text-sky-700',
    accentBg: 'bg-sky-600',
    accentHoverBg: 'hover:bg-sky-700',
    accentSoftBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    progressBarBg: 'bg-sky-600',
    label: 'Komputasional · Bagian 2',
  },
  stage_3: {
    accentHex: '#6D28D9',
    accentText: 'text-violet-700',
    accentBg: 'bg-violet-600',
    accentHoverBg: 'hover:bg-violet-700',
    accentSoftBg: 'bg-violet-50',
    accentBorder: 'border-violet-200',
    progressBarBg: 'bg-violet-600',
    label: 'Gerbang Logika · Bagian 1',
  },
  stage_4: {
    accentHex: '#0891B2',
    accentText: 'text-cyan-700',
    accentBg: 'bg-cyan-700',
    accentHoverBg: 'hover:bg-cyan-800',
    accentSoftBg: 'bg-cyan-50',
    accentBorder: 'border-cyan-200',
    progressBarBg: 'bg-cyan-700',
    label: 'AI, Prompt & Cek Fakta',
  },
  stage_5: {
    accentHex: '#2563EB',
    accentText: 'text-blue-700',
    accentBg: 'bg-blue-700',
    accentHoverBg: 'hover:bg-blue-800',
    accentSoftBg: 'bg-blue-50',
    accentBorder: 'border-blue-200',
    progressBarBg: 'bg-blue-700',
    label: 'Cyber Security & Privasi',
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
      subtitle: `Bagian ${idx + 1} dari ${guide.topics.length} · ${guide.subjectTopic}`,
      lessonIndex: idx,
      topic,
    })),
    {
      id: `${guide.stageKey}_reference`,
      kind: 'reference',
      shortTitle: 'Tabel Ringkas',
      heading: guide.referenceTitle,
      subtitle: `Ringkasan Hafalan Sebelum Masuk Arena · Stage ${guide.stageNumber}`,
    },
    {
      id: `${guide.stageKey}_practice`,
      kind: 'practice',
      shortTitle: 'Uji Ingatan & Siap Main',
      heading: `Uji Ingatan & Kesiapan Masuk Stage ${guide.stageNumber}`,
      subtitle: 'Latihan 3 Soal Cepat — Materi Akan Dikunci Saat Bermain',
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
  if (mode === 'stage_4') return STAGE_STUDY_GUIDES.stage_4;
  if (mode === 'stage_5') return STAGE_STUDY_GUIDES.stage_5;
  return STAGE_STUDY_GUIDES.stage_1;
}
