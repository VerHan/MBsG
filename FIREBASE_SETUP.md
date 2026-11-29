# Panduan Integrasi Firebase Sendiri untuk MBsG

Aplikasi **MBsG (Mari Belajar sambil Gaming)** sudah siap langsung tersambung ke proyek **Firebase Firestore** milik Anda kapan saja, tanpa perlu mengubah kode aplikasi.

## 1. Buat Proyek & Aktifkan Firestore
1. Buka [Firebase Console](https://console.firebase.google.com/) lalu buat proyek baru (misalnya `mbsg-sekolah`).
2. Masuk ke menu **Build → Firestore Database → Create database** (pilih region terdekat, misalnya `asia-southeast2` Jakarta).
3. Masuk ke tab **Rules** pada Firestore Database, lalu tempel isi file `firestore.rules` yang sudah tersedia di folder utama proyek ini (atau salin langsung dari tombol **Salin Aturan Firestore** di dalam **Panel Admin → Hubungkan DB Sendiri**), lalu klik **Publish**.
4. Masuk ke **Project Settings → Your apps → Web (`</>`)** untuk mendapatkan objek `firebaseConfig`.

## 2. Sambungkan ke Aplikasi (Pilih Salah Satu Cara)

### Cara A — Permanen untuk Semua Perangkat (Disarankan saat Deploy)
Salin `.env.example` menjadi `.env` (atau masukkan di Environment Variables hosting seperti Vercel/Cloud Run):

```env
VITE_FIREBASE_API_KEY=isi_api_key_anda
VITE_FIREBASE_AUTH_DOMAIN=proyek-anda.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=proyek-anda
VITE_FIREBASE_STORAGE_BUCKET=proyek-anda.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef
```

### Cara B — Langsung dari Browser (Tanpa Edit File)
1. Buka **Panel Admin** di halaman utama MBsG.
2. Klik **Hubungkan DB Sendiri**.
3. Tempel langsung potongan kode `const firebaseConfig = { ... };` dari Firebase Console ke kolom tempel cepat — seluruh isian akan terisi otomatis.
4. Klik **Simpan & Tes Koneksi**, lalu klik **Sinkronkan Lokal ke Cloud** bila sudah ada data siswa yang sebelumnya tersimpan di perangkat.

## 3. Struktur Koleksi Firestore yang Otomatis Dibuat
- `students/{usernameKey}` — Menyimpan profil nama lengkap peserta, kelas, `gameRecords` per aplikasi/mapel, progres stage, akurasi soal, skor, dan 100 riwayat jawaban terbaru.
- `platform_apps/{appId}` — Menyimpan katalog media pembelajaran tambahan yang diunggah guru agar langsung tampil di seluruh perangkat siswa.
