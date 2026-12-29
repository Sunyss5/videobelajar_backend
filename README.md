# VideoBelajar REST API Backend

Backend REST API untuk aplikasi **VideoBelajar (Edu Course)** yang dibangun menggunakan **Node.js**, **Express.js**, dan **MySQL 8.0** dengan implementasi query **DML SQL** (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) langsung melalui `mysql2/promise`, serta dilengkapi **Postman Collection** untuk pengujian endpoint.

> **Mission:** Intermediate Backend 2A — Full Stack Developer Batch 21  
> **Author:** M. Zainul Arifin (21049)

---

## Fitur Utama

- **Koneksi Pool MySQL (`mysql2/promise`)** dengan konfigurasi aman melalui `.env` (`dotenv`).
- **Query DML SQL Murni & Aman** (`SELECT`, `SELECT BY ID`, `INSERT`, `UPDATE`, `DELETE`) memakai *parameterized query* (`?`) untuk mencegah SQL Injection dan whitelist kolom untuk mencegah *mass assignment*.
- **Arsitektur Modular Berlapis:** `Route` ➔ `Controller` ➔ `Service` ➔ `MySQL`.
- **Error Handler Terpusat:** Memetakan error JSON rusak dan kode error MySQL (`ER_DUP_ENTRY` ➔ `409`, foreign key invalid ➔ `400`, relasi masih dipakai ➔ `409`, DB mati ➔ `503`).
- **Keamanan Kolom Sensitif:** Respons endpoint `/users` mengecualikan `password_hash`.
- **Postman Collection Siap Pakai:** Mendukung penyimpanan ID otomatis antar request CRUD (`{{courseId}}`, `{{categoryId}}`, `{{tutorId}}`, `{{userId}}`).

---

## Stack Teknologi

| Teknologi | Peran |
|---|---|
| Node.js (`v24`) | Runtime JavaScript server-side |
| Express.js (`^5.3.0`) | Framework web & REST API |
| MySQL `8.0` | Basis data relasional (skema dari Mission Intermediate BE 1A) |
| `mysql2` (`^3.27.0`) | Driver MySQL dengan dukungan `async/await` & connection pool |
| `dotenv` (`^18.0.10`) | Memuat konfigurasi rahasia dari file `.env` |
| `cors` (`^2.8.6`) | Mengizinkan akses lintas origin (frontend ➔ backend) |
| `nodemon` (`^3.1.15`) | Auto-restart server saat pengembangan (`npm run dev`) |
| Postman | Pengujian seluruh endpoint REST API |

---

## Struktur Folder

```text
videobelajar_backend/
├── postman/
│   └── VideoBelajar_API.postman_collection.json   # Koleksi Postman siap import
├── sql/
│   ├── 01_schema_videobelajar.sql                 # DDL 13 tabel + 17 FK + index
│   └── 02_seed_videobelajar.sql                   # Data awal contoh (Figma)
├── src/
│   ├── config/
│   │   └── database.js                            # Pool koneksi MySQL & testConnection()
│   ├── controllers/
│   │   ├── categoryController.js                  # Validasi & respons /categories
│   │   ├── courseController.js                    # Validasi & respons /course
│   │   ├── tutorController.js                     # Validasi & respons /tutors
│   │   └── userController.js                      # Validasi & respons /users
│   ├── middlewares/
│   │   └── errorHandler.js                        # Handler 404 & error MySQL terpusat
│   ├── routes/
│   │   ├── categoryRoutes.js                      # Routing /categories
│   │   ├── courseRoutes.js                        # Routing /course (Slide 9)
│   │   ├── tutorRoutes.js                         # Routing /tutors
│   │   ├── userRoutes.js                          # Routing /users
│   │   └── index.js                               # Penggabung semua router
│   ├── services/
│   │   ├── categoryService.js                     # Query DML SQL course_categories
│   │   ├── courseService.js                       # Query DML SQL courses (+ JOIN)
│   │   ├── tutorService.js                        # Query DML SQL tutors
│   │   └── userService.js                         # Query DML SQL users (tanpa password_hash)
│   ├── app.js                                     # Setup Express, middleware, dan routes
│   └── server.js                                  # Entry point: cek DB lalu buka port HTTP
├── .env.example                                   # Template konfigurasi environment
├── .gitignore
├── package.json
└── README.md
```

---

## Cara Menjalankan di Lokal

### 1. Install Dependensi

```bash
npm install
```

### 2. Siapkan File `.env`

Salin `.env.example` menjadi `.env` lalu sesuaikan dengan konfigurasi MySQL lokalmu (Laragon/XAMPP):

```bash
cp .env.example .env
```

| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port server Express |
| `DB_HOST` | `127.0.0.1` | Host server MySQL |
| `DB_PORT` | `3306` | Port server MySQL |
| `DB_NAME` | `videobelajar_db` | Nama database |
| `DB_USER` | `root` | Username database |
| `DB_PASSWORD` | *(kosong)* | Password database lokal |

### 3. Nyalakan MySQL & Import SQL

Pastikan MySQL 8.0 (Laragon atau XAMPP) sudah **Start**, lalu import skema dan data awal:

- **Via Terminal / CLI:**
  ```bash
  mysql -u root --default-character-set=utf8mb4 < sql/01_schema_videobelajar.sql
  mysql -u root --default-character-set=utf8mb4 < sql/02_seed_videobelajar.sql
  ```
- **Via phpMyAdmin:** Buka `http://localhost/phpmyadmin` ➔ tab **Import** ➔ jalankan `sql/01_schema_videobelajar.sql` terlebih dahulu, lalu `sql/02_seed_videobelajar.sql`.

### 4. Jalankan Server

```bash
# Mode development (auto-restart dengan nodemon)
npm run dev

# Mode normal
npm start
```

Jika berhasil, terminal akan menampilkan:

```text
Database MySQL berhasil terhubung!
Server VideoBelajar berjalan di http://localhost:3000
```

---

## Dokumentasi Endpoint REST API

### Health & Info

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/` | Informasi status server dan daftar endpoint |
| `GET` | `/health` | Memeriksa koneksi aktif ke database MySQL |

### Endpoint Utama `/course` (Sesuai Tabel Referensi Slide 9)

| Method | Endpoint | Keterangan | Status Sukses |
|---|---|---|---|
| `GET` | `/course` | Daftar semua kelas (+ filter `category_id`, `tutor_id`, `status`, `search`, `sortBy`, `order`) | `200` |
| `GET` | `/course/:id` | Menampilkan satu kelas berdasarkan ID | `200` |
| `POST` | `/course` | Menambahkan data kelas baru | `201` |
| `PATCH` / `PUT` | `/course/:id` | Mengubah data kelas berdasarkan ID | `200` |
| `DELETE` | `/course/:id` | Menghapus data kelas berdasarkan ID | `200` |

### Endpoint Entitas Pendukung

Setiap resource di bawah mendukung penuh `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `PUT /:id`, dan `DELETE /:id`:

| Base Path | Tabel Database | Filter Query Opsional |
|---|---|---|
| `/categories` | `course_categories` | — |
| `/tutors` | `tutors` | `search` |
| `/users` | `users` *(tanpa `password_hash`)* | `role`, `search` |

### Contoh Request & Response

#### `POST /course` — Request Body

```json
{
  "category_id": 1,
  "tutor_id": 3,
  "title": "Full Stack Node.js & MySQL REST API Bootcamp",
  "subtitle": "Bangun REST API modern dengan Express dan MySQL dari nol.",
  "description": "Kelas praktik membuat backend REST API menggunakan Node.js, Express.js, query DML SQL, dan Postman.",
  "price": 450000,
  "discount_price": 300000,
  "discount_percent": 33,
  "total_duration_minutes": 240,
  "status": "published"
}
```

#### `PATCH /course/:id` — Request Body

```json
{
  "price": 400000,
  "discount_price": 275000,
  "discount_percent": 31
}
```

#### Contoh Response Sukses (`GET /course`)

```json
{
  "status": "success",
  "message": "Berhasil mengambil daftar kelas",
  "total": 3,
  "data": [
    {
      "id": 1,
      "category_id": 5,
      "tutor_id": 3,
      "title": "Gapai Karier Impianmu sebagai Seorang UI/UX Designer & Product Manager.",
      "slug": "ui-ux-designer-product-manager",
      "price": 500000,
      "discount_price": 250000,
      "category_name": "Desain",
      "tutor_name": "Budi Santoso"
    }
  ]
}
```

#### Contoh Response Error (`400`, `404`, `409`)

```json
{
  "status": "fail",
  "message": "Kelas dengan id 99999 tidak ditemukan."
}
```

---

## Cara Pengujian dengan Postman

1. Pastikan MySQL dan server Express sudah berjalan di `http://localhost:3000`.
2. Buka **Postman** ➔ klik **Import** ➔ pilih file `postman/VideoBelajar_API.postman_collection.json`.
3. Jalankan request secara berurutan di setiap folder:
   - Mulai dari `01. Health & Info` untuk memastikan server dan database terhubung.
   - Di `02. Courses (/course)`, jalankan `GET All Courses` ➔ `POST Create Course` (otomatis menyimpan ID baru ke variable `{{courseId}}`) ➔ `GET Course By ID` ➔ `PATCH` / `PUT` ➔ `DELETE Course By ID`.
   - Lakukan hal serupa pada folder `03. Categories`, `04. Tutors`, dan `05. Users`.
4. Tab **Test Results** di setiap response akan menampilkan hasil verifikasi status code & isi JSON secara otomatis.

---

## Ringkasan Konsep Inti (Catatan Belajar Ulang)

- **DML SQL (`SELECT`, `INSERT`, `UPDATE`, `DELETE`):** Perintah untuk membaca, menambah, mengubah, dan menghapus baris data di dalam tabel database.
- **Parameterized Query (`?`):** Nilai input dari client dikirim terpisah dalam array parameter (`pool.query(sql, [nilai])`), sehingga tidak bisa dieksekusi sebagai perintah SQL berbahaya (*SQL Injection*).
- **Alur Request:** `Route` menentukan URL/method ➔ `Controller` memvalidasi input & menyusun HTTP response ➔ `Service` menjalankan query DML SQL ➔ `MySQL` mengembalikan hasil.
- **Kode Status HTTP Utama:** `200` OK, `201` Created, `400` Bad Request, `404` Not Found, `409` Conflict, `500` Internal Server Error, `503` Service Unavailable.
