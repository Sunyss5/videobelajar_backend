const express = require("express");
const cors = require("cors");
const { testConnection } = require("./config/database");
const routes = require("./routes");
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler");

// app.js dipisah dari server.js agar konfigurasi Express (middleware & route)
// mudah dibaca, dirawat, dan diuji tanpa langsung membuka port jaringan.
const app = express();

// Middleware global:
// - cors() mengizinkan frontend dari domain/port berbeda mengakses REST API ini.
// - express.json() mem-parsing body HTTP berformat JSON menjadi req.body.
// - express.urlencoded() mem-parsing body form HTML (application/x-www-form-urlencoded).
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Endpoint dasar untuk memastikan server Express aktif.
app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "VideoBelajar REST API is running",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      courses: "/course",
      categories: "/categories",
      tutors: "/tutors",
      users: "/users"
    }
  });
});

// Endpoint pengecekan kesehatan koneksi database MySQL.
app.get("/health", async (req, res) => {
  try {
    await testConnection();
    res.status(200).json({
      status: "ok",
      database: "connected"
    });
  } catch (error) {
    res.status(503).json({
      status: "error",
      database: "disconnected",
      message: error.message
    });
  }
});

// Daftarkan seluruh route modular REST API (mis. /course).
app.use(routes);

// Middleware penanganan 404 & error terpusat WAJIB diletakkan paling bawah.
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
