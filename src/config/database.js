// dotenv membaca variabel dari file .env ke dalam process.env
// sehingga kredensial database tidak ditulis langsung (hardcode) di kode sumber.
require("dotenv").config();

// mysql2/promise memungkinkan query SQL dijalankan dengan async/await (tanpa callback bersarang).
const mysql = require("mysql2/promise");

// createPool membuat "kolam" koneksi database yang bisa dipakai ulang oleh banyak request sekaligus.
// Ini jauh lebih efisien dan aman dibanding membuka-tutup satu koneksi baru setiap ada HTTP request.
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "videobelajar_db",
  waitForConnections: true, // Antrekan request jika semua koneksi sedang dipakai
  connectionLimit: 10, // Maksimal 10 koneksi aktif bersamaan
  queueLimit: 0, // 0 = batas antrean tidak dibatasi
  decimalNumbers: true // Kembalikan kolom DECIMAL (harga/rating) sebagai number JS, bukan string
});

// Menguji apakah koneksi ke MySQL berjalan normal dengan meminjam 1 koneksi lalu melakukan ping.
async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    // release() wajib dipanggil di finally agar koneksi selalu kembali ke pool meski terjadi error.
    connection.release();
  }
}

module.exports = { pool, testConnection };
