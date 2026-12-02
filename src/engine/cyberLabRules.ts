export type PasswordVerdict =
  | 'KOSONG'
  | 'SANGAT LEMAH'
  | 'LEMAH'
  | 'CUKUP'
  | 'KUAT'
  | 'SANGAT KUAT';

export interface PasswordAnalysis {
  length: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigits: boolean;
  hasSymbols: boolean;
  charsetSize: number;
  rawEntropyBits: number;
  effectiveEntropyBits: number;
  isCommonPattern: boolean;
  crackTimeLabel: string;
  verdict: PasswordVerdict;
  advice: string;
}

const COMMON_WEAK_PASSWORDS = new Set([
  '123456',
  '12345678',
  '123456789',
  '1234567890',
  '000000',
  '111111',
  'password',
  'password123',
  'qwerty',
  'qwerty123',
  'admin',
  'admin123',
  'indonesia',
  'bismillah',
  'sayang',
  'rahasia',
  'pelajar123',
  'sekolah123',
]);

function isPredictablePassword(raw: string): boolean {
  const lowered = raw.toLowerCase().trim();
  if (COMMON_WEAK_PASSWORDS.has(lowered)) return true;
  if (/^(.)\1+$/.test(lowered)) return true;
  if (/^\d{1,8}$/.test(lowered)) return true;
  if ('01234567890'.includes(lowered) || 'abcdefghijklmnopqrstuvwxyz'.includes(lowered)) {
    return true;
  }
  return false;
}

function estimateGpuCrackTime(effectiveBits: number): string {
  if (effectiveBits <= 0) return '—';
  // Assume fast offline GPU rig: ~10^10 guesses/sec (~33.2 bits/sec), average half keyspace (bits - 1).
  const avgSeconds = Math.pow(2, Math.max(0, effectiveBits - 1)) / 1e10;
  if (avgSeconds < 1) return '< 1 detik (Instan!)';
  if (avgSeconds < 60) return `~${Math.round(avgSeconds)} detik`;
  if (avgSeconds < 3600) return `~${Math.round(avgSeconds / 60)} menit`;
  if (avgSeconds < 86400) return `~${Math.round(avgSeconds / 3600)} jam`;
  if (avgSeconds < 86400 * 30) return `~${Math.round(avgSeconds / 86400)} hari`;
  if (avgSeconds < 86400 * 365) return `~${Math.round(avgSeconds / (86400 * 30))} bulan`;
  const years = avgSeconds / (86400 * 365);
  if (years < 1000) return `~${Math.round(years)} tahun`;
  if (years < 1e6) return `~${Math.round(years / 1000)} ribu tahun`;
  return 'Jutaan tahun+';
}

export function analyzePasswordStrength(password: string): PasswordAnalysis {
  const length = password.length;
  if (length === 0) {
    return {
      length: 0,
      hasLower: false,
      hasUpper: false,
      hasDigits: false,
      hasSymbols: false,
      charsetSize: 0,
      rawEntropyBits: 0,
      effectiveEntropyBits: 0,
      isCommonPattern: false,
      crackTimeLabel: '—',
      verdict: 'KOSONG',
      advice: 'Ketik contoh sandi uji (bukan sandi aslimu) untuk melihat hitungan entropinya.',
    };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigits = /\d/.test(password);
  const hasSymbols = /[^a-zA-Z0-9]/.test(password);

  const charsetSize =
    (hasLower ? 26 : 0) +
    (hasUpper ? 26 : 0) +
    (hasDigits ? 10 : 0) +
    (hasSymbols ? 32 : 0);

  const rawEntropyBits =
    charsetSize > 0 ? Math.round(length * Math.log2(charsetSize) * 10) / 10 : 0;
  const isCommonPattern = isPredictablePassword(password);
  const effectiveEntropyBits = isCommonPattern
    ? Math.min(rawEntropyBits, 18)
    : rawEntropyBits;

  let verdict: PasswordVerdict = 'SANGAT LEMAH';
  if (effectiveEntropyBits >= 80 && length >= 12) {
    verdict = 'SANGAT KUAT';
  } else if (effectiveEntropyBits >= 60 && length >= 10) {
    verdict = 'KUAT';
  } else if (effectiveEntropyBits >= 42) {
    verdict = 'CUKUP';
  } else if (effectiveEntropyBits >= 28) {
    verdict = 'LEMAH';
  }

  let advice =
    'Sangat bagus! Gabungan panjang >= 12 karakter dengan variasi huruf, angka, dan simbol membuat brute force praktis mustahil.';
  if (isCommonPattern) {
    advice =
      'Sandi ini masuk pola umum/kamus! Peretas mencobanya di detik pertama. Ganti dengan passphrase 4 kata acak + simbol.';
  } else if (length < 12) {
    advice =
      'Perpanjang minimal 12 karakter! Panjang karakter lebih cepat menaikkan entropi daripada sandi pendek yang rumit.';
  } else if (!hasUpper || !hasDigits || !hasSymbols) {
    advice =
      'Panjangnya sudah oke. Tambahkan kombinasi huruf kapital, angka, atau simbol agar ruang kombinasinya (N) makin besar.';
  }

  return {
    length,
    hasLower,
    hasUpper,
    hasDigits,
    hasSymbols,
    charsetSize,
    rawEntropyBits,
    effectiveEntropyBits,
    isCommonPattern,
    crackTimeLabel: estimateGpuCrackTime(effectiveEntropyBits),
    verdict,
    advice,
  };
}

export type TwoFaMethodId = 'none' | 'sms_otp' | 'totp_app' | 'passkey_fido2';

export interface TwoFaMethodSpec {
  id: TwoFaMethodId;
  label: string;
  everydayExample: string;
  blocksStolenPassword: boolean;
  resistsSimSwap: boolean;
  resistsFakePhishingDomain: boolean;
  summary: string;
}

export const TWO_FA_METHODS: readonly TwoFaMethodSpec[] = [
  {
    id: 'none',
    label: 'Tanpa 2FA',
    everydayExample: 'Cuma pakai username & password saja.',
    blocksStolenPassword: false,
    resistsSimSwap: false,
    resistsFakePhishingDomain: false,
    summary:
      'Begitu password bocor atau ditebak, pencuri akun bisa langsung masuk tanpa hambatan.',
  },
  {
    id: 'sms_otp',
    label: 'OTP via SMS',
    everydayExample: 'Kode 6 angka dikirim lewat SMS ke nomor HP.',
    blocksStolenPassword: true,
    resistsSimSwap: false,
    resistsFakePhishingDomain: false,
    summary:
      'Jauh lebih baik dari tanpa 2FA, tetapi masih rentan jika kartu SIM dibajak (SIM Swapping) atau kamu tertipu mengetik OTP di web palsu.',
  },
  {
    id: 'totp_app',
    label: 'Authenticator App (TOTP)',
    everydayExample: 'Kode 6 angka di Google Authenticator / Authy yang berganti tiap 30 detik.',
    blocksStolenPassword: true,
    resistsSimSwap: true,
    resistsFakePhishingDomain: false,
    summary:
      'Aman dari pembajakan kartu SIM karena kode dibuat lokal di HP-mu. Tetap jangan pernah mengetik kodenya di situs palsu!',
  },
  {
    id: 'passkey_fido2',
    label: 'Passkey / Security Key',
    everydayExample: 'Login pakai sidik jari/Face ID HP atau kunci USB yang terikat domain resmi.',
    blocksStolenPassword: true,
    resistsSimSwap: true,
    resistsFakePhishingDomain: true,
    summary:
      'Paling tahan phishing! Perangkat otomatis memeriksa nama domain asli, sehingga login tidak akan jalan di situs tiruan.',
  },
];

export interface CyberHotspot {
  id: string;
  label: string;
  snippet: string;
  isThreat: boolean;
  category: string;
  explanation: string;
  safeAction: string;
}

export interface CyberInspectionCase {
  id: string;
  title: string;
  channel: string;
  scenario: string;
  hotspots: readonly CyberHotspot[];
}

export const CYBER_INSPECTION_CASES: readonly CyberInspectionCase[] = [
  {
    id: 'wa_courier_apk',
    title: 'Kasus 1: Chat WhatsApp Kurir Paket',
    channel: 'WhatsApp (Smishing & Malware)',
    scenario:
      'Kamu menerima pesan dari nomor tak dikenal yang mengaku kurir paket sambil mengirim lampiran file.',
    hotspots: [
      {
        id: 'c1_h1',
        label: 'Pengirim: +62 819-xxxx (Nomor Pribadi Tidak Dikenal)',
        snippet: '"Halo kak, kurir paket nih. Alamat rumah kakak kurang jelas di sistem."',
        isThreat: false,
        category: 'Info Awal (Perlu Dicek)',
        explanation:
          'Kurir asli memang kadang menghubungi lewat nomor pribadi, jadi nomor asing saja belum tentu penipuan — yang berbahaya adalah jika meminta instal aplikasi atau kode OTP.',
        safeAction: 'Tetap waspada, cek status paket langsung di aplikasi belanja resmi.',
      },
      {
        id: 'c1_h2',
        label: 'Lampiran File: Resi_Paket_JNE.apk (4,2 MB)',
        snippet: '"Tolong klik & install foto resi ini biar paket tidak hangus!"',
        isThreat: true,
        category: 'Malware / Trojan (.apk)',
        explanation:
          'Foto resi asli berekstensi .jpg atau .png, BUKAN .apk! File .apk adalah installer aplikasi Android yang bisa mencuri SMS OTP perbankan dan mengambil alih HP-mu.',
        safeAction: 'Jangan pernah mengunduh atau menginstal file .apk dari chat orang tak dikenal.',
      },
      {
        id: 'c1_h3',
        label: 'Tekanan Waktu Mendadak',
        snippet: '"Harus dibuka dalam 10 menit sekarang juga atau paket dimusnahkan!"',
        isThreat: true,
        category: 'Social Engineering (Urgensi Palsu)',
        explanation:
          'Penipu sengaja membuatmu panik agar tidak sempat berpikir jernih atau mengecek aplikasi belanja aslimu.',
        safeAction: 'Tarik napas, abaikan ancaman waktu, blokir nomornya, dan cek resi hanya di aplikasi resmi.',
      },
    ],
  },
  {
    id: 'scholarship_phishing',
    title: 'Kasus 2: Email Beasiswa Ber-HTTPS',
    channel: 'Email (Phishing & Typosquatting)',
    scenario:
      'Masuk email pengumuman "Beasiswa Pelajar SMA Rp5 Juta" dengan tautan situs yang sudah punya ikon gembok HTTPS.',
    hotspots: [
      {
        id: 'c2_h1',
        label: 'Tautan: https://kemdikbud-beasiswa.klaim-kilat.xyz/login',
        snippet: 'Ada ikon gembok HTTPS dan kata "kemdikbud" di depan alamat web.',
        isThreat: true,
        category: 'Domain Palsu & Mitos HTTPS',
        explanation:
          'Domain asli adalah bagian paling kanan sebelum tanda "/": yaitu "klaim-kilat.xyz", BUKAN kemdikbud.go.id! Gembok HTTPS hanya berarti koneksi terenkripsi, bukan jaminan situs resmi.',
        safeAction: 'Selalu baca domain utama tepat sebelum garis miring pertama (/).',
      },
      {
        id: 'c2_h2',
        label: 'Formulir Meminta Password Email & Kode OTP',
        snippet: '"Masukkan password Gmail dan kode OTP 6 digit untuk pencairan dana."',
        isThreat: true,
        category: 'Pencurian Kredensial (Phishing)',
        explanation:
          'Panitia beasiswa resmi TIDAK PERNAH meminta password email pribadi atau kode OTP siapa pun.',
        safeAction: 'Tutup halaman segera dan tandai email sebagai Phishing / Spam.',
      },
      {
        id: 'c2_h3',
        label: 'Logo Sekolah / Pendidikan di Bagian Atas Email',
        snippet: 'Tampilan email memakai warna biru rapi dan logo resmi.',
        isThreat: false,
        category: 'Tampilan Visual (Bisa Ditiru)',
        explanation:
          'Logo saja bukan bukti bahaya sekaligus bukan bukti aman, karena gambar logo sangat mudah disalin dari internet. Fokuslah memeriksa domain & permintaan data sensitif.',
        safeAction: 'Jangan menilai keaslian email hanya dari logo yang rapi.',
      },
    ],
  },
  {
    id: 'privacy_overexposure',
    title: 'Kasus 3: Story Medsos & Izin Aplikasi',
    channel: 'Privasi Data & Jejak Digital',
    scenario:
      'Temanmu hendak memposting foto baru di story publik dan memasang aplikasi kalkulator gratis baru.',
    hotspots: [
      {
        id: 'c3_h1',
        label: 'Foto Kartu Pelajar + Alamat Rumah + Lokasi GPS Aktif',
        snippet: 'Memperlihatkan nama lengkap, NISN, nama sekolah, dan tag lokasi rumah.',
        isThreat: true,
        category: 'Kebocoran PII & Metadata EXIF',
        explanation:
          'NISN, alamat rumah, dan lokasi real-time adalah Data Pribadi (PII) yang bisa dipakai untuk doxxing, penipuan ke orang tua, atau penguntitan.',
        safeAction: 'Sensor informasi identitas, matikan geotag kamera, dan atur akun ke mode privat.',
      },
      {
        id: 'c3_h2',
        label: 'Aplikasi Kalkulator Minta Izin Kontak, Galeri & GPS',
        snippet: '"Izinkan Kalkulator mengakses seluruh Kontak dan Lokasi Anda sepanjang waktu?"',
        isThreat: true,
        category: 'Pelanggaran Least Privilege',
        explanation:
          'Kalkulator hanya butuh layar & tombol angka untuk berhitung. Meminta Kontak dan GPS adalah tanda pengumpulan data berlebihan (spyware/data broker).',
        safeAction: 'Tolak izin yang tidak masuk akal (prinsip Least Privilege) atau hapus aplikasinya.',
      },
      {
        id: 'c3_h3',
        label: 'Caption: "Semangat belajar buat ujian minggu depan!"',
        snippet: 'Teks penyemangat biasa tanpa data pribadi atau ejekan.',
        isThreat: false,
        category: 'Jejak Digital Positif',
        explanation:
          'Konten positif yang tidak memuat data sensitif maupun merendahkan orang lain aman dibagikan.',
        safeAction: 'Pertahankan jejak digital yang sehat dan ramah.',
      },
    ],
  },
];

export interface ThreatInspectionResult {
  totalThreats: number;
  foundThreats: number;
  falsePositives: number;
  isComplete: boolean;
  scorePercent: number;
}

export function evaluateThreatInspection(
  caseId: string,
  selectedHotspotIds: readonly string[]
): ThreatInspectionResult {
  const target = CYBER_INSPECTION_CASES.find((c) => c.id === caseId);
  if (!target) {
    return {
      totalThreats: 0,
      foundThreats: 0,
      falsePositives: 0,
      isComplete: false,
      scorePercent: 0,
    };
  }

  const selected = new Set(selectedHotspotIds);
  let totalThreats = 0;
  let foundThreats = 0;
  let falsePositives = 0;

  for (const spot of target.hotspots) {
    const isPicked = selected.has(spot.id);
    if (spot.isThreat) {
      totalThreats += 1;
      if (isPicked) foundThreats += 1;
    } else if (isPicked) {
      falsePositives += 1;
    }
  }

  const isComplete =
    totalThreats > 0 && foundThreats === totalThreats && falsePositives === 0;
  const rawScore =
    totalThreats === 0
      ? 0
      : Math.max(
          0,
          Math.round(((foundThreats - falsePositives * 0.5) / totalThreats) * 100)
        );

  return {
    totalThreats,
    foundThreats,
    falsePositives,
    isComplete,
    scorePercent: Math.min(100, rawScore),
  };
}
