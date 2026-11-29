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
  learningObjectives: string[];
  learningTopics: string[];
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
    subjectFocus: 'Berpikir Komputasional, Gerbang Logika & Sistem Biner',
    gradeRange: 'SMP – SMA (Kelas VII–X)',
    genre: 'Action Platformer',
    mediaFormat: 'Game Interaktif',
    creator: 'Tim Guru Informatika MBsG',
    status: 'playable',
    artworkKey: 'riftbound',
    accentColor: '#0284C7',
    summary:
      'Jelajahi 3 stage prosedural, buka 30 chest soal per stage untuk mengumpulkan energi dan 1 senjata langka, lalu kalahkan 10 variasi Boss penjaga gerbang.',
    learningPurpose:
      'Membantu siswa melatih logika pemrograman dan konsep inti Informatika secara aktif. Siswa perlu memahami materi tiap stage agar mampu membuka peti energi, merancang strategi senjata, dan menyelesaikan misi tanpa hafalan pasif.',
    learningObjectives: [
      'Menerapkan empat pilar Berpikir Komputasional, simbol flowchart, serta pembacaan pseudocode dalam menyelesaikan tantangan.',
      'Menentukan keluaran rangkaian Gerbang Logika (AND, OR, NOT, XOR, NAND, NOR) dan menyederhanakan ekspresi Boolean.',
      'Mengonversi bilangan desimal, biner, dan heksadesimal serta memahami representasi karakter ASCII dan operasi bitwise.',
    ],
    learningTopics: [
      'Stage 1: Dekomposisi, Abstraksi, Pengenalan Pola, Flowchart & Pseudocode',
      'Stage 2: Gerbang Logika (AND, OR, NOT, XOR, NAND, NOR) & Aljabar Boolean',
      'Stage 3: Sistem Biner, Konversi Desimal–Heksadesimal, ASCII & Bitwise',
    ],
    classroomNote:
      'Cocok digunakan sebagai latihan mandiri 20–30 menit setelah penjelasan materi. Guru dapat meminta siswa membaca Panduan Materi di tiap stage terlebih dahulu, lalu meninjau akurasi jawaban melalui menu Progres Siswa.',
    stageCount: 3,
    questionCount: 90,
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
    learningObjectives: learningTopics.slice(0, 3),
    learningTopics,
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
