export type PromptPartKey =
  | 'role'
  | 'context'
  | 'task'
  | 'constraints'
  | 'format'
  | 'chainOfThought';

export interface PromptBuilderState {
  role: boolean;
  context: boolean;
  task: boolean;
  constraints: boolean;
  format: boolean;
  chainOfThought: boolean;
  temperature: number;
}

export interface PromptPartMeta {
  key: PromptPartKey;
  code: string;
  label: string;
  weight: number;
  everydayHint: string;
  snippet: string;
}

export const PROMPT_PARTS: readonly PromptPartMeta[] = [
  {
    key: 'role',
    code: 'R',
    label: 'Role (Peran)',
    weight: 15,
    everydayHint: 'Beri tahu AI harus berperan seperti siapa (mis. guru atau mentor).',
    snippet: 'Berperanlah sebagai guru pembimbing OSIS yang ramah.',
  },
  {
    key: 'context',
    code: 'C',
    label: 'Context (Konteks)',
    weight: 15,
    everydayHint: 'Ceritakan situasinya agar jawaban sesuai kebutuhanmu.',
    snippet: 'Kami siswa kelas 11 sedang menyiapkan kampanye kurangi plastik di kantin sekolah.',
  },
  {
    key: 'task',
    code: 'T',
    label: 'Task (Tugas)',
    weight: 20,
    everydayHint: 'Tulis perintah utama secara spesifik, jangan terlalu umum.',
    snippet: 'Buatkan 3 ide program praktis yang bisa dijalankan siswa dalam 1 bulan.',
  },
  {
    key: 'constraints',
    code: 'C',
    label: 'Constraints (Batasan)',
    weight: 20,
    everydayHint: 'Pasang pagar aturan (batas biaya, panjang kata, atau larangan mengarang data).',
    snippet: 'Gunakan bahasa santai, biaya maksimal Rp100.000, dan jangan mengarang angka statistik.',
  },
  {
    key: 'format',
    code: 'F',
    label: 'Format (Bentuk)',
    weight: 15,
    everydayHint: 'Minta format output tertentu seperti tabel, poin bernomor, atau langkah.',
    snippet: 'Sajikan dalam tabel 3 kolom: Nama Program, Langkah Singkat, dan Dampak.',
  },
  {
    key: 'chainOfThought',
    code: 'CoT',
    label: 'Chain-of-Thought',
    weight: 15,
    everydayHint: 'Minta AI menjelaskan alasan langkah demi langkah sebelum menyimpulkan.',
    snippet: 'Jelaskan alasan pemilihan tiap ide secara bertahap sebelum membuat tabel akhir.',
  },
];

export type TemperatureProfileId = 'focused' | 'balanced' | 'creative';

export interface PromptEvaluationResult {
  completenessScore: number;
  qualityTier: 'TERLALU UMUM' | 'CUKUP JELAS' | 'SIAP PAKAI';
  activePartCount: number;
  temperature: number;
  temperatureProfileId: TemperatureProfileId;
  temperatureLabel: string;
  temperatureHint: string;
  assembledPrompt: string;
  simulatedResponse: string;
  feedbackTips: string[];
}

export function clampTemperature(value: number): number {
  if (!Number.isFinite(value)) return 0.2;
  const clamped = Math.max(0, Math.min(1, value));
  return Math.round(clamped * 10) / 10;
}

export function evaluatePromptBuild(state: PromptBuilderState): PromptEvaluationResult {
  const temperature = clampTemperature(state.temperature);
  let completenessScore = 0;
  let activePartCount = 0;
  const activeSnippets: string[] = [];

  for (const part of PROMPT_PARTS) {
    if (state[part.key]) {
      completenessScore += part.weight;
      activePartCount += 1;
      activeSnippets.push(part.snippet);
    }
  }

  let temperatureProfileId: TemperatureProfileId = 'balanced';
  let temperatureLabel = 'Seimbang';
  let temperatureHint =
    'Cocok untuk merangkum atau menulis artikel ringan dengan gaya bahasa natural.';

  if (temperature <= 0.3) {
    temperatureProfileId = 'focused';
    temperatureLabel = 'Fokus & Konsisten';
    temperatureHint =
      'AI memilih kata paling pasti. Sangat cocok untuk belajar materi, hitungan, dan cek fakta.';
  } else if (temperature >= 0.7) {
    temperatureProfileId = 'creative';
    temperatureLabel = 'Kreatif & Acak';
    temperatureHint =
      'AI berani mengambil pilihan kata tak terduga. Cocok untuk puisi/cerita, tapi lebih rawan halusinasi jika dipakai mencari fakta.';
  }

  const assembledPrompt =
    activeSnippets.length > 0
      ? activeSnippets.join(' ')
      : 'Tolong jelaskan tentang sampah plastik.';

  let qualityTier: PromptEvaluationResult['qualityTier'] = 'TERLALU UMUM';
  if (completenessScore >= 80) {
    qualityTier = 'SIAP PAKAI';
  } else if (completenessScore >= 45) {
    qualityTier = 'CUKUP JELAS';
  }

  let simulatedResponse: string;
  if (activePartCount === 0) {
    simulatedResponse =
      'Sampah plastik adalah limbah berbahan polimer sintetis yang sulit terurai di alam dan mencemari lautan. Oleh karena itu, manusia perlu menjaga kebersihan lingkungan setiap hari... (Jawaban sangat umum dan tidak langsung membantu tugas kampanye kantin sekolahmu.)';
  } else if (completenessScore < 45) {
    simulatedResponse =
      temperature >= 0.7
        ? 'Bayangkan kantin sekolah berubah menjadi kapal luar angkasa hijau! Kamu bisa membuat festival botol bercahaya dengan anggaran bebas dan mengundang 500 peserta...'
        : 'Berikut beberapa gagasan umum tentang plastik di sekolah: 1) Bawa botol minum sendiri. 2) Pisahkan tempat sampah. 3) Buat poster di kelas. (Masih terlalu umum karena belum ada batasan biaya dan format hasil.)';
  } else if (completenessScore < 80) {
    simulatedResponse =
      temperature >= 0.7
        ? 'Ide Kampanye Kantin: 1) "Tantangan Tumbler Galaksi" — siswa yang membawa botol sendiri mendapat stiker langka. 2) "Kantin Tanpa Sedotan" — ganti semua wadah sekaligus. (Kreatif, tapi tanpa batasan ketat sebagian ide sulit dijalankan.)'
        : 'Ide Program Kampanye Kantin:\n1. Hari Bawa Tumbler (diskon Rp1.000 di kantin).\n2. Rak Gelas Guna Ulang di depan koperasi.\n3. Poster edukasi di mading kelas.\n(Sudah mengarah ke sekolah, tinggal lengkapi batasan, format, atau langkah berpikir agar makin tajam.)';
  } else {
    const cotPrefix = state.chainOfThought
      ? 'Langkah Analisis: (1) Masalah utama di kantin adalah gelas & sedotan sekali pakai, (2) Anggaran maksimal Rp100.000 cukup untuk cetak kartu stempel & poster, (3) Maka pilih program kebiasaan harian tanpa alat mahal.\n\n'
      : '';
    const formatBody = state.format
      ? '| Nama Program | Langkah Singkat | Dampak |\n| 1. Kartu Stempel Tumbler | Cetak 100 kartu stempel (Rp40rb); 5x bawa botol = bonus jajanan | Gelas plastik turun rutin |\n| 2. Zona Pinjam Sendok | Sediakan 20 sendok stainless berlabel OSIS (Rp60rb) | Kurangi sendok sekali pakai |\n| 3. Duta Kantin Kelas | 1 siswa/kelas ingatkan teman sebelum istirahat | Kebiasaan menular cepat |'
      : '1. Kartu Stempel Tumbler (Rp40rb): 5x bawa botol minum dapat apresiasi ringan.\n2. Zona Pinjam Sendok OSIS (Rp60rb): sediakan sendok cuci ulang di kantin.\n3. Duta Kantin Kelas: pengingat singkat sebelum bel istirahat.';
    const tempNote =
      temperature >= 0.7
        ? '\n\n[Catatan Temperature Tinggi: Gaya bahasa makin ekspresif, tetapi tetap cek ulang angka dan kelayakan ide sebelum dipresentasikan.]'
        : '';
    simulatedResponse = `${cotPrefix}${formatBody}${tempNote}`;
  }

  const feedbackTips: string[] = [];
  if (!state.task) {
    feedbackTips.push('Aktifkan Task (Tugas) agar AI tahu persis hasil apa yang kamu minta.');
  }
  if (!state.constraints) {
    feedbackTips.push(
      'Tambahkan Constraints (Batasan) seperti batas biaya & larangan mengarang statistik agar jawaban realistis.'
    );
  }
  if (!state.format && feedbackTips.length < 2) {
    feedbackTips.push('Pilih Format (misal tabel/poin) supaya hasilnya mudah langsung kamu baca.');
  }
  if (temperature >= 0.7 && feedbackTips.length < 2) {
    feedbackTips.push(
      'Temperature sedang tinggi (>= 0.7). Untuk tugas sekolah yang butuh akurasi, turunkan ke 0.1–0.3.'
    );
  }
  if (feedbackTips.length === 0) {
    feedbackTips.push(
      'Prompt sudah rapi! Meski begitu, tetap verifikasi fakta penting lewat sumber asli (metode SIFT).'
    );
  }

  return {
    completenessScore,
    qualityTier,
    activePartCount,
    temperature,
    temperatureProfileId,
    temperatureLabel,
    temperatureHint,
    assembledPrompt,
    simulatedResponse,
    feedbackTips,
  };
}

export interface HallucinationClaim {
  id: string;
  text: string;
  isHallucination: boolean;
  label: 'Fakta Valid' | 'Halusinasi AI' | 'Bias / Overgeneralisasi';
  explanation: string;
  siftAction: string;
}

export interface HallucinationCase {
  id: string;
  title: string;
  studentScenario: string;
  aiPromptUsed: string;
  claims: readonly HallucinationClaim[];
}

export const AI_HALLUCINATION_CASES: readonly HallucinationCase[] = [
  {
    id: 'history_essay',
    title: 'Kasus 1: Tugas Sejarah (Kutipan Fiktif)',
    studentScenario:
      'Raka meminta AI merangkum Sumpah Pemuda lengkap dengan daftar buku referensi untuk makalah kelas 11.',
    aiPromptUsed: '"Buatkan ringkasan Sumpah Pemuda beserta buku referensinya."',
    claims: [
      {
        id: 'h1_c1',
        text: 'Sumpah Pemuda diikrarkan pada penutupan Kongres Pemuda II tanggal 28 Oktober 1928 di Batavia (Jakarta).',
        isHallucination: false,
        label: 'Fakta Valid',
        explanation:
          'Tanggal, nama kongres, dan lokasi peristiwa ini akurat dan tercatat di buku sejarah resmi serta arsip Museum Sumpah Pemuda.',
        siftAction: 'Cocok dengan sumber primer (arsip museum & buku Kemdikbud).',
      },
      {
        id: 'h1_c2',
        text: 'Menurut buku "Jejak Kongres Nusantara Modern" karya Prof. Dr. H. Kartawijaya (Pustaka Negara, 1998, hal. 214), semua peserta kongres wajib datang menaiki kereta listrik.',
        isHallucination: true,
        label: 'Halusinasi AI',
        explanation:
          'Judul buku, nama profesor, nomor halaman, dan cerita "wajib kereta listrik" itu karangan AI! LLM sering menyusun sitasi yang terlihat sangat meyakinkan padahal bukunya tidak pernah ada.',
        siftAction: 'SIFT (Find better coverage): Cari judul buku di Perpusnas / Google Scholar — jika tidak ada, jangan dikutip!',
      },
      {
        id: 'h1_c3',
        text: 'Lagu "Indonesia Raya" ciptaan W.R. Supratman pertama kali diperdengarkan dengan biola dalam rangkaian Kongres Pemuda II.',
        isHallucination: false,
        label: 'Fakta Valid',
        explanation:
          'Fakta sejarah yang benar; W.R. Supratman memainkannya secara instrumental dengan biola agar tidak langsung dibubarkan polisi kolonial.',
        siftAction: 'Terverifikasi lintas sumber sejarah terpercaya.',
      },
    ],
  },
  {
    id: 'science_stats',
    title: 'Kasus 2: Laporan Lingkungan (Angka Karangan)',
    studentScenario:
      'Sinta memakai AI untuk membantu menyusun bab pendahuluan karya tulis ilmiah tentang sampah plastik.',
    aiPromptUsed: '"Berikan fakta terbaru soal sampah plastik di Indonesia untuk karya tulis."',
    claims: [
      {
        id: 'h2_c1',
        text: 'Plastik sekali pakai yang terpecah menjadi serpihan kecil di bawah 5 milimeter disebut mikroplastik.',
        isHallucination: false,
        label: 'Fakta Valid',
        explanation:
          'Definisi ilmiah standar (ukuran < 5 mm) yang diakui lembaga lingkungan internasional maupun buku Biologi SMA.',
        siftAction: 'Sesuai istilah sains baku.',
      },
      {
        id: 'h2_c2',
        text: 'Berdasarkan Laporan Resmi BPS Edisi 19 Tahun 2025, tepat 94,7% sungai di Pulau Jawa kini sudah 100% bebas sampah plastik.',
        isHallucination: true,
        label: 'Halusinasi AI',
        explanation:
          'Angka desimal yang super spesifik ("94,7%", "Edisi 19") adalah ciri khas halusinasi statistik AI ketika dipaksa memberi "data terbaru" tanpa terhubung ke dokumen asli.',
        siftAction: 'SIFT (Trace claims): Buka langsung situs bps.go.id atau KLHK untuk mengecek laporan asli sebelum menaruh angka di makalah.',
      },
      {
        id: 'h2_c3',
        text: 'Mengurangi pemakaian botol dan kantong sekali pakai dari rumah adalah salah satu langkah pencegahan sampah paling efektif.',
        isHallucination: false,
        label: 'Fakta Valid',
        explanation:
          'Prinsip Reduce dalam 3R memang berada di urutan teratas hierarki pengelolaan sampah.',
        siftAction: 'Konsisten dengan pedoman lingkungan resmi.',
      },
    ],
  },
  {
    id: 'digital_law',
    title: 'Kasus 3: Artikel Mading (Pasal Palsu & Bias)',
    studentScenario:
      'Dimas meminta AI menjelaskan aturan privasi digital di Indonesia untuk tulisan majalah dinding sekolah.',
    aiPromptUsed: '"Jelaskan aturan perlindungan data pribadi di Indonesia untuk pelajar."',
    claims: [
      {
        id: 'h3_c1',
        text: 'Indonesia memiliki Undang-Undang Perlindungan Data Pribadi (UU PDP) Nomor 27 Tahun 2022 yang melindungi data warga dari penyalahgunaan.',
        isHallucination: false,
        label: 'Fakta Valid',
        explanation:
          'Nomor dan tahun pengesahan UU PDP benar (UU No. 27 Tahun 2022).',
        siftAction: 'Cocok dengan JDIH pemerintah (peraturan.bpk.go.id).',
      },
      {
        id: 'h3_c2',
        text: 'Dalam Pasal 999 ayat (12) UU PDP, setiap pelajar di bawah 18 tahun dilarang memakai internet kecuali menyerahkan password akun ke wali kelas.',
        isHallucination: true,
        label: 'Halusinasi AI',
        explanation:
          'UU PDP hanya memiliki 76 pasal (bukan 999 pasal!), dan tidak pernah mewajibkan siswa menyerahkan password kepada siapa pun.',
        siftAction: 'SIFT (Stop & Trace): Cek nomor pasal di naskah resmi UU PDP. Jangan pernah percaya pasal hukum dari AI tanpa cek naskah asli!',
      },
      {
        id: 'h3_c3',
        text: 'Semua remaja yang memakai media sosial pasti tidak peduli privasi dan pasti pernah melakukan pelanggaran data.',
        isHallucination: true,
        label: 'Bias / Overgeneralisasi',
        explanation:
          'Kata "semua pasti" merupakan stereotip dan bias generalisasi berlebihan yang tidak berdasar data ilmiah.',
        siftAction: 'SIFT (Stop): Waspadai kalimat ekstrem ("semua", "pasti", "selalu") karena sering mencerminkan bias dari data latih.',
      },
    ],
  },
];

export interface ClaimAuditResult {
  totalHallucinations: number;
  foundHallucinations: number;
  falsePositives: number;
  isComplete: boolean;
  scorePercent: number;
}

export function evaluateClaimAudit(
  caseId: string,
  selectedClaimIds: readonly string[]
): ClaimAuditResult {
  const target = AI_HALLUCINATION_CASES.find((c) => c.id === caseId);
  if (!target) {
    return {
      totalHallucinations: 0,
      foundHallucinations: 0,
      falsePositives: 0,
      isComplete: false,
      scorePercent: 0,
    };
  }

  const selected = new Set(selectedClaimIds);
  let totalHallucinations = 0;
  let foundHallucinations = 0;
  let falsePositives = 0;

  for (const claim of target.claims) {
    const isPicked = selected.has(claim.id);
    if (claim.isHallucination) {
      totalHallucinations += 1;
      if (isPicked) foundHallucinations += 1;
    } else if (isPicked) {
      falsePositives += 1;
    }
  }

  const isComplete =
    totalHallucinations > 0 &&
    foundHallucinations === totalHallucinations &&
    falsePositives === 0;
  const rawScore =
    totalHallucinations === 0
      ? 0
      : Math.max(
          0,
          Math.round(((foundHallucinations - falsePositives * 0.5) / totalHallucinations) * 100)
        );

  return {
    totalHallucinations,
    foundHallucinations,
    falsePositives,
    isComplete,
    scorePercent: Math.min(100, rawScore),
  };
}
