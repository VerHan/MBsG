// ============================================================
// MBsG PLATFORM (Mari Belajar sambil Gaming) — Game Catalog
// Extensible multi-game registry: to add a new educational game,
// simply append a new PlatformGameEntry object to PLATFORM_GAMES.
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
  | 'nusantara_voyage';

export interface PlatformGameEntry {
  id: string;
  title: string;
  subtitle: string;
  subject: Exclude<PlatformSubject, 'Semua'>;
  subjectFocus: string;
  gradeRange: string;
  genre: string;
  status: 'playable' | 'coming_soon';
  artworkKey: GameArtworkKey;
  accentColor: string;
  summary: string;
  learningTopics: string[];
  stageCount: number;
  questionCount: number;
}

export const PLATFORM_SUBJECTS: readonly PlatformSubject[] = [
  'Semua',
  'Informatika',
  'Matematika',
  'IPA',
  'Bahasa Inggris',
  'IPS',
];

export const PLATFORM_GAMES: readonly PlatformGameEntry[] = [
  {
    id: 'riftbound',
    title: 'Riftbound: Slayer Corps',
    subtitle: '2D Pixel Action Platformer',
    subject: 'Informatika',
    subjectFocus: 'Berpikir Komputasional, Gerbang Logika & Sistem Biner',
    gradeRange: 'SMP – SMA (Kelas VII–X)',
    genre: 'Action Platformer',
    status: 'playable',
    artworkKey: 'riftbound',
    accentColor: '#38BDF8',
    summary:
      'Jelajahi 3 stage prosedural, buka 30 chest soal per stage untuk mengumpulkan energi dan 1 senjata langka, lalu kalahkan 10 variasi Boss penjaga gerbang.',
    learningTopics: [
      'Stage 1: Dekomposisi, Abstraksi, Pengenalan Pola, Flowchart & Pseudocode',
      'Stage 2: Gerbang Logika (AND, OR, NOT, XOR, NAND, NOR) & Aljabar Boolean',
      'Stage 3: Sistem Biner, Konversi Desimal–Heksadesimal, ASCII & Bitwise',
    ],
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
    status: 'coming_soon',
    artworkKey: 'math_quest',
    accentColor: '#F59E0B',
    summary:
      'Tempa artefak bintang dengan menyeimbangkan rasio pecahan, menyusun persamaan aljabar, dan menghitung luas serta volume bangun ruang secara interaktif.',
    learningTopics: [
      'Operasi Pecahan, Persentase & Perbandingan Senilai',
      'Persamaan & Pertidaksamaan Linear Satu Variabel',
      'Sudut, Pythagoras, Luas & Volume Bangun Geometri',
    ],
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
    status: 'coming_soon',
    artworkKey: 'bio_lab',
    accentColor: '#10B981',
    summary:
      'Lindungi benteng sel dari serangan patogen sambil mengatur fungsi mitokondria, kloroplas, membran sel, dan aliran nutrisi dalam organisme hidup.',
    learningTopics: [
      'Organel Sel Hewan & Tumbuhan beserta Fungsinya',
      'Proses Fotosintesis, Respirasi Sel & Transport Membran',
      'Sistem Peredaran Darah, Pernapasan & Imunitas Tubuh',
    ],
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
    status: 'coming_soon',
    artworkKey: 'chrono_lexicon',
    accentColor: '#EAB308',
    summary:
      'Perbaiki garis waktu perpustakaan kuno dengan memilih struktur kalimat tenses yang tepat, memecahkan teka-teki kosakata, dan memahami teks cerita.',
    learningTopics: [
      'Simple Present, Past, Future & Continuous Tenses',
      'Academic Vocabulary, Idioms & Context Clues',
      'Main Idea, Inference & Reading Comprehension',
    ],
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
    status: 'coming_soon',
    artworkKey: 'atom_lab',
    accentColor: '#A855F7',
    summary:
      'Gabungkan unsur kimia pada lintasan reaktor untuk membentuk molekul stabil, mengenali golongan tabel periodik, dan menyetarakan reaksi kimia.',
    learningTopics: [
      'Lambang Unsur, Nomor Atom & Golongan Tabel Periodik',
      'Ikatan Ion, Ikatan Kovalen & Struktur Elektron Valensi',
      'Skala pH Asam-Basa & Penyetaraan Persamaan Reaksi',
    ],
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
    status: 'coming_soon',
    artworkKey: 'nusantara_voyage',
    accentColor: '#F97316',
    summary:
      'Berlayar menggunakan kapal Pinisi melintasi kepulauan Nusantara, mempelajari rute rempah, letak geografis provinsi, dan prinsip perdagangan maritim.',
    learningTopics: [
      'Kerajaan Maritim Nusantara & Jalur Rempah Sejarah',
      'Peta Kepulauan, Iklim Tropis & Sumber Daya Alam Indonesia',
      'Kegiatan Ekonomi: Produksi, Distribusi & Konsumsi',
    ],
    stageCount: 3,
    questionCount: 75,
  },
];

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
      game.summary.toLowerCase().includes(q) ||
      game.learningTopics.some((t) => t.toLowerCase().includes(q))
    );
  });
}
