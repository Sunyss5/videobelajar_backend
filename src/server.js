// Muat variabel environment dari .env sedini mungkin sebelum modul lain berjalan.
require("dotenv").config();

const app = require("./app");
const { testConnection } = require("./config/database");

// server.js bertugas menjalankan koneksi awal database dan membuka port HTTP.
const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  try {
    await testConnection();
    console.log("Database MySQL berhasil terhubung!");

    app.listen(PORT, () => {
      console.log(`Server VideoBelajar berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Gagal menghubungkan ke database MySQL:", error.message);
    console.error(
      "Pastikan service MySQL (Laragon/XAMPP) sudah berjalan, database videobelajar_db sudah dibuat, dan konfigurasi .env sudah sesuai."
    );
    process.exit(1);
  }
}

startServer();
