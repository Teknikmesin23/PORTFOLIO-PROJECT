# Portfolio — Ananda Nur Daffa Zain

Website portfolio **Ananda Nur Daffa Zain** yang dibangun menggunakan React, TypeScript, Vite, dan Tailwind CSS. Seluruh konten inti portfolio (profil, pendidikan, publikasi, proyek, sertifikat, galeri 3D, arsip bacaan, pembuatan CV ATS & ekspor PDF, peta lokasi, dan formulir kontak) berjalan secara statis di browser, dilengkapi fitur **Buku Tamu Retro Chat Real-Time** (komentar, balasan berutas, stiker SVG, emoji di kursor, dan hapus komentar dalam 30 detik) serta **Statistik Pengunjung Langsung** melalui **Supabase** (`daffa-zain-portfolio`).

## Konfigurasi Build & Netlify

| Pengaturan | Nilai |
| --- | --- |
| **Base directory** | Kosong / root repo (`/`) |
| **Build command** | `npm run build` |
| **Publish directory** | `dist` |
| **Functions directory** | `netlify/functions` (`/api/*` mengembalikan JSON) |
| **Node.js version** | `22` (dikunci di `.nvmrc` dan `netlify.toml`) |
| **Package manager** | `npm` (`package-lock.json`) |
| **Environment variables** | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

## Menyiapkan Supabase (`daffa-zain-portfolio`)

1. Buka proyek **Supabase** `daffa-zain-portfolio`.
2. Masuk ke **SQL Editor**, lalu jalankan seluruh skrip di [`supabase/schema.sql`](./supabase/schema.sql) untuk menyiapkan:
   - Tabel `public.comments` untuk komentar & utas balasan (`parent_id`, `reply_to_author`, `is_deleted`)
   - Tabel privat `public.comment_ownership` + RPC `create_visitor_comment` & `delete_own_comment` (verifikasi kepemilikan profil browser dan batas waktu **30 detik** di server)
   - RPC `increment_comment_reaction` untuk reaksi komentar tanpa race condition
   - Tabel & RPC statistik pengunjung asli (`site_visitor_sessions`, `site_daily_visits`, `site_stats_summary`, `record_visitor_ping`, `mark_visitor_offline`, `get_visitor_stats`)
   - Publikasi `supabase_realtime` untuk `comments` dan `site_stats_summary`
3. Salin **Project URL** dan **anon / public key** dari **Project Settings → API** ke file `.env` lokal (atau Environment Variables Netlify). **Jangan pernah** memasukkan `service_role` key ke variabel `VITE_*` frontend:
   - **`VITE_SUPABASE_URL`** — Project URL Supabase (`https://oulvhfexrtmypwjhdhwv.supabase.co`), diisi di `.env` lokal & **Netlify → Site configuration → Environment variables**
   - **`VITE_SUPABASE_ANON_KEY`** — Public `anon` key dari **Project Settings → API**, diisi di `.env` lokal & **Netlify → Site configuration → Environment variables**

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

1. Push seluruh kode sumber, folder `public/`, `netlify/functions/`, `supabase/schema.sql`, `package.json`, `package-lock.json`, `netlify.toml`, dan `.nvmrc` ke repository GitHub (`node_modules/`, `dist/`, dan file `.env*` sudah diabaikan oleh `.gitignore`).
2. Masuk ke dashboard **Netlify** -> **Add new site** -> **Import an existing project** -> pilih **GitHub** dan repository portfolio ini.
3. Netlify akan otomatis membaca konfigurasi dari `netlify.toml`:
   - **Base directory**: kosong (root)
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Node version**: `22`
4. Tambahkan Environment Variables di **Site configuration → Environment variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Klik **Deploy site**. Aturan redirect di `netlify.toml` memastikan rute `/api/*` dijawab JSON oleh Netlify Functions sebelum aturan `/cv` dan fallback SPA `/*`.
