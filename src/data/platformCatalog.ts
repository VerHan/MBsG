// ============================================================
// MBsG (Mari Belajar sambil Gaming) — Educational Media Catalog
// Platform where teachers publish interactive learning apps &
// educational games, and students browse them Play Store–style.
// ============================================================

export type PlatformSubject =
  | 'Semua'
  | 'Informatika'
  | 'Matematika'
  | 'IPA'
  | 'Bahasa Inggris'
  | 'IPS';

export type GameArtworkKey =
  | 'riftbound'
  | 'math_quest'
  | 'bio_lab'
  | 'chrono_lexicon'
  | 'atom_lab'
  | 'nusantara_voyage'
  | 'teacher_custom';

export interface PlatformGameEntry {
  id: string;
  title: string;
  subtitle: string;
  subject: Exclude<PlatformSubject, 'Semua'>;
  subjectFocus: string;
  gradeRange: string;
  genre: string;
  mediaFormat: string;
  creator: string;
  status: 'playable' | 'coming_soon' | 'external';
  artworkKey: GameArtworkKey;
  accentColor: string;
  summary: string;
  learningPurpose: string;
  cpStatement: string;
  learningObjectives: string[];
  learningTopics: string[];
  gameRules: string[];
  classroomNote: string;
  stageCount: number;
  questionCount: number;
  externalUrl?: string;
  isTeacherUploaded?: boolean;
}

export const PLATFORM_SUBJECTS: readonly PlatformSubject[] = [
  'Semua',
  'Informatika',
  'Matematika',
  'IPA',
  'Bahasa Inggris',
  'IPS',
];

export const SUBJECT_ACCENT_MAP: Record<Exclude<PlatformSubject, 'Semua'>, string> = {
  Informatika: '#0284C7',
  Matematika: '#B45309',
  IPA: '#059669',
  'Bahasa Inggris': '#A16207',
  IPS: '#C2410C',
};

export const PLATFORM_GAMES: readonly PlatformGameEntry[] = [
  {
    id: 'riftbound',
    title: 'Riftbound: Slayer Corps',
    subtitle: '2D Pixel Action Platformer',
    subject: 'Informatika',
    subjectFocus: 'Multi-Materi: Berpikir Komputasional, Logika, AI & Cyber Security',
    gradeRange: 'SMP – SMA (Kelas VII–XII)',
    genre: 'Action Platformer',
    mediaFormat: 'Game Interaktif',
    creator: 'Tim Pengembang & Guru MBsG',
    status: 'playable',
    artworkKey: 'riftbound',
    accentColor: '#0284C7',
    summary:
      'Setiap stage memuat materi pembelajaran secara ringkas dan menarik untuk belajar sambil bermain, lengkap dengan kustomisasi senjata dan armor agar gameplay tetap seru—kini mencakup Berpikir Komputasional, Gerbang Logika, AI, dan Cyber Security serta siap menampung beragam materi baru.',
    learningPurpose:
      'Menghadirkan pengalaman belajar berbagai materi dan mengerjakan soal secara seru di dalam game aksi. Setiap stage menyajikan ringkasan materi yang mudah dipahami beserta contoh sehari-hari dan lab interaktif, diikuti tantangan peti soal serta kustomisasi senjata dan armor.',
    cpStatement:
      'Pembelajaran Aktif Multi-Materi (Fase D–F): Peserta didik mempelajari materi ringkas di tiap stage secara mandiri—mulai dari Berpikir Komputasional, Gerbang Logika, Kecerdasan Artifisial (AI), hingga Keamanan Siber (Cyber Security)—lalu menerapkannya pada peti soal interaktif.',
    learningObjectives: [
      'Memahami materi pembelajaran yang disajikan secara ringkas, mudah dipahami, dan dekat dengan kehidupan sehari-hari di setiap stage.',
      'Melatih ketepatan analisis soal lintas topik: Berpikir Komputasional, Gerbang Logika, AI (Prompt & Cek Fakta SIFT), dan Cyber Security (Password, 2FA, Phishing, Privasi).',
      'Mengembangkan strategi bermain yang seru melalui kustomisasi senjata, pemilihan armor, upgrade gear, dan pertarungan melawan Boss.',
    ],
    learningTopics: [
      'Stage 1 (Dasar): Berpikir Komputasional Bag. 1 — 4 Pilar, Flowchart & Pseudocode',
      'Stage 2 (Menengah): Berpikir Komputasional Bag. 2 — Struktur Kendali, Trace Table & Bubble Sort',
      'Stage 3 (Lanjutan): Gerbang Logika — AND, OR, NOT, XOR, Hukum De Morgan & Half Adder',
      'Stage 4 (AI): Kecerdasan Artifisial — Cara Kerja AI/LLM, Prompt R-C-T-C-F, Halusinasi & Cek Fakta SIFT + Lab Interaktif',
      'Stage 5 (Cyber Security): Keamanan Siber — Password Entropy, 2FA, Deteksi Phishing/.apk, Jejak Digital, UU PDP & 4T + Lab Interaktif',
      'Stage 6–9 (Segera Hadir): Slot terbuka untuk berbagai materi pembelajaran tambahan di pembaruan mendatang',
    ],
    gameRules: [
      'Pelajari materi ringkas di tiap stage terlebih dahulu, lalu kendalikan karakter (keyboard A/D, Space/W, Shift, J/K, E atau kontrol sentuh HP) untuk menjelajahi arena.',
      'Setiap peti (chest) terkunci oleh soal materi pembelajaran. Jawab dengan benar untuk meraih Upgrade Core, Shard, dan peluang Nano-Vial; jika salah, gunakan Clue panduan tanpa bocoran jawaban.',
      'Kustomisasi senjata dan armor melalui menu Gear & temukan senjata baru dari Boss agar gaya bermain makin kuat dan menarik di setiap stage.',
      'Buka minimal 10–15 peti di tiap stage untuk mematahkan segel Boss penjaga gerbang, lalu kalahkan Boss untuk melaju ke stage berikutnya dengan sisa HP, Energi, dan perlengkapanmu.',
      'Semua pemain bisa langsung mencoba sebagai Tamu, sedangkan siswa yang masuk dengan Nama Lengkap & Kelas akan menyimpan progres, perlengkapan, dan nilai akurasi per stage untuk guru.',
    ],
    classroomNote:
      'Cocok dipakai agar anak bisa belajar berbagai materi (termasuk AI & Cyber Security) dan mengerjakan soal dengan seru sambil bermain (20–30 menit). Guru dapat mengarahkan siswa membaca ringkasan materi tiap stage lalu memantau nilai akurasi per stage lewat Panel Admin.',
    stageCount: 5,
    questionCount: 150,
  },
  {
    id: 'math_quest',
    title: 'Fraction Forge: Astrolabe',
    subtitle: 'Isometric Puzzle RPG',
    subject: 'Matematika',
    subjectFocus: 'Pecahan, Aljabar Linear & Geometri Bangun Ruang',
    gradeRange: 'SD – SMP (Kelas V–VIII)',
    genre: 'Puzzle RPG',
    mediaFormat: 'Simulasi & Teka-Teki',
    creator: 'Komunitas Guru Matematika MBsG',
    status: 'coming_soon',
    artworkKey: 'math_quest',
    accentColor: '#B45309',
    summary:
      'Tempa artefak bintang dengan menyeimbangkan rasio pecahan, menyusun persamaan aljabar, dan menghitung luas serta volume bangun ruang secara interaktif.',
    learningPurpose:
      'Memvisualisasikan operasi pecahan dan keseimbangan persamaan aljabar menjadi eksperimen langsung. Siswa melihat bagaimana perubahan rasio memengaruhi bentuk artefak sehingga konsep abstrak lebih mudah dipahami.',
    cpStatement:
      'CP Matematika Fase C–D: Peserta didik mampu menyelesaikan masalah operasi bilangan pecahan, rasio, persamaan linear satu variabel, serta menentukan luas permukaan dan volume bangun ruang menggunakan penalaran matematis.',
    learningObjectives: [
      'Menyederhanakan dan membandingkan pecahan senilai, persentase, serta perbandingan berbalik nilai.',
      'Menyelesaikan persamaan linear satu variabel melalui mekanik timbangan energi.',
      'Menghitung luas permukaan, volume bangun ruang, dan menerapkan teorema Pythagoras.',
    ],
    learningTopics: [
      'Bab 1: Operasi Pecahan, Persentase & Perbandingan Senilai',
      'Bab 2: Persamaan & Pertidaksamaan Linear Satu Variabel',
      'Bab 3: Sudut, Pythagoras, Luas & Volume Bangun Geometri',
    ],
    gameRules: [
      'Amati target rasio atau persamaan yang diminta pada meja tempa sebelum memilih komponen angka.',
      'Seimbangkan sisi kiri dan kanan timbangan energi agar artefak dapat ditempa tanpa kelebihan beban.',
      'Setiap jawaban benar menambah ketepatan tempa dan membuka alat ukur baru untuk teka-teki berikutnya.',
      'Gunakan tombol petunjuk rumus bila mengalami kesulitan agar tetap memahami langkah perhitungannya.',
    ],
    classroomNote:
      'Dirancang untuk sesi eksplorasi berpasangan di kelas atau pengayaan di rumah guna memperkuat intuisi numerik sebelum ujian topik.',
    stageCount: 3,
    questionCount: 90,
  },
  {
    id: 'bio_lab',
    title: 'Cell Guardians: Bio Citadel',
    subtitle: 'Microscopic Strategy Defense',
    subject: 'IPA',
    subjectFocus: 'Struktur Sel, Fotosintesis & Sistem Organ Tubuh',
    gradeRange: 'SMP – SMA (Kelas VII–XI)',
    genre: 'Strategy Defense',
    mediaFormat: 'Simulasi Biologi',
    creator: 'MGMP IPA Terpadu MBsG',
    status: 'coming_soon',
    artworkKey: 'bio_lab',
    accentColor: '#059669',
    summary:
      'Lindungi benteng sel dari serangan patogen sambil mengatur fungsi mitokondria, kloroplas, membran sel, dan aliran nutrisi dalam organisme hidup.',
    learningPurpose:
      'Mengubah hafalan organel sel dan mekanisme pertahanan tubuh menjadi simulasi ekosistem mikroskopis. Siswa mengelola energi ATP dan fotosintesis secara langsung agar memahami keterkaitan antarbagian sel.',
    cpStatement:
      'CP IPA Biologi Fase D–E: Peserta didik mampu menganalisis struktur dan fungsi sel sebagai unit terkecil kehidupan, proses transformasi energi pada makhluk hidup, serta keterkaitan sistem organ dalam menjaga homeostasis tubuh.',
    learningObjectives: [
      'Membedakan struktur dan peran utama organel pada sel hewan maupun sel tumbuhan.',
      'Menjelaskan alur reaksi fotosintesis, respirasi seluler, serta transpor zat melalui membran.',
      'Mengidentifikasi koordinasi sistem peredaran darah, pernapasan, dan respon imun tubuh.',
    ],
    learningTopics: [
      'Bab 1: Organel Sel Hewan & Tumbuhan beserta Fungsinya',
      'Bab 2: Proses Fotosintesis, Respirasi Sel & Transport Membran',
      'Bab 3: Sistem Peredaran Darah, Pernapasan & Imunitas Tubuh',
    ],
    gameRules: [
      'Tempatkan dan aktifkan organel sel sesuai fungsi biologisnya untuk menghasilkan energi ATP dan menjaga kestabilan sel.',
      'Atur gerbang membran agar nutrisi penting dapat masuk sementara zat berbahaya dan patogen tertahan di luar.',
      'Jawab pertanyaan verifikasi biologis saat memicu sistem imun untuk memperkuat pertahanan benteng sel.',
      'Jaga keseimbangan energi hingga seluruh gelombang patogen berhasil dinetralisir.',
    ],
    classroomNote:
      'Dapat diproyeksikan guru saat diskusi kelas untuk menunjukkan sebab-akibat ketika salah satu organel tidak bekerja optimal.',
    stageCount: 3,
    questionCount: 75,
  },
  {
    id: 'chrono_lexicon',
    title: 'Chrono Lexicon',
    subtitle: 'Narrative Adventure Quest',
    subject: 'Bahasa Inggris',
    subjectFocus: 'Tenses, Vocabulary & Reading Comprehension',
    gradeRange: 'SMP – SMA (Kelas VII–XII)',
    genre: 'Story Adventure',
    mediaFormat: 'Petualangan Narasi',
    creator: 'Tim Guru Bahasa Inggris MBsG',
    status: 'coming_soon',
    artworkKey: 'chrono_lexicon',
    accentColor: '#A16207',
    summary:
      'Perbaiki garis waktu perpustakaan kuno dengan memilih struktur kalimat tenses yang tepat, memecahkan teka-teki kosakata, dan memahami teks cerita.',
    learningPurpose:
      'Melatih ketepatan penggunaan tenses dan pemahaman bacaan Bahasa Inggris dalam konteks dialog dan cerita nyata, bukan sekadar kalimat terpisah.',
    cpStatement:
      'CP Bahasa Inggris Fase D–F: Peserta didik mampu memahami gagasan utama serta informasi rinci dari teks naratif maupun dialog berbahasa Inggris, serta menerapkan struktur tata bahasa dan kosakata sesuai konteks waktu.',
    learningObjectives: [
      'Memilih pola Simple, Continuous, dan Perfect Tense sesuai penanda waktu pada percakapan.',
      'Menebak makna kosakata akademik dan idiom menggunakan petunjuk konteks kalimat.',
      'Menentukan gagasan utama, detail tersirat, serta simpulan dari teks naratif pendek.',
    ],
    learningTopics: [
      'Bab 1: Simple Present, Past, Future & Continuous Tenses',
      'Bab 2: Academic Vocabulary, Idioms & Context Clues',
      'Bab 3: Main Idea, Inference & Reading Comprehension',
    ],
    gameRules: [
      'Baca dialog dan potongan manuskrip cerita dengan teliti untuk mengenali penanda waktu (time signal) dan konteks kalimat.',
      'Pilih susunan kata atau bentuk tense yang tepat untuk memulihkan halaman sejarah yang rusak.',
      'Pilihan kalimat yang akurat akan membuka cabang dialog baru dan menambah skor pemahaman bacaan.',
      'Manfaatkan glosarium kosakata saat menemukan istilah baru sebelum mengunci jawaban.',
    ],
    classroomNote:
      'Efektif untuk melatih kepercayaan diri membaca Bahasa Inggris secara bertahap sebelum sesi berbicara atau menulis paragraf.',
    stageCount: 4,
    questionCount: 100,
  },
  {
    id: 'atom_lab',
    title: 'Atom Lab: Reaction Runner',
    subtitle: 'Fast-Paced Lab Simulator',
    subject: 'IPA',
    subjectFocus: 'Tabel Periodik, Ikatan Kimia & Reaksi Asam-Basa',
    gradeRange: 'SMP – SMA (Kelas IX–XI)',
    genre: 'Arcade Lab Sim',
    mediaFormat: 'Lab Virtual Kimia',
    creator: 'Laboratorium Sains MBsG',
    status: 'coming_soon',
    artworkKey: 'atom_lab',
    accentColor: '#7C3AED',
    summary:
      'Gabungkan unsur kimia pada lintasan reaktor untuk membentuk molekul stabil, mengenali golongan tabel periodik, dan menyetarakan reaksi kimia.',
    learningPurpose:
      'Memberikan ruang eksperimen kimia yang aman bagi siswa untuk memadukan unsur, melihat ikatan elektron valensi, dan menguji sifat larutan asam-basa secara interaktif.',
    cpStatement:
      'CP IPA Kimia Fase D–E: Peserta didik mampu mengidentifikasi sifat unsur pada tabel periodik, menjelaskan proses pembentukan ikatan kimia, menguji sifat larutan asam-basa, serta menyetarakan persamaan reaksi kimia sederhana.',
    learningObjectives: [
      'Mengenali lambang unsur, nomor atom, dan pola golongan utama pada Tabel Periodik.',
      'Membedakan pembentukan ikatan ionik dan kovalen berdasarkan elektron valensi.',
      'Menentukan sifat asam-basa melalui skala pH serta menyetarakan persamaan reaksi sederhana.',
    ],
    learningTopics: [
      'Bab 1: Lambang Unsur, Nomor Atom & Golongan Tabel Periodik',
      'Bab 2: Ikatan Ion, Ikatan Kovalen & Struktur Elektron Valensi',
      'Bab 3: Skala pH Asam-Basa & Penyetaraan Persamaan Reaksi',
    ],
    gameRules: [
      'Pilih unsur kimia yang tepat pada lintasan reaktor untuk membentuk senyawa stabil sesuai target molekul.',
      'Perhatikan jumlah elektron valensi dan koefisien reaksi agar tidak terjadi reaksi tidak seimbang di tabung uji.',
      'Gunakan indikator pH virtual untuk memeriksa sifat asam, basa, atau netral larutan sebelum menyerahkan hasil eksperimen.',
      'Kumpulkan catatan reaksi berhasil untuk meningkatkan peringkat praktikum virtualmu.',
    ],
    classroomNote:
      'Membantu sekolah dengan keterbatasan alat laboratorium agar siswa tetap dapat mempraktikkan simulasi reaksi kimia dasar.',
    stageCount: 3,
    questionCount: 75,
  },
  {
    id: 'nusantara_voyage',
    title: 'Nusantara Voyage',
    subtitle: 'Archipelago Exploration Sim',
    subject: 'IPS',
    subjectFocus: 'Sejarah Nusantara, Geografi Maritim & Ekonomi Dasar',
    gradeRange: 'SD – SMP (Kelas V–IX)',
    genre: 'Exploration Strategy',
    mediaFormat: 'Simulasi Eksplorasi',
    creator: 'Forum Guru IPS Nusantara',
    status: 'coming_soon',
    artworkKey: 'nusantara_voyage',
    accentColor: '#C2410C',
    summary:
      'Berlayar menggunakan kapal Pinisi melintasi kepulauan Nusantara, mempelajari rute rempah, letak geografis provinsi, dan prinsip perdagangan maritim.',
    learningPurpose:
      'Menghidupkan pembelajaran Sejarah, Geografi, dan Ekonomi Indonesia lewat ekspedisi peta maritim sehingga siswa memahami keterhubungan antarwilayah Nusantara.',
    cpStatement:
      'CP IPS Fase C–D: Peserta didik mampu memahami kondisi geografis wilayah Indonesia, keterkaitan sejarah kerajaan maritim dan jalur rempah, serta aktivitas ekonomi produksi, distribusi, dan konsumsi antarwilayah.',
    learningObjectives: [
      'Mengenal kerajaan maritim Nusantara dan peran strategis jalur rempah dalam sejarah.',
      'Memetakan letak pulau, provinsi, iklim tropis, serta potensi sumber daya alam tiap daerah.',
      'Memahami alur kegiatan produksi, distribusi, dan konsumsi melalui simulasi niaga.',
    ],
    learningTopics: [
      'Bab 1: Kerajaan Maritim Nusantara & Jalur Rempah Sejarah',
      'Bab 2: Peta Kepulauan, Iklim Tropis & Sumber Daya Alam Indonesia',
      'Bab 3: Kegiatan Ekonomi: Produksi, Distribusi & Konsumsi',
    ],
    gameRules: [
      'Tentukan rute pelayaran kapal Pinisi antarpelabuhan di peta Nusantara sambil memperhitungkan perbekalan perjalanan.',
      'Selesaikan tantangan sejarah, peta geografis, atau keputusan niaga di setiap pelabuhan yang disinggahi.',
      'Kelola muatan komoditas daerah agar kegiatan distribusi berlangsung efisien dan menguntungkan.',
      'Lengkapi jurnal ekspedisi untuk mencatat wawasan Nusantara yang berhasil ditemukan.',
    ],
    classroomNote:
      'Sangat baik dijadikan pemantik proyek peta tematik atau diskusi kelompok tentang keragaman ekonomi antardaerah.',
    stageCount: 3,
    questionCount: 75,
  },
];

export interface TeacherUploadInput {
  title: string;
  subject: Exclude<PlatformSubject, 'Semua'>;
  gradeRange: string;
  creator: string;
  mediaFormat: string;
  subjectFocus: string;
  learningPurpose: string;
  topicsText: string;
  externalUrl?: string;
}

const TEACHER_APPS_STORAGE_KEY = 'mbsg_teacher_apps_v1';

export function getEntryCpStatement(game: PlatformGameEntry): string {
  if (game.cpStatement && game.cpStatement.trim().length > 0) {
    return game.cpStatement;
  }
  return `CP ${game.subject} (${game.gradeRange}): Peserta didik mampu memahami dan menerapkan konsep ${game.subjectFocus} melalui latihan interaktif secara mandiri maupun terbimbing.`;
}

export function getEntryGameRules(game: PlatformGameEntry): string[] {
  if (Array.isArray(game.gameRules) && game.gameRules.length > 0) {
    return game.gameRules;
  }
  return [
    'Baca tujuan belajar dan petunjuk penggunaan media sebelum memulai aktivitas.',
    'Ikuti setiap interaksi, simulasi, atau pertanyaan yang muncul secara berurutan dengan teliti.',
    'Gunakan umpan balik dari setiap percobaan untuk memperbaiki pemahaman materi.',
    'Catat hasil belajar atau diskusikan temuan bersama guru dan teman kelas.',
  ];
}

export function sanitizeExternalUrl(raw?: string): string | undefined {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function createTeacherAppEntry(input: TeacherUploadInput): PlatformGameEntry {
  const cleanTitle = input.title.trim();
  const cleanCreator = input.creator.trim() || 'Guru Kontributor MBsG';
  const cleanGrade = input.gradeRange.trim() || 'SMP – SMA';
  const cleanFormat = input.mediaFormat.trim() || 'Media Interaktif';
  const cleanFocus = input.subjectFocus.trim() || `Materi ${input.subject}`;
  const cleanPurpose =
    input.learningPurpose.trim() ||
    `Media pembelajaran interaktif mata pelajaran ${input.subject} yang disusun oleh ${cleanCreator}.`;

  const parsedTopics = input.topicsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const learningTopics =
    parsedTopics.length > 0
      ? parsedTopics
      : [`Pokok Materi: ${cleanFocus}`];

  const safeUrl = sanitizeExternalUrl(input.externalUrl);

  return {
    id: `teacher_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title: cleanTitle,
    subtitle: cleanFormat,
    subject: input.subject,
    subjectFocus: cleanFocus,
    gradeRange: cleanGrade,
    genre: cleanFormat,
    mediaFormat: cleanFormat,
    creator: cleanCreator,
    status: safeUrl ? 'external' : 'coming_soon',
    artworkKey: 'teacher_custom',
    accentColor: SUBJECT_ACCENT_MAP[input.subject],
    summary: cleanPurpose,
    learningPurpose: cleanPurpose,
    cpStatement: `CP ${input.subject} (${cleanGrade}): Peserta didik mampu memahami dan menerapkan konsep ${cleanFocus} secara aktif melalui media ${cleanFormat.toLowerCase()}.`,
    learningObjectives: learningTopics.slice(0, 3),
    learningTopics,
    gameRules: [
      'Baca tujuan aplikasi dan capaian pembelajaran di halaman ini sebelum membuka media.',
      'Ikuti petunjuk interaksi atau soal yang tersedia di dalam media pembelajaran secara runtut.',
      'Cermati umpan balik dari setiap percobaan untuk memastikan konsep materi benar-benar dipahami.',
      'Laporkan hasil atau kendala belajar kepada guru pengampu setelah menyelesaikan sesi.',
    ],
    classroomNote: `Diunggah oleh ${cleanCreator} sebagai media ajar ${input.subject} untuk jenjang ${cleanGrade}.`,
    stageCount: Math.max(1, learningTopics.length),
    questionCount: Math.max(10, learningTopics.length * 10),
    externalUrl: safeUrl,
    isTeacherUploaded: true,
  };
}

export function loadTeacherApps(): PlatformGameEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TEACHER_APPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PlatformGameEntry =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.subject === 'string'
    );
  } catch {
    return [];
  }
}

export function saveTeacherApps(apps: PlatformGameEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TEACHER_APPS_STORAGE_KEY, JSON.stringify(apps));
  } catch {
    // ignore storage quota failures
  }
}

export function mergeCatalogGames(
  baseGames: readonly PlatformGameEntry[],
  teacherApps: readonly PlatformGameEntry[]
): PlatformGameEntry[] {
  return [...teacherApps, ...baseGames];
}

export function filterPlatformGames(
  games: readonly PlatformGameEntry[],
  subject: PlatformSubject,
  searchQuery: string
): PlatformGameEntry[] {
  const q = searchQuery.trim().toLowerCase();
  return games.filter((game) => {
    const matchesSubject = subject === 'Semua' || game.subject === subject;
    if (!matchesSubject) return false;
    if (!q) return true;
    return (
      game.title.toLowerCase().includes(q) ||
      game.subject.toLowerCase().includes(q) ||
      game.subjectFocus.toLowerCase().includes(q) ||
      game.creator.toLowerCase().includes(q) ||
      game.summary.toLowerCase().includes(q) ||
      game.learningTopics.some((t) => t.toLowerCase().includes(q))
    );
  });
}
