# HCM RPL — Sistem Manajemen Cuti Karyawan

Aplikasi web untuk mengelola pengajuan cuti karyawan dengan alur persetujuan berjenjang (**Staff → Manager → HR**), lengkap dengan pemantauan, jatah cuti per tahun, dan laporan yang bisa diekspor ke CSV. Dibangun dengan **TanStack Start**, **Prisma 7**, dan **PostgreSQL**.

> **Status:** pengembangan aktif. Alur Staff dan Manager sudah lengkap, area Admin sudah lengkap. **Persetujuan final oleh HR belum dibuat** (lihat [Keterbatasan & roadmap](#keterbatasan--roadmap)).

---

## Daftar isi

- [HCM RPL — Sistem Manajemen Cuti Karyawan](#hcm-rpl--sistem-manajemen-cuti-karyawan)
  - [Daftar isi](#daftar-isi)
  - [Tech stack](#tech-stack)
  - [Memulai](#memulai)
    - [Prasyarat](#prasyarat)
    - [Langkah](#langkah)
    - [Variabel environment (`.env.local`)](#variabel-environment-envlocal)
    - [Konfigurasi seed Prisma 7](#konfigurasi-seed-prisma-7)
  - [Akun demo](#akun-demo)
  - [Script](#script)
  - [Struktur proyek](#struktur-proyek)
  - [Arsitektur](#arsitektur)
    - [Lapisan per fitur](#lapisan-per-fitur)
    - [Konvensi penting](#konvensi-penting)
  - [Autentikasi \& otorisasi](#autentikasi--otorisasi)
    - [Alur login](#alur-login)
    - [Memeriksa user saat ini](#memeriksa-user-saat-ini)
    - [Logout](#logout)
    - [Guard route](#guard-route)
    - [Middleware](#middleware)
  - [Model data](#model-data)
  - [Alur persetujuan \& aturan bisnis](#alur-persetujuan--aturan-bisnis)
    - [Status pengajuan](#status-pengajuan)
    - [Validasi saat mengajukan cuti (server)](#validasi-saat-mengajukan-cuti-server)
    - [Jatah cuti](#jatah-cuti)
    - [Aturan data master](#aturan-data-master)
  - [Peran \& fitur](#peran--fitur)
    - [Matriks akses](#matriks-akses)
    - [Daftar halaman](#daftar-halaman)
    - [Laporan \& CSV](#laporan--csv)
  - [Seed data](#seed-data)
  - [Keamanan](#keamanan)
  - [Troubleshooting](#troubleshooting)
  - [Keterbatasan \& roadmap](#keterbatasan--roadmap)
  - [Menambah fitur baru](#menambah-fitur-baru)

---

## Tech stack

| Area          | Teknologi                                                                                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework     | [TanStack Start](https://tanstack.com/start) (`@tanstack/react-start`), TanStack Router (file-based routing), Nitro 3 (runtime/build server) |
| UI            | React 19, Tailwind CSS 4, shadcn/ui di atas **Base UI** (`@base-ui/react`), `tw-animate-css`, ikon `lucide-react`                            |
| Data fetching | TanStack Query 5 (`@tanstack/react-query`, SSR integration lewat `@tanstack/react-router-ssr-query`)                                         |
| Form          | TanStack Form (`@tanstack/react-form`) + Zod 4                                                                                               |
| Database      | PostgreSQL, **Prisma 7** dengan driver adapter `@prisma/adapter-pg`                                                                          |
| Autentikasi   | JWT HS256 (`jose`), `bcryptjs`, cookie `httpOnly`, tabel session di database                                                                 |
| Tooling       | Bun (package manager & runner), Vite 8, TypeScript 6, Biome (lint/format), React Compiler (`babel-plugin-react-compiler`)                    |
| Seed          | `@faker-js/faker`                                                                                                                            |
| Font          | Manrope & Instrument Sans (`@fontsource-variable/*`)                                                                                         |

**Catatan dependency.** Beberapa paket sudah terpasang tetapi belum dipakai oleh fitur yang dibahas di README ini: `iron-session` (autentikasi memakai `jose` + tabel session), `zustand`, `date-fns`, `react-day-picker` (input tanggal memakai `<input type="date">` native), `@tanstack/react-table` (tabel memakai komponen `Table` dari shadcn), `@t3-oss/env-core`, dan `@tabler/icons-react`.

Import alias: `#/*` → `./src/*` (didefinisikan di field `imports` pada `package.json`).

---

## Memulai

### Prasyarat

- [Bun](https://bun.sh) (versi terbaru)
- PostgreSQL 13 atau lebih baru (schema memakai `gen_random_uuid()` bawaan PostgreSQL)

### Langkah

```bash
# 1. Pasang dependency
bun install

# 2. Buat file env (lihat contoh di bawah)
cp .env.example .env.local   # atau buat manual

# 3. Siapkan database (pilih salah satu)
bun run db:push       # cepat, langsung sinkron schema (cocok untuk dev awal)
bun run db:migrate    # membuat file migrasi

# 4. Generate Prisma Client (jalankan ulang setiap schema berubah)
bun run db:generate

# 5. Isi data awal
bun run db:seed

# 6. Jalankan aplikasi
bun dev               # http://localhost:3000
```

### Variabel environment (`.env.local`)

```env
# Koneksi PostgreSQL
DATABASE_URL="postgresql://user:password@localhost:5432/hcm_rpl"

# Kunci penanda tangan JWT, minimal 32 karakter
# Buat dengan: openssl rand -base64 48
JWT_SECRET="isi-dengan-string-acak-minimal-32-karakter"
```

> Nama variabel koneksi database mengikuti `src/database-url.ts` (fungsi `getDatabaseUrl`). Sesuaikan jika berbeda.

### Konfigurasi seed Prisma 7

Di Prisma 7, seed didaftarkan di `prisma.config.ts` dan **tidak otomatis berjalan** setelah `migrate dev` / `migrate reset`:

```ts
// prisma.config.ts (bagian yang relevan)
migrations: {
  path: "prisma/migrations",
  seed: "bun prisma/seed.ts",
},
```

Jalankan manual dengan `bun run db:seed`.

---

## Akun demo

Semua akun hasil seed memakai password yang sama: **`Password123.`** (khusus development, ganti/hapus di lingkungan nyata).

| Role                 | Email                           | Keterangan                                                                                                              |
| -------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| ADMIN                | `admin@company.test`            | Ditempatkan di department Information Technology                                                                        |
| HR                   | `hr@company.test`               | Ditempatkan di department Human Resources                                                                               |
| MANAGER (IT)         | `kirana.prastuti5@company.test` | Salah satu manager hasil seed                                                                                           |
| MANAGER / STAFF lain | lihat terminal                  | Tabel akun non-staff tercetak di akhir proses `db:seed`; email staff mengikuti pola `nama.belakang<nomor>@company.test` |

Data faker memakai seed tetap (`faker.seed(2026)`), jadi nama dan email konsisten setiap kali seed dijalankan.

---

## Script

| Perintah                            | Fungsi                                               |
| ----------------------------------- | ---------------------------------------------------- |
| `bun dev`                           | Dev server di port 3000                              |
| `bun run build`                     | Build production (juga meng-generate route tree)     |
| `bun run preview`                   | Pratinjau hasil build                                |
| `bun run check` / `lint` / `format` | Biome                                                |
| `bun run db:generate`               | `prisma generate` (output ke `src/generated/prisma`) |
| `bun run db:push`                   | `prisma db push`                                     |
| `bun run db:migrate`                | `prisma migrate dev`                                 |
| `bun run db:studio`                 | Prisma Studio                                        |
| `bun run db:seed`                   | Menjalankan `prisma/seed.ts`                         |

Semua script `db:*` memuat `.env.local` lewat `dotenv-cli`.

---

## Struktur proyek

Struktur kurang lebih seperti berikut (nama file mengikuti konvensi per lapisan):

```
prisma/
  schema.prisma              # model & enum
  seed.ts                    # data awal
prisma.config.ts
src/
  generated/prisma/          # Prisma Client (hasil generate)
  db.ts                      # instance PrismaClient + adapter
  database-url.ts
  router.tsx
  routeTree.gen.ts           # dibuat otomatis oleh TanStack Router
  routes/
    __root.tsx
    _auth/                   # halaman untuk tamu (login), redirect jika sudah login
    _protected/              # halaman yang butuh login
      dashboard.tsx
      my-leave/{balance,new,requests}.tsx
      approvals.tsx
      leave-requests.tsx
      employees.tsx
      departments.tsx
      leave-types.tsx
      reports.tsx
  schemas/        schema.*.ts       # Zod: validator & tipe (dipakai klien dan server)
  repositories/   repo.*.ts         # akses Prisma + aturan bisnis (server saja)
  functions/      fn.*.ts           # createServerFn + middleware (jembatan klien ⇄ server)
  hooks/
    queries/      query.*.ts        # queryOptions & query key
    mutations/    mutation.*.ts     # useMutation + invalidasi cache
    use-*-form.ts                   # TanStack Form per fitur
  components/
    ui/                             # komponen shadcn
    common/                         # dialog, form, dashboard, badge, dll.
  lib/
    token.ts                        # JWT & refresh token
    auth.server.ts                  # getAuthUser (server saja)
    auth-middleware.ts              # authMiddleware, requireRole
    access-scope.server.ts          # resolveDepartmentId
    app-error.ts                    # AppError (code + statusCode)
    leave-days.ts                   # hitung hari kerja (dipakai klien & server)
    leave-rules.ts                  # aturan jenis cuti & status
    date.server.ts                  # todayJakarta()
    format.ts                       # format tanggal (zona waktu eksplisit)
    csv.ts                          # ekspor CSV
```

---

## Arsitektur

### Lapisan per fitur

Setiap fitur mengikuti rantai yang sama:

```
Zod schema ──► Repository ──► Server function ──► Query/Mutation hook ──► Form hook ──► Komponen/Route
(schema.*)     (repo.*)       (fn.*)               (hooks/queries|mutations)  (use-*-form)  (components, routes)
```

| Lapisan                  | Tanggung jawab                                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `schema.*`               | Validasi input dan tipe. Dipakai klien (form) **dan** server (`inputValidator`).                                               |
| `repo.*`                 | Semua query Prisma dan aturan bisnis. **Tanpa try-catch**: gagal = `throw new AppError(code, message, status)`.                |
| `fn.*`                   | `createServerFn` + middleware (`authMiddleware`, `requireRole`). Menangani cookie dan meneruskan `context.user` ke repository. |
| `query.*` / `mutation.*` | Cache TanStack Query. Mutation menampilkan toast dan meng-invalidate query yang terdampak.                                     |
| `use-*-form`             | TanStack Form + validasi Zod saat submit.                                                                                      |

### Konvensi penting

- **Kode server-only** harus berada di dalam `.handler(...)` server function atau di modul berakhiran `.server.ts`. Memanggilnya dari fungsi biasa yang di-export akan terbawa ke bundle klien dan memicu peringatan `import-protection`.
- **Scope data ada di klausa `WHERE`** Prisma, bukan dicek setelah data diambil. ID milik department lain tidak pernah ditemukan.
- **Tanggal murni** (kolom `@db.Date`) disimpan sebagai UTC 00:00 dan ditampilkan dengan zona waktu eksplisit (`lib/format.ts`) agar tidak bergeser. "Hari ini" dihitung menurut **WIB** (`todayJakarta()`).
- **Konflik bisnis yang perlu dialog** (bentrok tanggal Cuti Tahunan) dikembalikan sebagai hasil `{ ok: false, ... }`, bukan error yang dilempar, supaya klien pasti bisa membedakannya. Error lain tampil sebagai toast.
- **Penamaan file:** `fn.<fitur>.ts`, `repo.<fitur>.ts`, `schema.<fitur>.ts`, `query.<fitur>.ts`, `mutation.<fitur>.ts`.

---

## Autentikasi & otorisasi

### Alur login

1. Server mencari user berdasarkan email dan memverifikasi password dengan `bcryptjs`. Pesan error sengaja sama untuk email tidak ditemukan dan password salah (mencegah enumerasi akun).
2. Akun nonaktif (`user.is_active` atau `employee.is_active` false) ditolak.
3. Dalam satu transaksi, session lama user **dihapus** lalu session baru dibuat → login di device lain otomatis mencabut device sebelumnya (**1 user = 1 session**).
4. Dibuat dua token:
   - **Access token**: JWT HS256 berisi `sid` (session id) dan `sub` (user id), berlaku 1 hari.
   - **Refresh token**: string acak 64 byte (base64url), **hanya hash SHA-256-nya** yang disimpan di tabel `user_sessions`, berlaku 7 hari.
5. Keduanya dikirim sebagai cookie `httpOnly` (`access_token`, `refresh_token`), `sameSite=lax`, dan `secure` saat production. Token tidak pernah dikirim ke JavaScript klien.

### Memeriksa user saat ini

`getAuthUser()` (`lib/auth.server.ts`) memverifikasi JWT, lalu memeriksa ke database bahwa session dengan `sid` tersebut **masih ada**, belum kedaluwarsa, dan akun masih aktif. Karena itu token lama menjadi tidak berlaku begitu ada login baru, user dinonaktifkan, atau password direset.

Hasilnya `null` bila belum login. Role dan department dibaca dari database pada setiap request, jadi perubahan role langsung berlaku.

### Logout

Idempotent: selalu menghapus cookie, dan menghapus session lewat `sid` (access token valid) atau lewat hash refresh token (access token sudah kedaluwarsa). Setelah logout, cache React Query dibersihkan agar data user sebelumnya tidak tampil untuk user berikutnya.

### Guard route

- `_auth`: jika sudah login, diarahkan ke `/dashboard` (atau ke `?redirect=` yang aman, hanya path internal).
- `_protected`: jika belum login, diarahkan ke halaman login dengan `?redirect=<halaman asal>`.
- Guard route hanya mengatur **tampilan**. Perlindungan sebenarnya ada di middleware server function.

### Middleware

```ts
// Wajib login; menaruh `user` di context
authMiddleware;

// Wajib login + salah satu role
requireRole("ADMIN", "MANAGER");
```

`resolveDepartmentId(user, requested?)` (`lib/access-scope.server.ts`) menentukan department yang boleh diakses: ADMIN/HR bebas, **MANAGER dikunci ke department sendiri** (meminta department lain = `403`), role lain ditolak.

---

## Model data

```mermaid
erDiagram
  Department ||--o{ Employee : "memiliki"
  Employee ||--o| User : "punya akun"
  User ||--o| Session : "1 session aktif"
  Employee ||--o{ LeaveBalance : "jatah per tahun"
  LeaveType ||--o{ LeaveBalance : "mendefinisikan"
  Employee ||--o{ LeaveRequest : "mengajukan"
  LeaveType ||--o{ LeaveRequest : "jenis"
  LeaveRequest ||--o{ LeaveApproval : "riwayat keputusan"
  Employee ||--o{ LeaveApproval : "pemberi keputusan"
```

| Model (tabel)                       | Isi utama                                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `Department` (`departments`)        | `name` unik                                                                                               |
| `Employee` (`employees`)            | nama, telepon, gender, alamat, tanggal lahir, `is_active`, `department_id`                                |
| `User` (`users`)                    | `email` & `username` unik, `password_hash`, `role`, `is_active`, `employee_id` unik (1 karyawan = 1 akun) |
| `Session` (`user_sessions`)         | `refresh_token_hash`, `ip`, `user_agent`, `expires_at`, `user_id` **unik** (1 user = 1 session)           |
| `LeaveType` (`leave_types`)         | `name` unik, `quota_per_year` (hari), `is_active`                                                         |
| `LeaveBalance` (`leave_balances`)   | `year`, `quota` (snapshot saat dibuat), `used_days`; unik per (karyawan, jenis cuti, tahun)               |
| `LeaveRequest` (`leave_requests`)   | `start_date`, `end_date`, `total_days` (hari kerja), `reason`, `status`                                   |
| `LeaveApproval` (`leave_approvals`) | `level` (MANAGER/HR), `decision` (APPROVED/REJECTED/REVISION), `note`, `approver_id`                      |

**Enum:** `Gender` (MALE, FEMALE), `Role` (STAFF, MANAGER, HR, ADMIN), `LeaveRequestStatus` (PENDING_MANAGER, PENDING_HR, REVISION, REJECTED, APPROVED, CANCELLED), `ApprovalLevel`, `ApprovalDecision`.

**Perilaku hapus (`onDelete`):**

| Relasi                                           | Perilaku                                               |
| ------------------------------------------------ | ------------------------------------------------------ |
| Employee → Department                            | `Restrict` (department berkaryawan tidak bisa dihapus) |
| User/Session/LeaveBalance → Employee             | `Cascade`                                              |
| LeaveRequest/LeaveApproval → Employee, LeaveType | `Restrict` (riwayat cuti terjaga)                      |
| LeaveApproval → LeaveRequest                     | `Cascade`                                              |

---

## Alur persetujuan & aturan bisnis

### Status pengajuan

```mermaid
stateDiagram-v2
  [*] --> PENDING_MANAGER: Staff mengajukan
  [*] --> PENDING_HR: Manager mengajukan
  PENDING_MANAGER --> PENDING_HR: Manager menyetujui
  PENDING_MANAGER --> REJECTED: Manager menolak
  PENDING_MANAGER --> REVISION: Manager minta revisi
  REVISION --> PENDING_MANAGER: Staff mengajukan ulang
  PENDING_HR --> APPROVED: HR menyetujui - belum dibuat
  PENDING_HR --> REJECTED: HR menolak - belum dibuat
  PENDING_MANAGER --> CANCELLED: Dibatalkan pemohon
  PENDING_HR --> CANCELLED: Dibatalkan pemohon
  REVISION --> CANCELLED: Dibatalkan pemohon
```

- **Staff:** manager mereview dulu (setujui / tolak / minta revisi), lalu HR memutuskan final.
- **Manager:** pengajuan **langsung ke HR** (satu tahap). Manager tidak bisa mereview pengajuannya sendiri, dan HR tidak meminta revisi untuk pengajuan manager.
- Setiap keputusan dicatat di `LeaveApproval` sehingga riwayat (termasuk catatan revisi) tetap terlihat setelah diajukan ulang.
- Keputusan manager memakai `updateMany` dengan syarat status, sehingga dua manager yang menekan tombol bersamaan hanya menghasilkan satu keputusan.

### Validasi saat mengajukan cuti (server)

1. Tanggal mulai tidak boleh sebelum hari ini; rentang tidak boleh melintasi pergantian tahun.
2. `total_days` dihitung dalam **hari kerja (Senin–Jumat)**; rentang tanpa hari kerja ditolak. _Hari libur nasional belum diperhitungkan._
3. Jenis cuti harus aktif dan berlaku untuk karyawan (cuti melahirkan hanya perempuan).
4. **Jatah cukup:** `tersedia = kuota − terpakai − menunggu keputusan`. Pengajuan yang masih menunggu/revisi "menahan" jatah supaya tidak terpakai dua kali.
5. Tidak boleh bertumpuk dengan pengajuan sendiri yang masih aktif (menunggu, revisi, disetujui).
6. **Cuti Tahunan antar STAFF (siapa cepat dia dapat):** jika rekan satu department sudah mengajukan Cuti Tahunan yang tanggalnya beririsan dan statusnya masih menunggu, revisi, atau disetujui, pengajuan kedua **langsung ditolak** dengan **AlertDialog**. Jika pengajuan pertama ditolak atau dibatalkan, tanggal itu bisa diajukan lagi. Nama rekan tidak ditampilkan.
7. **MANAGER:** tidak boleh bentrok dengan cuti **manager lain** di department yang sama.
8. Proses pengajuan dikunci per department (`pg_advisory_xact_lock`) agar aturan 6 dan 7 tetap benar saat dua orang mengajukan bersamaan.

### Jatah cuti

Jatah per tahun dibuat **otomatis saat dibutuhkan** (membuka halaman Sisa Cuti atau mengajukan cuti) untuk semua jenis cuti aktif, tanpa sinkronisasi massal. `used_days` hanya bertambah saat pengajuan disetujui HR.

### Aturan data master

| Aturan                                                                             | Penegakan                                                                                                                          |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Department yang masih punya karyawan aktif wajib punya **minimal 1 manager aktif** | Dicek di dalam transaksi pada tambah/ubah/hapus karyawan; pelanggaran di-rollback. Untuk department baru, buat manager lebih dulu. |
| Admin tidak boleh mengubah role, menonaktifkan, atau menghapus akun sendiri        | Repository karyawan                                                                                                                |
| Karyawan dinonaktifkan atau password direset admin                                 | Session karyawan dihapus (langsung keluar dari semua device)                                                                       |
| Jenis cuti yang sudah dipakai tidak bisa dihapus                                   | Nonaktifkan saja                                                                                                                   |
| Department yang masih punya karyawan tidak bisa dihapus                            | Pindahkan karyawan dulu                                                                                                            |
| Karyawan yang punya riwayat cuti tidak bisa dihapus                                | Nonaktifkan saja                                                                                                                   |
| Nama department / jenis cuti unik **tanpa membedakan huruf besar/kecil**           | Dicek manual + constraint DB                                                                                                       |

---

## Peran & fitur

### Matriks akses

| Fitur                            |        STAFF         |              MANAGER              |       HR        |     ADMIN      |
| -------------------------------- | :------------------: | :-------------------------------: | :-------------: | :------------: |
| Dashboard                        | ✅ ringkasan pribadi |      ✅ ringkasan department      |       ⏳        |    ✅ umum     |
| Cuti Saya (sisa, ajukan, status) |          ✅          |                ✅                 |        –        |       –        |
| Review pengajuan (tahap 1)       |          –           |       ✅ department sendiri       |        –        |       –        |
| Persetujuan final                |          –           |                 –                 | ⏳ belum dibuat |       –        |
| Data Cuti (pemantauan)           |          –           |       ✅ department sendiri       |       ⏳        |    ✅ semua    |
| Karyawan                         |          –           | ✅ lihat saja, department sendiri |       ⏳        | ✅ CRUD + akun |
| Laporan + ekspor CSV             |          –           |       ✅ department sendiri       |       ⏳        |    ✅ semua    |
| Department, Jenis Cuti (CRUD)    |          –           |                 –                 |        –        |       ✅       |

### Daftar halaman

| Route                | Role                  | Isi                                                                                                                                                                                                                                                 |
| -------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/dashboard`         | STAFF, MANAGER, ADMIN | **STAFF:** identitas, department asal, kartu sisa jatah, ringkasan pengajuan, cuti berikutnya, peringatan jika ada pengajuan yang perlu direvisi. **MANAGER:** antrean review, jumlah menunggu HR, siapa sedang/akan cuti (14 hari), jatah pribadi. |
| `/my-leave/balance`  | STAFF, MANAGER        | Kuota, terpakai, menunggu, dan tersedia per jenis cuti; pilih tahun.                                                                                                                                                                                |
| `/my-leave/new`      | STAFF, MANAGER        | Form ajukan cuti dengan pratinjau jumlah hari kerja dan jatah.                                                                                                                                                                                      |
| `/my-leave/requests` | STAFF, MANAGER        | Status pengajuan, catatan reviewer, **batalkan**, **perbaiki & ajukan ulang** (status revisi), detail + riwayat keputusan.                                                                                                                          |
| `/approvals`         | MANAGER               | Antrean pengajuan tahap 1 (department sendiri, terlama di atas). Menampilkan **jadwal yang bertabrakan** di department dan **sisa jatah** pemohon. Aksi: setujui, tolak, minta revisi (catatan wajib untuk tolak/revisi).                           |
| `/leave-requests`    | ADMIN, MANAGER        | Pemantauan read-only: filter status/department/jenis cuti/periode/nama, ringkasan per status, paginasi (20/halaman), filter tersimpan di URL, detail + riwayat keputusan. Manager otomatis hanya melihat department sendiri.                        |
| `/employees`         | ADMIN, MANAGER        | **ADMIN:** CRUD karyawan sekaligus akun login (role, password, status aktif). **MANAGER:** daftar tim read-only tanpa alamat dan tanggal lahir.                                                                                                     |
| `/departments`       | ADMIN                 | CRUD department; menampilkan manager dan jumlah karyawan, badge "Belum ada manager".                                                                                                                                                                |
| `/leave-types`       | ADMIN                 | CRUD jenis cuti dan kuota; aktif/nonaktif.                                                                                                                                                                                                          |
| `/reports`           | ADMIN, MANAGER        | Filter tahun (+ department untuk admin); kartu ringkasan; saldo cuti per karyawan; rekap per department (admin); **ekspor CSV**.                                                                                                                    |

Menu sidebar dibangun dari `nav-config.ts` dan difilter per role.

### Laporan & CSV

- "Terpakai" hanya menghitung cuti berstatus **Disetujui**. Cuti yang melintasi pergantian tahun dihitung ke tahun tanggal mulainya.
- File CSV memakai pemisah titik koma (`;`) dan BOM UTF-8 agar terbuka benar di Excel dengan pengaturan regional Indonesia. Ubah konstanta `DELIMITER` di `lib/csv.ts` bila butuh koma.
- Sel yang berawalan `=`, `+`, `-`, `@` diberi awalan `'` untuk mencegah CSV injection.

---

## Seed data

`bun run db:seed` **menghapus seluruh data** lalu mengisi ulang (jangan dijalankan di production):

- 3 jenis cuti: Cuti Tahunan (12 hari), Cuti Melahirkan (90 hari), Cuti Menikah (3 hari)
- 5 department: Human Resources, Information Technology, Finance, Marketing, Operations
- 20 karyawan (tiap department: 1 manager + 3 staff) + 1 akun HR + 1 akun ADMIN, semuanya punya akun login
- Jatah cuti tahun berjalan untuk semua karyawan (cuti melahirkan hanya untuk perempuan)
- Contoh pengajuan dengan berbagai status (disetujui, ditolak manager/HR, revisi, menunggu manager, menunggu HR, dibatalkan), termasuk cuti yang sedang berlangsung dan akan datang bila ditambahkan skenario berbasis tanggal relatif

---

## Keamanan

- Cookie `httpOnly`, `sameSite=lax`, `secure` di production; token tidak terbaca JavaScript.
- Password di-hash `bcryptjs`; refresh token disimpan sebagai hash SHA-256.
- Otorisasi di server (middleware + scope di `WHERE`), bukan hanya di UI. ID resource milik department lain menghasilkan `404`, permintaan department lain yang eksplisit menghasilkan `403`.
- Pengalihan `?redirect=` hanya menerima path internal (mencegah open redirect).
- Ekspor CSV melindungi dari CSV injection.
- Pesan login tidak membedakan "email tidak ada" dan "password salah"; waktu respons disamakan dengan hash dummy.
- `JWT_SECRET` wajib diisi dan minimal 32 karakter.

---

## Troubleshooting

| Gejala                                                                                  | Penyebab & solusi                                                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Invalid server function ID` di dev                                                     | Bug dev-server TanStack Start: server function di file baru yang belum pernah di-load di sisi server dipanggil lebih dulu dari browser. **Refresh halaman (F5)**; jika masih, restart `bun dev`. Tidak terjadi di build production. |
| Perubahan role/middleware di `fn.*.ts` tidak berlaku (mis. "Anda tidak memiliki akses") | HMR sering tidak memuat ulang file server function. **Restart `bun dev`** lalu refresh.                                                                                                                                             |
| Peringatan `[import-protection] Import denied in client environment`                    | Ada kode server-only (`getCookie`, dll.) di fungsi biasa yang di-export dari file yang diimpor klien. Pindahkan ke dalam `.handler(...)` atau ke modul `*.server.ts`.                                                               |
| `(0, __vite_ssr_import_N__.x) is not a function`                                        | Import dari lokasi lama setelah file dipindah. Cek `grep -rn "namaFungsi" src` dan perbaiki path import.                                                                                                                            |
| `.validator is not a function`                                                          | Nama lama; di versi TanStack Start sekarang pakai `.inputValidator(...)`.                                                                                                                                                           |
| CSV terbuka dalam satu kolom di Excel                                                   | Ubah `DELIMITER` di `lib/csv.ts` menjadi `,` (atau gunakan Import dari Data/Teks).                                                                                                                                                  |
| Tanggal bergeser sehari                                                                 | Tampilkan kolom `@db.Date` lewat `lib/format.ts` (zona UTC); hindari `new Date().toLocaleDateString()` pada nilai dari database.                                                                                                    |
| Perubahan schema tidak terbaca                                                          | Jalankan `bun run db:generate`, lalu restart dev server.                                                                                                                                                                            |

---

## Keterbatasan & roadmap

**Belum dibuat / perlu diketahui:**

- ⏳ **Persetujuan final HR** (`PENDING_HR` → `APPROVED`/`REJECTED`) beserta pemotongan `used_days` dalam satu transaksi. Sampai ini ada, pengajuan berhenti di "Menunggu HR" dan kolom "Terpakai" belum bertambah. Menu dan role HR sudah ada, tetapi halaman HR (dashboard, data cuti, karyawan, laporan) belum dibuka.
- ⏳ Endpoint **refresh token** (token sudah dibuat dan disimpan, tetapi belum ada alur pembaruannya). Saat access token (1 hari) habis, user diarahkan ke login.
- Hari libur nasional belum diperhitungkan saat menghitung hari kerja.
- Aturan "cuti melahirkan hanya perempuan" dan "Cuti Tahunan tidak boleh bertepatan antar staff" masih berbasis **nama** jenis cuti (`lib/leave-rules.ts`). Pendekatan yang lebih tahan perubahan adalah kolom di `LeaveType` (mis. `applicable_gender`, `exclusive_per_department`) yang diatur dari form Jenis Cuti.
- Belum ada notifikasi (email/in-app), audit log terpisah, dan pengujian otomatis.
- Dashboard ADMIN dan HR masih umum (belum berisi ringkasan khusus).

**Usulan berikutnya:** halaman persetujuan final HR → dashboard & laporan untuk HR → refresh token → tabel hari libur → kolom konfigurasi di `LeaveType`.

---

## Menambah fitur baru

Ikuti rantai lapisan yang sama:

1. **Schema Zod** di `src/schemas/schema.<fitur>.ts` (input + tipe).
2. **Repository** di `src/repositories/repo.<fitur>.ts`: query Prisma, aturan bisnis, `throw new AppError(...)`. Terapkan scope (`resolveDepartmentId`) di `WHERE`.
3. **Server function** di `src/functions/fn.<fitur>.ts`: `createServerFn` + `.middleware([requireRole(...)] as const)` + `.inputValidator(...)`.
4. **Query/mutation** di `src/hooks/queries|mutations`: definisikan query key; mutation meng-invalidate semua key yang terdampak (antrean, dashboard, laporan, dll.).
5. **Form hook** (`use-<fitur>-form.ts`) dan komponen di `src/components/common`.
6. **Route** di `src/routes/_protected/...`: tambahkan `beforeLoad` untuk role, lalu daftarkan di `nav-config.ts`.
7. Jalankan `bun run check`, lalu uji dengan akun tiap role (STAFF, MANAGER department berbeda, ADMIN). Pastikan akses lintas department ditolak dari sisi server.

> Setelah membuat file `fn.*.ts` baru, refresh halaman sekali atau restart dev server (lihat [Troubleshooting](#troubleshooting)).
