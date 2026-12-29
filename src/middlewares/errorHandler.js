// Middleware terpusat untuk menangani route 404 dan seluruh error aplikasi (termasuk error MySQL).
// Diletakkan paling bawah di src/app.js agar menangkap error dari seluruh route sebelumnya.

function notFoundHandler(req, res) {
  res.status(404).json({
    status: "fail",
    message: `Endpoint tidak ditemukan: ${req.method} ${req.originalUrl}`
  });
}

// Express mengenali middleware sebagai Error Handler dari 4 parameternya: (err, req, res, next).
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Error parsing JSON body yang dikirim client (mis. koma berlebih atau kutip tidak tertutup).
  if (err.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({
      status: "fail",
      message: "Format JSON pada request body tidak valid."
    });
  }

  // Pemetaan kode error bawaan MySQL menjadi status HTTP yang tepat dan pesan yang mudah dibaca.
  switch (err.code) {
    case "ER_DUP_ENTRY":
      return res.status(409).json({
        status: "fail",
        message: "Data duplikat: nilai pada kolom unik (seperti slug, email, atau nomor HP) sudah digunakan.",
        detail: err.sqlMessage
      });

    case "ER_NO_REFERENCED_ROW_2":
    case "ER_NO_REFERENCED_ROW":
      return res.status(400).json({
        status: "fail",
        message: "Data referensi (foreign key) tidak ditemukan di tabel induk. Pastikan ID kategori/tutor/user valid.",
        detail: err.sqlMessage
      });

    case "ER_ROW_IS_REFERENCED_2":
    case "ER_ROW_IS_REFERENCED":
      return res.status(409).json({
        status: "fail",
        message: "Data tidak dapat dihapus karena masih digunakan oleh data lain.",
        detail: err.sqlMessage
      });

    case "ER_TRUNCATED_WRONG_VALUE":
    case "ER_TRUNCATED_WRONG_VALUE_FOR_FIELD":
    case "ER_BAD_NULL_ERROR":
    case "WARN_DATA_TRUNCATED":
    case "ER_CHECK_CONSTRAINT_VIOLATED":
    case "ER_DATA_TOO_LONG":
    case "ER_WARN_DATA_OUT_OF_RANGE":
      return res.status(400).json({
        status: "fail",
        message: "Nilai input tidak sesuai dengan tipe data atau batasan kolom database.",
        detail: err.sqlMessage
      });

    case "ECONNREFUSED":
    case "ER_ACCESS_DENIED_ERROR":
    case "ER_BAD_DB_ERROR":
      return res.status(503).json({
        status: "error",
        message: "Gagal terhubung ke database MySQL. Pastikan MySQL berjalan dan konfigurasi .env sesuai."
      });

    default:
      break;
  }

  // Jika error dilempar secara sengaja dengan statusCode khusus.
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      status: err.statusCode >= 500 ? "error" : "fail",
      message: err.message
    });
  }

  console.error("Unhandled Server Error:", err);
  return res.status(500).json({
    status: "error",
    message: "Terjadi kesalahan internal pada server."
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
