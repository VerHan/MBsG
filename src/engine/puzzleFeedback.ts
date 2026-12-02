// ============================================================
// RIFTBOUND: SLAYER CORPS — Puzzle Feedback & Spoiler-Free Clues
// On wrong answers, NEVER reveal or highlight the correct option:
// show only a guiding clue so students still think & learn.
// ============================================================

import type { PuzzleQuestion } from '../types';

export type PuzzleOptionVisualState = 'idle' | 'correct' | 'wrong' | 'muted';

export interface PuzzleFeedbackView {
  mode: 'explanation' | 'clue';
  heading: string;
  body: string;
}

/**
 * Handcrafted, non-spoiling Indonesian clues for every question in puzzles.json.
 * None of these clues reveal the exact answer option text.
 */
export const PUZZLE_CLUES: Record<string, string> = {
  // Stage 1 — Berpikir Komputasional
  s1_01:
    "Ingat 4 pilar Berpikir Komputasional: cari istilah yang berarti mengurai masalah besar menjadi potongan-potongan kecil.",
  s1_02:
    "Bayangkan seperti membuat ringkasan atau sketsa sederhana: fokus pada inti masalah dan sisihkan detail yang tidak perlu.",
  s1_03:
    "Kata kuncinya ada pada mengamati kemiripan atau kebiasaan yang berulang agar bisa memprediksi langkah berikutnya.",
  s1_04:
    "Bayangkan resep masakan: berisi urutan langkah yang logis dan terstruktur dari awal sampai hasil akhir.",
  s1_05:
    "Bentuk belah ketupat memiliki dua cabang jalur keluar (Ya/Tidak) untuk menentukan arah alur berikutnya.",
  s1_06:
    "Istilah 'Terminator' berarti pembatas — letaknya selalu di titik paling awal dan paling akhir diagram alir.",
  s1_07:
    "Kesalahan pada program sering disebut 'bug'. Cari istilah untuk proses melacak dan memperbaiki kesalahan tersebut.",
  s1_08:
    "Bayangkan piring yang disusun ke atas: benda yang paling terakhir ditaruh harus diambil paling dulu.",
  s1_09:
    "Kata kuncinya adalah 'membagi dua' ruang pencarian — awalan bahasa Inggris untuk dua adalah 'bi-'.",
  s1_10:
    "Bayangkan orang yang mengantre di loket: siapa yang datang pertama, dialah yang dilayani lebih dulu.",
  s1_11:
    "Awalan 'pseudo-' berarti menyerupai — bentuk ini mirip kode pemrograman namun ditulis dengan bahasa manusia.",
  s1_12:
    "Persegi panjang dipakai untuk proses dan belah ketupat untuk keputusan; jajar genjang dipakai untuk arus data masuk dan keluar.",
  s1_13:
    "Kotak standar di tengah diagram alir ini selalu melambangkan aktivitas pengolahan data atau perhitungan variabel.",
  s1_14:
    "Hitung selisih antar angkanya: +4, +6, +8, +10. Lanjutkan pola penambahan selisih tersebut dari angka terakhir!",
  s1_15:
    "Perhatikan kata 'berulang selama kondisi terpenuhi' — struktur kendali ini identik dengan proses loop.",
  s1_16:
    "Pikirkan teknik saat sebuah fungsi memanggil dirinya sendiri secara bertingkat sampai syarat berhenti tercapai.",
  s1_17:
    "Berpikir Komputasional melatih cara berpikir logis untuk memecahkan masalah, bukan sekadar menghafal aturan bahasa pemrograman.",
  s1_18:
    "Bayangkan gelembung yang bergerak perlahan ke posisi tepat dengan terus bertukar tempat bersama elemen di sebelahnya.",
  s1_19:
    "Mulai dari x = 5, lalu tambahkan angka 2 secara bertahap tepat sebanyak tiga kali putaran.",
  s1_20:
    "Peta tersebut menyederhanakan dunia nyata dengan membuang detail bangunan agar penumpang fokus pada rute saja.",
  s1_21:
    "Pada graf ada dua unsur utama: garis penghubung dan titik objeknya. Cari istilah khusus untuk titik tersebut.",
  s1_22:
    "Karena data belum terurut, pencarian tidak bisa membelah dua daftar — data harus diperiksa satu per satu secara berurutan.",
  s1_23:
    "Setiap kali ruang pencarian terus dibelah dua pada tiap langkah, jumlah langkah maksimumnya mengikuti pertumbuhan logaritma.",
  s1_24:
    "Perhatikan petunjuk 'Root' (akar) dan 'cabang' — struktur data ini dinamai sesuai tumbuhan berakar dan bercabang.",
  s1_25:
    "Bedakan dengan konstanta yang nilainya tetap; wadah ini nilainya dapat berubah-ubah (vary) selama program berjalan.",
  s1_26:
    "Strategi ini bersifat 'rakus' karena langsung mengambil pilihan terbaik yang tampak di langkah saat ini.",
  s1_27:
    "Aturan barisan ini: setiap suku baru diperoleh dengan menjumlahkan dua suku tepat sebelumnya.",
  s1_28:
    "Tanpa kondisi dasar sebagai titik berhenti, fungsi yang memanggil dirinya sendiri akan berjalan tanpa henti.",
  s1_29:
    "Untuk mengeluarkan elemen teratas dipakai Pop; cari istilah bahasa Inggris untuk mendorong data baru masuk ke atas tumpukan.",
  s1_30:
    "Gunakan rumus kapasitas maksimum pencarian biner untuk k langkah: (2 pangkat k) dikurangi 1.",

  // Stage 2 — Gerbang Logika & Aljabar Boolean
  s2_01:
    "Ingat arti kata 'DAN': tidak cukup hanya salah satu, seluruh syarat harus terpenuhi bersamaan.",
  s2_02:
    "Gerbang OR hanya membutuhkan minimal satu masukan bernilai benar agar keluarannya ikut benar.",
  s2_03:
    "Gerbang NOT selalu menghasilkan nilai biner yang berlawanan dari nilai masukannya.",
  s2_04:
    "XOR bersifat eksklusif: keluarannya hanya bernilai benar ketika kedua masukannya tidak sama.",
  s2_05:
    "Cari dulu hasil gerbang AND dari kedua masukan tersebut, lalu balikkan nilai akhirnya dengan NOT.",
  s2_06:
    "Cari dulu hasil gerbang OR dari kedua masukan tersebut, lalu balikkan nilai akhirnya dengan NOT.",
  s2_07:
    "Kerjakan operasi di dalam masing-masing tanda kurung terlebih dahulu, lalu gabungkan kedua hasilnya dengan OR.",
  s2_08:
    "XNOR adalah kebalikan dari XOR — jika XOR aktif saat input berbeda, pikirkan kapan XNOR aktif.",
  s2_09:
    "Hukum De Morgan membalik operator di dalam kurung (AND menjadi OR, dan sebaliknya) saat NOT masuk ke tiap variabel.",
  s2_10:
    "Cek apakah ada minimal satu masukan yang bernilai benar pada gerbang OR tersebut.",
  s2_11:
    "Cari tabel khusus dalam logika digital yang memetakan seluruh kombinasi nilai benar/salah dari input ke output.",
  s2_12:
    "Logika Boolean bersifat biner: hanya mengenal kondisi Salah (False) dan Benar (True).",
  s2_13:
    "Gunakan rumus 2^n dengan n adalah banyaknya variabel masukan pada tabel tersebut.",
  s2_14:
    "Evaluasi tiap tanda kurung lebih dulu: ingat XOR aktif saat input berbeda, dan AND aktif hanya jika keduanya benar.",
  s2_15:
    "Keduanya adalah gerbang gabungan yang diakhiri inverter (NOT), sehingga mampu menyusun semua gerbang logika lain.",
  s2_16:
    "Pada operasi AND, jika satu masukan sudah pasti salah (False), hasilnya tidak lagi dipengaruhi nilai variabel satunya.",
  s2_17:
    "Pada operasi OR, jika satu masukan sudah pasti benar (True), hasilnya tidak lagi dipengaruhi nilai variabel satunya.",
  s2_18:
    "Coba uji dengan dua kasus (masukkan nilai salah dan benar pada variabel tersebut) lalu amati apakah nilainya berubah.",
  s2_19:
    "Hitung terlebih dahulu hasil operasi AND dari kedua masukan, lalu balikkan hasil logikanya.",
  s2_20:
    "Hitung terlebih dahulu hasil operasi OR dari kedua masukan, lalu balikkan hasil logikanya.",
  s2_21:
    "Saat negasi dimasukkan ke tiap variabel lewat Hukum De Morgan, operator OR di dalam kurung harus berubah menjadi lawannya.",
  s2_22:
    "Selesaikan dari tanda kurung terdalam secara bertahap, gabungkan dengan AND, lalu terapkan NOT terluar di akhir.",
  s2_23:
    "Salah satu dari variabel tersebut atau kebalikannya pasti bernilai benar — ingat sifat gerbang OR jika ada satu masukan benar.",
  s2_24:
    "Sebuah variabel dan kebalikannya tidak mungkin sama-sama benar pada saat bersamaan — ingat syarat ketat gerbang AND.",
  s2_25:
    "Pada penjumlahan 1 bit, bit hasil (Sum) bernilai benar hanya ketika kedua bit masukan berbeda (0+1 atau 1+0).",
  s2_26:
    "Bit simpanan (Carry) hanya bernilai benar ketika kedua bit yang dijumlahkan sama-sama 1.",
  s2_27:
    "Membalik suatu kondisi logika dua kali berturut-turut akan mengembalikannya ke nilai semula.",
  s2_28:
    "Kelompokkan dulu syarat yang wajib digunakan bersama ('DAN') di dalam kurung, baru sambungkan dengan jalur alternatif ('ATAU').",
  s2_29:
    "Uji dengan memberi masukan 0 pada kedua kaki sekaligus, lalu uji lagi dengan 1 — bandingkan input dan outputnya.",
  s2_30:
    "Hitung nilai masing-masing dari ketiga tanda kurung (XNOR, XOR, dan NAND) secara terpisah, lalu gabungkan semuanya dengan AND.",

  // Stage 3 — Sistem Biner, Heksadesimal & Arsitektur Data
  s3_01:
    "Kalikan tiap digit dari kanan ke kiri dengan bobot pangkat dua (1, 2, 4, 8), lalu jumlahkan yang berdigit 1.",
  s3_02:
    "Uraikan angka desimal tersebut menjadi penjumlahan bobot pangkat dua (8, 4, 2, 1), lalu beri digit 1 pada bobot yang dipakai.",
  s3_03:
    "Ingat satuan dasar memori komputer: satu Byte sama dengan dua kali ukuran 4 bit.",
  s3_04:
    "Jumlahkan bobot 5 bit dari kanan ke kiri (1 + 2 + 4 + 8 + 16), atau gunakan rumus (2^5) - 1.",
  s3_05:
    "Ubah kedua bilangan biner ke desimal dulu (5 dan 3), jumlahkan hasilnya, lalu ubah kembali ke biner.",
  s3_06:
    "Setelah angka 9, heksadesimal melanjutkan dengan huruf A (=10), B (=11), C (=12), D (=13), E (=14), lalu F.",
  s3_07:
    "Hitung jumlah angka nol di belakang digit 1: nilai desimalnya sama dengan 2 dipangkatkan jumlah nol tersebut.",
  s3_08:
    "Kalikan digit pertama dengan 16^1, lalu tambahkan nilai desimal huruf A (10) dikali 16^0.",
  s3_09:
    "Karena hitungan tak bertanda dimulai dari nol, nilai tertingginya adalah (2^8) dikurangi 1.",
  s3_10:
    "Jumlahkan bobot pangkat dua (8, 4, 2, 1) hanya pada posisi yang memiliki digit 1.",
  s3_11:
    "Cari kombinasi bobot pangkat dua (8, 4, 2, 1) yang jumlahnya tepat sembilan.",
  s3_12:
    "Istilah ini adalah permainan kata bahasa Inggris dari 'Byte' (gigitan besar) menjadi 'gigitan kecil'.",
  s3_13:
    "Ingat awalan 'okta-' seperti pada oktagon atau oktopus yang merujuk pada suatu angka tertentu.",
  s3_14:
    "Cocokkan tiap bit dengan bobot (16, 8, 4, 2, 1) dari kiri ke kanan, lalu jumlahkan yang bernilai 1.",
  s3_15:
    "Pecah angka 25 mulai dari bobot pangkat dua terbesar (16), lalu cari sisanya dari bobot 8, 4, 2, dan 1.",
  s3_16:
    "Ubah kedua bilangan ke desimal terlebih dulu (6 dan 5), jumlahkan, lalu tulis hasilnya dalam biner 4-bit.",
  s3_17:
    "Urutkan huruf heksadesimal mulai A=10, B=11, C=12, lalu ubah nilai 12 ke biner 4-bit (bobot 8, 4, 2, 1).",
  s3_18:
    "Konversikan tiap kelompok 4-bit secara terpisah: kelompok kiri (nilai 13 -> huruf setelah C) lalu kelompok kanan.",
  s3_19:
    "Di desimal, geser ke kiri berarti kali 10; di biner (basis 2), geser ke kiri berarti mengalikan dengan basisnya.",
  s3_20:
    "Pada basis 8, digit pertama bernilai kali 8^1 dan digit satuan bernilai kali 8^0 — tinggal dijumlahkan.",
  s3_21:
    "Kalikan digit 2 dengan 16, lalu tambahkan nilai desimal huruf F (yaitu 15).",
  s3_22:
    "Bandingkan tiap kolom bit dari kiri ke kanan: bit hasil bernilai 1 hanya jika bit atas DAN bawah sama-sama 1.",
  s3_23:
    "Bandingkan tiap kolom bit satu per satu: bit hasil bernilai 1 hanya ketika bit atas dan bit bawah berbeda.",
  s3_24:
    "Dalam tabel ASCII, angka mulai di 48, huruf kapital berada di kisaran 60-an, dan huruf kecil mulai di 97.",
  s3_25:
    "Cari singkatan bahasa Inggris yang mengandung kata 'Least' (paling kecil bobot nilainya).",
  s3_26:
    "Setiap satu oktet berukuran 8 bit — kalikan jumlah oktet dengan ukuran bit tiap oktet.",
  s3_27:
    "Kurangkan nilainya dalam desimal lebih dulu (18 - 7), lalu ubah hasil desimalnya ke format biner 5-bit.",
  s3_28:
    "Satuan biner 'Kibi' menggunakan pangkat dua terdekat dari seribu, yaitu 2^10.",
  s3_29:
    "Metode standar bilangan negatif biner ini membalik semua bit (NOT) lalu menambahkan 1 agar penjumlahan memakai rangkaian yang sama.",
  s3_30:
    "Ingat urutan saluran warna #RRGGBB (Red, Green, Blue) — perhatikan saluran mana yang bernilai maksimum FF.",
};

/**
 * Resolves the visual state for each multiple-choice option.
 * CRITICAL RULE: When the student answers WRONG, NEVER highlight `correctIndex` as green!
 */
export function resolvePuzzleOptionState(params: {
  optionIndex: number;
  selectedIndex: number | null;
  correctIndex: number;
}): PuzzleOptionVisualState {
  const { optionIndex, selectedIndex, correctIndex } = params;
  if (selectedIndex === null) return 'idle';
  const isCorrect = selectedIndex === correctIndex;
  if (isCorrect) {
    return optionIndex === correctIndex ? 'correct' : 'muted';
  }
  return optionIndex === selectedIndex ? 'wrong' : 'muted';
}

/**
 * Checks whether a clue text accidentally contains the exact correct option text.
 */
export function doesClueLeakAnswer(clue: string, correctOption: string): boolean {
  const normalizedClue = clue.toLowerCase();
  const normalizedOption = correctOption.trim().toLowerCase();
  if (!normalizedOption) return false;
  // For very short tokens (1-2 chars like "0", "1", "A"), check explicit answer-reveal phrases
  if (normalizedOption.length <= 2) {
    const escaped = normalizedOption.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const leakPattern = new RegExp(
      `(=\\s*${escaped}\\b|menjadi\\s+${escaped}\\b|hasilnya\\s+(adalah\\s+)?${escaped}\\b|jawabannya\\s+(adalah\\s+)?${escaped}\\b)`,
      'i'
    );
    return leakPattern.test(normalizedClue);
  }
  return normalizedClue.includes(normalizedOption);
}

/**
 * Returns spoiler-free feedback for a puzzle question:
 * - Correct answer: returns full explanation to reinforce learning.
 * - Wrong answer: returns ONLY a guiding clue without revealing the correct answer.
 */
export function getPuzzleFeedback(
  question: PuzzleQuestion,
  selectedIndex: number
): PuzzleFeedbackView {
  const isCorrect = selectedIndex === question.correctIndex;
  if (isCorrect) {
    return {
      mode: 'explanation',
      heading: 'DEKRIPSI BERHASIL!',
      body: question.explanation,
    };
  }

  const correctOption = question.options[question.correctIndex] ?? '';
  const candidateClue = question.clue?.trim() || PUZZLE_CLUES[question.id] || '';
  if (candidateClue && !doesClueLeakAnswer(candidateClue, correctOption)) {
    return {
      mode: 'clue',
      heading: 'DEKRIPSI GAGAL — CLUE:',
      body: candidateClue,
    };
  }

  // Safe fallback for any custom/future question without a dedicated clue
  return {
    mode: 'clue',
    heading: 'DEKRIPSI GAGAL — CLUE:',
    body: `Cermati kembali kata kunci pada soal materi ${question.category} ini dan periksa ulang hubungan antar konsep sebelum mencoba chest berikutnya.`,
  };
}
