// ============================================================
// RIFTBOUND: SLAYER CORPS — World Lore, 9-Stage Descent Map
// & The 200-Year Abyssal Truth Chronicle
// ============================================================

import type { StageKey } from '../types';

export type WorldLayerEnvironment =
  | 'sky_islands'
  | 'surface'
  | 'subterranean_tunnel'
  | 'deep_cavern'
  | 'abyssal_core';

export interface WorldStageLoreEntry {
  stageNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  stageKey?: StageKey;
  playableNow: boolean;
  title: string;
  zoneName: string;
  depthMeters: number;
  depthLabel: string;
  environment: WorldLayerEnvironment;
  environmentLabel: string;
  exitLandmark: string;
  informaticsTopic: string;
  mcBelief: string;
  loreSummary: string;
  clueFound: string;
  accentHex: string;
}

export interface PrologueChapter {
  id: string;
  chapterCode: string;
  altitudeLabel: string;
  title: string;
  body: string;
  highlight: string;
}

export interface StageClearLoreNote {
  stageKey: StageKey;
  badge: string;
  title: string;
  depthTransition: string;
  narrative: string;
  nextObjective: string;
}

export const FLOATING_ISLANDS_LAYER = {
  altitudeMeters: 2400,
  altitudeLabel: '+2.400 m',
  name: 'Kepulauan Awan & Benteng Slayer Corps',
  summary:
    'Tempat umat manusia bertahan hidup di atas awan setelah daratan bawah hancur oleh polusi Mana berlebihan 200 tahun lalu. Kota-kota melayang ini ditopang oleh mesin Core misterius milik Slayer Corps.',
  doctrineSummary:
    'Doktrin resmi yang diajarkan kepada seluruh kadet: Naga Abyssal adalah monster penyebab polusi Mana, dan Hero 200 tahun lalu menyelamatkan manusia dengan menyegelnya.',
};

export const WORLD_STAGE_LORE: readonly WorldStageLoreEntry[] = [
  {
    stageNumber: 1,
    stageKey: 'stage_1',
    playableNow: true,
    title: 'Permukaan Tercemar & Zona Jatuh Pod',
    zoneName: 'PERMUKAAN TERCEMAR · 0 m',
    depthMeters: 0,
    depthLabel: '0 m',
    environment: 'surface',
    environmentLabel: 'Permukaan Darat (Langit Terbuka & Pulau Awan di Kejauhan)',
    exitLandmark: 'Mulut Goa Bawah Tanah',
    informaticsTopic: 'Berpikir Komputasional · Bag. 1 (4 Pilar, Flowchart & Pseudocode)',
    mcBelief: 'Masih memercayai sebagian doktrin bahwa sumber polusi Mana berasal dari bawah tanah.',
    loreSummary:
      'MC bergabung ke Slayer Corps lalu dikirim turun menuju permukaan menggunakan Drop Pod. Alih-alih kembali melapor ke Pulau Awan, MC memilih kabur ke daratan yang hancur untuk menelusuri mulut goa terlarang di ujung reruntuhan.',
    clueFound:
      'Di depan Mulut Goa, udara Mana justru terasa lebih tipis ke arah dalam—seolah sesuatu di dasar bumi masih mencoba menyedot kelebihan Mana dari permukaan.',
    accentHex: '#D97706',
  },
  {
    stageNumber: 2,
    stageKey: 'stage_2',
    playableNow: true,
    title: 'Terowongan Bawah Tanah',
    zoneName: 'TEROWONGAN BAWAH TANAH · -450 m',
    depthMeters: -450,
    depthLabel: '-450 m',
    environment: 'subterranean_tunnel',
    environmentLabel: 'Dalam Tanah (Langit-Langit Batu, Stalaktit & Pipa Tambang)',
    exitLandmark: 'Poros Lift Tambang Tua',
    informaticsTopic: 'Berpikir Komputasional · Bag. 2 (Struktur Kendali, Trace Table & Bubble Sort)',
    mcBelief: 'Mulai curiga mengapa fasilitas tambang tua Slayer Corps justru tersembunyi di bawah tanah.',
    loreSummary:
      'Memasuki mulut goa, langit hilang sepenuhnya digantikan langit-langit batu gelap, stalaktit, dan terowongan bekas penggalian Slayer Corps. Pipa ekstraktor tua masih mengalirkan cahaya biru pucat menuju permukaan.',
    clueFound:
      'Senjata dan Core milik MC ikut bergetar setiap mendekati urat kristal gelap di dinding terowongan—frekuensinya identik dengan residu Naga Abyssal.',
    accentHex: '#0284C7',
  },
  {
    stageNumber: 3,
    stageKey: 'stage_3',
    playableNow: true,
    title: 'Gua Kristal Abyssal',
    zoneName: 'GUA KRISTAL ABYSSAL · -1.100 m',
    depthMeters: -1100,
    depthLabel: '-1.100 m',
    environment: 'deep_cavern',
    environmentLabel: 'Gua Obsidian Dalam (Langit-Langit Kristal & Segel Kuno)',
    exitLandmark: 'Celah Jurang Strata Keempat',
    informaticsTopic: 'Gerbang Logika & Aljabar Boolean · Bag. 1 (AND, OR, NOT, XOR, De Morgan)',
    mcBelief: 'Menyadari bahwa catatan resmi Slayer Corps menyembunyikan sifat asli teknologi Core mereka.',
    loreSummary:
      'Lebih dalam lagi di bawah tanah, batu obsidian dipenuhi urat kristal ungu yang menyerap kabut Mana beracun di sekitarnya. Prasasti batu tua bertuliskan simbol Hero justru dipasang menghadap ke luar, bukan ke dalam.',
    clueFound:
      'Arsip biner kuno di dinding gua mengonfirmasi: Core yang membuat Pulau Awan tetap melayang ternyata dipahat dari serpihan tubuh Naga Abyssal.',
    accentHex: '#7C3AED',
  },
  {
    stageNumber: 4,
    stageKey: 'stage_4',
    playableNow: true,
    title: 'Aqueduct Mana Beku',
    zoneName: 'SALURAN MANA BEKU · -1.750 m',
    depthMeters: -1750,
    depthLabel: '-1.750 m',
    environment: 'subterranean_tunnel',
    environmentLabel: 'Terowongan Saluran Kuno Bawah Tanah',
    exitLandmark: 'Pintu Air Bawah Bumi',
    informaticsTopic: 'Kecerdasan Artifisial (AI) — Cara Kerja, Prompt & Cek Halusinasi',
    mcBelief: 'Menguji hipotesis apakah polusi Mana berasal dari kebocoran, bukan serangan monster.',
    loreSummary:
      'Terowongan panjang berisi aliran Mana yang mengkristal akibat kelebihan muatan selama dua abad. Saluran kuno yang dulu mengalirkan kelebihan Mana ke sarang Naga kini tersumbat total.',
    clueFound:
      'Sebelum 200 tahun lalu, dunia bawah pernah subur karena kelebihan Mana selalu terserap seimbang melalui jaringan terowongan ini.',
    accentHex: '#0891B2',
  },
  {
    stageNumber: 5,
    stageKey: 'stage_5',
    playableNow: true,
    title: 'Bengkel Ekstraksi Core Lama',
    zoneName: 'BENGKEL CORE SLAYER · -2.350 m',
    depthMeters: -2350,
    depthLabel: '-2.350 m',
    environment: 'subterranean_tunnel',
    environmentLabel: 'Kompleks Industri Bawah Tanah',
    exitLandmark: 'Terowongan Rel Bawah',
    informaticsTopic: 'Keamanan Siber (Cyber Security) — Password, 2FA, Phishing & Privasi',
    mcBelief: 'Yakin bahwa teknologi kebanggaan Pulau Awan berdiri di atas tubuh makhluk yang mereka kutuk.',
    loreSummary:
      'Laboratorium rahasia generasi pertama Slayer Corps di kedalaman bumi. Di sini fragmen sisik dan tulang Naga Abyssal dipotong menjadi reaktor Core agar manusia bisa menyerap dan mengendalikan energi tanpa kehadiran Hero.',
    clueFound:
      'Cetak biru Core membuktikan kemampuan alat Slayer Corps—mulai dari senjata, perisai, hingga penopang Pulau Awan—semuanya meniru daya serap Mana milik Naga Abyssal.',
    accentHex: '#2563EB',
  },
  {
    stageNumber: 6,
    playableNow: false,
    title: 'Katakomba Prajurit Era Hero',
    zoneName: 'KATAKOMBA ERA HERO · -2.950 m',
    depthMeters: -2950,
    depthLabel: '-2.950 m',
    environment: 'deep_cavern',
    environmentLabel: 'Makam Batu Bawah Tanah',
    exitLandmark: 'Gerbang Monumen Perang',
    informaticsTopic: 'Slot Materi Pembelajaran Baru · Stage 6 (Segera Hadir)',
    mcBelief: 'Mempertanyakan mengapa manusia zaman dulu mampu memakai sihir tanpa mesin Core.',
    loreSummary:
      'Makam para penyihir manusia dari masa 200 tahun lalu. Ukiran batu memperlihatkan manusia bertarung berdampingan dengan Hero yang memancarkan aura Mana lembut seperti matahari kedua.',
    clueFound:
      'Manusia zaman dulu hanya bisa memakai sihir karena pancaran Mana tak terbatas milik Hero memberi tubuh mereka toleransi Mana alami. Tanpa Hero, tubuh manusia tidak lagi tahan terhadap Mana liar.',
    accentHex: '#4F46E5',
  },
  {
    stageNumber: 7,
    playableNow: false,
    title: 'Jembatan Hukum Alam Retak',
    zoneName: 'RETAKAN HUKUM ALAM · -3.550 m',
    depthMeters: -3550,
    depthLabel: '-3.550 m',
    environment: 'deep_cavern',
    environmentLabel: 'Jurang Tektonik Bawah Bumi',
    exitLandmark: 'Tangga Spiral Menuju Inti',
    informaticsTopic: 'Slot Materi Pembelajaran Baru · Stage 7 (Segera Hadir)',
    mcBelief: 'Mulai melihat Hero dan Naga Abyssal bukan sebagai kebaikan melawan kejahatan, melainkan dua kutub alam.',
    loreSummary:
      'Jurang raksasa tempat gravitasi dan arus Mana saling bertabrakan. Batu-batu melayang liar ke segala arah—fenomena yang persis sama dengan bagaimana Pulau Awan tercipta ketika keseimbangan dunia pecah.',
    clueFound:
      'Prasasti kuno menyebut dua entitas penciptaan: Sang Pemancar (Hero) dan Sang Penyerap (Naga Abyssal), pasangan sejati yang diciptakan agar hukum alam tetap seimbang.',
    accentHex: '#9333EA',
  },
  {
    stageNumber: 8,
    playableNow: false,
    title: 'Koridor Rantai Segel 200 Tahun',
    zoneName: 'KORIDOR RANTAI SEGEL · -4.150 m',
    depthMeters: -4150,
    depthLabel: '-4.150 m',
    environment: 'abyssal_core',
    environmentLabel: 'Lorong Rantai Rune Bawah Inti',
    exitLandmark: 'Gerbang Ruang Segel Utama',
    informaticsTopic: 'Slot Materi Pembelajaran Baru · Stage 8 (Segera Hadir)',
    mcBelief: 'Mengetahui pilihan keliru sang Hero di akhir perang dua abad silam.',
    loreSummary:
      'Rantai cahaya kolosal membentang di langit-langit gua yang gelap pekat, menambatkan aura gelap yang masih berdenyut lemah. Rekaman memori terakhir sang Hero tersimpan di pilar penjaga koridor.',
    clueFound:
      'Lelah akan siklus perang abadi, sang Hero memilih menghentikan siklus dengan menyegel Naga Abyssal lalu menghilang—tanpa menyadari bahwa dunia tidak pernah bisa bertahan tanpa entitas penyerap Mana.',
    accentHex: '#C026D3',
  },
  {
    stageNumber: 9,
    playableNow: false,
    title: 'Ruang Segel Naga Abyssal',
    zoneName: 'RUANG SEGEL ABYSSAL · -4.800 m',
    depthMeters: -4800,
    depthLabel: '-4.800 m',
    environment: 'abyssal_core',
    environmentLabel: 'Kubah Inti Terdalam Bawah Bumi',
    exitLandmark: 'Kebenaran Akhir Dunia Riftbound',
    informaticsTopic: 'Stage Puncak & Tantangan Lintas Materi (Segera Hadir)',
    mcBelief: 'Doktrin Hero runtuh total: bukan Naga Abyssal penyebab polusi Mana, melainkan terputusnya keseimbangan alam.',
    loreSummary:
      'Di dasar terdalam bumi, MC berdiri di hadapan ruang segel Naga Abyssal yang tubuhnya retak dan fragmennya diambil menjadi Core manusia. Di sinilah seluruh kebenaran 200 tahun lalu terungkap sepenuhnya.',
    clueFound:
      'Hero (penghasil Mana) & Naga Abyssal (penyerap Mana) adalah pasangan sejati penyeimbang alam. Menyegel Naga Abyssal membuat tak ada lagi penyerap Mana dan manusia tak lagi didampingi Hero—menghancurkan daratan bawah dan memaksa manusia mengungsi ke Pulau Awan.',
    accentHex: '#DC2626',
  },
];

export const PROLOGUE_CHAPTERS: readonly PrologueChapter[] = [
  {
    id: 'floating_islands',
    chapterCode: 'ARSIP 01 · +2.400 M',
    altitudeLabel: 'Pulau Terbang di Atas Awan',
    title: 'DUNIA YANG MENGUNGSI KE LANGIT',
    body: 'Dua ratus tahun setelah Perang Besar, permukaan bumi hancur oleh polusi Mana beracun. Sisa umat manusia kini bertahan hidup di atas awan, menumpang pulau-pulau terbang yang ditopang teknologi Core milik Slayer Corps.',
    highlight: 'Daratan bawah dinyatakan terlarang bagi warga biasa.',
  },
  {
    id: 'hero_doctrine',
    chapterCode: 'ARSIP 02 · DOKTRIN RESMI',
    altitudeLabel: 'Akademi Slayer Corps',
    title: 'DOKTRIN SANG HERO & NAGA ABYSSAL',
    body: 'Setiap rekrutan Slayer Corps diajarkan satu dogma: Naga Abyssal adalah monster penyebab polusi Mana, dan sang Hero 200 tahun lalu menyelamatkan umat manusia dengan menyegelnya di kedalaman bumi.',
    highlight: 'Namun ada satu kejanggalan yang tak pernah dijelaskan para komandan...',
  },
  {
    id: 'drop_pod_escape',
    chapterCode: 'ARSIP 03 · 0 M (PERMUKAAN)',
    altitudeLabel: 'Peluncuran Drop Pod',
    title: 'MEMBELOT KE DARATAN BAWAH',
    body: 'Setelah bergabung dengan Slayer Corps dan diterjunkan ke permukaan melalui Drop Pod, kamu memutuskan memutus sinyal komando dan kabur ke darat. Tujuanmu jelas: menemukan Mulut Goa di ujung reruntuhan permukaan.',
    highlight: 'Di balik goa itulah terowongan menuju 9 lapisan kedalaman dimulai.',
  },
  {
    id: 'mission_descent',
    chapterCode: 'ARSIP 04 · MISI PENURUNAN',
    altitudeLabel: 'Stage 1 (Permukaan) → Stage 2–9 (Bawah Tanah)',
    title: 'BERTAHAN, BUKA CHEST, UNGKAP KEBENARAN',
    body: 'Bekali dirimu dengan memecahkan Chest soal materi pembelajaran di tiap lapisan untuk mengumpulkan Upgrade Core, memulihkan energi, mengustomisasi senjata & armor, dan mematahkan Segel Boss penjaga Mulut Goa agar bisa melaju lebih dalam.',
    highlight: 'Bersiaplah—Drop Pod siap menghantam permukaan!',
  },
];

export const STAGE_CLEAR_LORE: Record<StageKey, StageClearLoreNote> = {
  stage_1: {
    stageKey: 'stage_1',
    badge: 'CATATAN PENEMUAN · AKHIR STAGE 1 (0 M)',
    title: 'Mulut Goa Bawah Tanah Ditemukan',
    depthTransition: 'Permukaan (0 m) → Terowongan Bawah Tanah (-450 m)',
    narrative:
      'Setelah kabur dari Drop Pod dan menumbangkan penjaga reruntuhan permukaan, kamu akhirnya tiba di depan Mulut Goa raksasa. Anehnya, kabut polusi Mana justru tersedot masuk perlahan ke dalam kegelapan terowongan—berlawanan dengan doktrin Slayer Corps.',
    nextObjective:
      'Masuki Mulut Goa untuk turun ke Stage 2: Terowongan Bawah Tanah (-450 m).',
  },
  stage_2: {
    stageKey: 'stage_2',
    badge: 'CATATAN PENEMUAN · AKHIR STAGE 2 (-450 M)',
    title: 'Resonansi Core Slayer Corps di Dalam Terowongan',
    depthTransition: 'Terowongan Bawah Tanah (-450 m) → Gua Kristal Abyssal (-1.100 m)',
    narrative:
      'Di kedalaman terowongan berlangit-langit batu, Core energi di senjatamu bergetar keras setiap melewati urat kristal gelap. Terowongan ini bukan sarang monster—melainkan bekas tambang rahasia tempat Slayer Corps memanen fragmen misterius dari dasar bumi.',
    nextObjective:
      'Turun melewati poros lift tua menuju Stage 3: Gua Kristal Abyssal (-1.100 m).',
  },
  stage_3: {
    stageKey: 'stage_3',
    badge: 'CATATAN PENEMUAN · AKHIR STAGE 3 (-1.100 M)',
    title: 'Jejak Fragmen Naga Abyssal & Segel 200 Tahun',
    depthTransition: 'Gua Kristal Abyssal (-1.100 m) → Aqueduct Mana Beku (-1.750 m)',
    narrative:
      'Arsip kuno di dinding Gua Kristal menyingkap fakta mengejutkan: Core yang dipakai Slayer Corps dan menopang Pulau Awan sebenarnya terbuat dari sisa tubuh Naga Abyssal yang memiliki daya serap Mana.',
    nextObjective:
      'Turun menuju Stage 4: Aqueduct Mana Beku (-1.750 m) untuk menguasai materi Kecerdasan Artifisial (AI)!',
  },
  stage_4: {
    stageKey: 'stage_4',
    badge: 'CATATAN PENEMUAN · AKHIR STAGE 4 (-1.750 M)',
    title: 'Saluran Keseimbangan Mana Dua Abad Silam',
    depthTransition: 'Aqueduct Mana Beku (-1.750 m) → Bengkel Ekstraksi Core Lama (-2.350 m)',
    narrative:
      'Jaringan saluran beku ini membuktikan bahwa dunia bawah dulu subur dan seimbang sebelum penyegelan terjadi. Di balik pintu air bawah bumi, tercium jejak fasilitas rahasia pertama Slayer Corps.',
    nextObjective:
      'Lanjut ke Stage 5: Bengkel Ekstraksi Core Lama (-2.350 m) dengan tantangan materi Keamanan Siber (Cyber Security)!',
  },
  stage_5: {
    stageKey: 'stage_5',
    badge: 'CATATAN PENEMUAN · AKHIR STAGE 5 (-2.350 M)',
    title: 'Cetak Biru Rahasia Teknologi Core Slayer Corps',
    depthTransition: 'Bengkel Ekstraksi Core (-2.350 m) → Menuju Strata 6–9 (-4.800 m)',
    narrative:
      'Cetak biru di bengkel rahasia ini mengonfirmasi bahwa seluruh senjata, perisai, dan reaktor Pulau Awan meniru daya serap Mana milik Naga Abyssal. Kamu telah menuntaskan seluruh 5 stage aktif—lapisan 6 hingga 9 menanti di pembaruan berikutnya!',
    nextObjective:
      'Buka Peta Kedalaman & Kronik Dunia (Stage 1–9) di Lobi atau tinjau Laporan Belajar lengkapmu!',
  },
};

export const ABYSSAL_TRUTH_CHRONICLE = {
  spoilerWarning:
    'Bagian ini memuat kebenaran penuh yang baru ditemukan MC di Stage 9 (-4.800 m). Buka jika ingin memahami keseluruhan alur dunia Riftbound.',
  title: 'Kebenaran 200 Tahun Lalu: Runtuhnya Hukum Keseimbangan Alam',
  doctrineVsTruth: [
    {
      label: 'Doktrin Resmi Slayer Corps (Dipercaya MC di Awal)',
      text: 'Naga Abyssal adalah sumber polusi Mana yang merusak bumi, sehingga sang Hero terpaksa menyegelnya demi menyelamatkan manusia.',
    },
    {
      label: 'Fakta Sebenarnya di Stage 9 (-4.800 m)',
      text: 'Justru penyegelan Naga Abyssal oleh sang Hero yang memicu polusi Mana berlebihan dan menghancurkan daratan bawah!',
    },
  ],
  pillars: [
    {
      title: '1. Pasangan Sejati Penyeimbang Hukum Alam',
      body: 'Sang Hero dan Naga Abyssal aslinya diciptakan untuk saling mengimbangi hukum alam. Hero memiliki energi Mana tak terbatas dan memancarkan Mana ke sekelilingnya, sementara Naga Abyssal memiliki kemampuan menyerap (absorb) kelebihan Mana agar dunia tidak pernah jenuh.',
    },
    {
      title: '2. Mengapa Manusia Zaman Dulu Bisa Memakai Sihir',
      body: 'Pancaran energi Hero membuat manusia yang hidup di dekatnya memperoleh toleransi Mana alami sehingga mereka mampu menggunakan sihir dengan aman. Ketika Hero memilih menghentikan siklus abadi peperangan dengan menyegel Naga Abyssal lalu menghilang, tidak ada lagi entitas yang menyedot kelebihan Mana sekaligus tidak ada lagi Hero yang mendampingi manusia.',
    },
    {
      title: '3. Kehancuran Dunia Bawah & Pengungsian ke Pulau Terbang',
      body: 'Akibat hilangnya keseimbangan tersebut, Mana liar menumpuk menjadi polusi ekstrem yang menghancurkan dunia bawah. Umat manusia yang kehilangan kemampuan sihir alaminya terpaksa mengungsi ke atas awan dan hidup di pulau-pulau terbang.',
    },
    {
      title: '4. Rahasia Kelam Teknologi Core Slayer Corps',
      body: 'Di kedalaman bumi, MC akhirnya sadar bahwa teknologi modern manusia dan senjata Slayer Corps sebenarnya bekerja memanfaatkan daya serap Naga Abyssal—diambil dari fragmen dan sisa-sisa tubuh Naga Abyssal yang dijadikan Core.',
    },
  ],
};

export function getStageDepthLabel(stageNumber: number): string {
  const found = WORLD_STAGE_LORE.find((s) => s.stageNumber === stageNumber);
  return found ? found.depthLabel : '0 m';
}
