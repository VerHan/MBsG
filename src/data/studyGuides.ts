// ============================================================
// RIFTBOUND: SLAYER CORPS — Per-Stage Study Guides (Panduan Materi)
// Stage 1: Overhauled 5-Part Berpikir Komputasional Curriculum
//          + Slayer Helm Terminal Interactive Flowchart Simulator
// Stage 2: Gerbang Logika & Aljabar Boolean
// Stage 3: Sistem Biner, Heksadesimal & Arsitektur Data
// Stage 4–9: Coming Soon Roadmap (synced with WORLD_STAGE_LORE)
// ============================================================

import type { StageKey } from '../types';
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
  return STAGE_STUDY_GUIDES.stage_1;
}
