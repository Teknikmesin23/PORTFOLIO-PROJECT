# Portfolio — Ananda Nur Daffa Zain

Website portfolio **Ananda Nur Daffa Zain** yang dibangun menggunakan React, TypeScript, Vite, dan Tailwind CSS. Bagian inti portfolio (profil, pendidikan, publikasi, proyek, sertifikat, galeri 3D, arsip bacaan, pembuatan CV ATS & ekspor PDF, peta lokasi, dan formulir kontak) berjalan secara statis di browser, dilengkapi fitur **Buku Tamu & Komentar Pengunjung Real-Time** yang terhubung ke proyek **Supabase** `daffa-zain-portfolio`.

## Konfigurasi Build & Netlify

| Pengaturan | Nilai |
| --- | --- |
| **Base directory** | Kosong / root repo (`/`) |
| **Build command** | `npm run build` |
| **Publish directory** | `dist` |
| **Node.js version** | `22` (dikunci di `.nvmrc` dan `netlify.toml`) |
| **Package manager** | `npm` (`package-lock.json`) |
| **Environment variables** | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

## Menyiapkan Supabase (`daffa-zain-portfolio`)

1. Buka proyek **Supabase** `daffa-zain-portfolio`.
2. Masuk ke **SQL Editor**, lalu jalankan seluruh skrip di [`supabase/schema.sql`](./supabase/schema.sql) untuk membuat:
   - Tabel `public.comments` beserta RLS kebijakan publik (`anon`) tanpa login
   - Fungsi RPC `public.increment_comment_reaction` untuk tombol reaksi
   - Publikasi `supabase_realtime` agar komentar & reaksi sinkron langsung
   - Bucket Storage publik `comment-avatars` untuk foto profil opsional
3. Salin **Project URL** dan **anon / public key** dari **Project Settings → API** ke file `.env` lokal (atau Environment Variables Netlify):
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

## Menjalankan & Membuild Secara Lokal

1. Pastikan menggunakan **Node.js 22** (misalnya via `nvm use` dari file `.nvmrc`).
2. Pasang dependensi secara bersih dari lockfile:
   ```bash
   npm ci
   ```
3. Jalankan pengujian unit dan pemeriksaan tipe:
   ```bash
   npm test
   npm run lint
   ```
4. Buat build produksi:
   ```bash
   npm run build
   ```
5. Pratinjau hasil build produksi secara lokal:
   ```bash
   npm run preview
   ```

## Menghubungkan Repository GitHub ke Netlify

1. Push seluruh kode sumber, folder `public/`, `supabase/schema.sql`, `package.json`, `package-lock.json`, `netlify.toml`, dan `.nvmrc` ke repository GitHub Anda (`node_modules/`, `dist/`, dan file `.env*` sudah diabaikan oleh `.gitignore`).
2. Masuk ke dashboard **Netlify** -> **Add new site** -> **Import an existing project** -> pilih **GitHub** dan repository portfolio ini.
3. Netlify akan otomatis membaca pengaturan dari `netlify.toml`:
   - **Base directory**: kosong (root)
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Node version**: `22`
4. Tambahkan Environment Variables di **Site configuration → Environment variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Klik **Deploy site**. Aturan redirect pada `netlify.toml` memastikan rute `/cv` dan seluruh sub-rute SPA tetap terbuka normal saat diakses langsung atau di-refresh tanpa menimpa aset statis di `dist/`.
