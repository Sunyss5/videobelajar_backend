// Service DML SQL untuk tabel `course_categories` (kategori kelas).
const { pool } = require("../config/database");
// Memanfaatkan ulang helper generateSlug dari courseService agar konsisten (prinsip DRY).
const { generateSlug } = require("./courseService");

// Whitelist kolom yang diizinkan untuk diubah melalui UPDATE.
const UPDATABLE_COLUMNS = ["name", "slug", "description"];

// 1. SELECT — Mengambil seluruh kategori kelas.
async function getAllCategories() {
  const sql = `
    SELECT id, name, slug, description, created_at, updated_at
    FROM course_categories
    ORDER BY id ASC
  `;
  const [rows] = await pool.query(sql);
  return rows;
}

// 2. SELECT BY ID — Mengambil satu kategori berdasarkan primary key `id`.
async function getCategoryById(id) {
  const sql = `
    SELECT id, name, slug, description, created_at, updated_at
    FROM course_categories
    WHERE id = ?
    LIMIT 1
  `;
  const [rows] = await pool.query(sql, [id]);
  return rows[0] || null;
}

// 3. INSERT — Menambahkan kategori kelas baru.
async function createCategory(payload) {
  const name = payload.name;
  const slug = payload.slug || generateSlug(name);
  const description = payload.description ?? null;

  const sql = `
    INSERT INTO course_categories (name, slug, description)
    VALUES (?, ?, ?)
  `;
  const [result] = await pool.query(sql, [name, slug, description]);

  return getCategoryById(result.insertId);
}

// 4. UPDATE — Mengubah kategori berdasarkan `id` (mendukung PATCH & PUT).
async function updateCategory(id, payload = {}) {
  const fields = [];
  const values = [];

  for (const column of UPDATABLE_COLUMNS) {
    if (Object.prototype.hasOwnProperty.call(payload, column) && payload[column] !== undefined) {
      fields.push(`${column} = ?`);
      values.push(payload[column]);
    }
  }

  if (fields.length === 0) {
    return getCategoryById(id);
  }

  const sql = `UPDATE course_categories SET ${fields.join(", ")} WHERE id = ?`;
  const [result] = await pool.query(sql, [...values, id]);

  if (result.affectedRows === 0) {
    return null;
  }

  return getCategoryById(id);
}

// 5. DELETE — Menghapus kategori berdasarkan `id` dan mengembalikan data yang dihapus.
async function deleteCategory(id) {
  const existing = await getCategoryById(id);
  if (!existing) {
    return null;
  }

  const sql = "DELETE FROM course_categories WHERE id = ?";
  await pool.query(sql, [id]);

  return existing;
}

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  UPDATABLE_COLUMNS
};
