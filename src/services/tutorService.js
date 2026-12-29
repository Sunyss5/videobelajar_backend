// Service DML SQL untuk tabel `tutors` (data pengajar/instruktur kelas).
const { pool } = require("../config/database");

// Whitelist kolom yang diizinkan untuk diubah melalui UPDATE.
const UPDATABLE_COLUMNS = ["full_name", "job_title", "company", "bio", "avatar_url"];

// 1. SELECT — Mengambil seluruh tutor dengan filter pencarian opsional.
async function getAllTutors(filters = {}) {
  let sql = `
    SELECT id, full_name, job_title, company, bio, avatar_url, created_at, updated_at
    FROM tutors
  `;
  const params = [];

  if (filters.search !== undefined && String(filters.search).trim() !== "") {
    const keyword = `%${String(filters.search).trim()}%`;
    sql += " WHERE full_name LIKE ? OR job_title LIKE ? OR company LIKE ?";
    params.push(keyword, keyword, keyword);
  }

  sql += " ORDER BY id ASC";

  const [rows] = await pool.query(sql, params);
  return rows;
}

// 2. SELECT BY ID — Mengambil satu tutor berdasarkan primary key `id`.
async function getTutorById(id) {
  const sql = `
    SELECT id, full_name, job_title, company, bio, avatar_url, created_at, updated_at
    FROM tutors
    WHERE id = ?
    LIMIT 1
  `;
  const [rows] = await pool.query(sql, [id]);
  return rows[0] || null;
}

// 3. INSERT — Menambahkan data tutor baru.
async function createTutor(payload) {
  const sql = `
    INSERT INTO tutors (full_name, job_title, company, bio, avatar_url)
    VALUES (?, ?, ?, ?, ?)
  `;
  const params = [
    payload.full_name,
    payload.job_title,
    payload.company,
    payload.bio ?? null,
    payload.avatar_url ?? null
  ];
  const [result] = await pool.query(sql, params);

  return getTutorById(result.insertId);
}

// 4. UPDATE — Mengubah data tutor berdasarkan `id` (mendukung PATCH & PUT).
async function updateTutor(id, payload = {}) {
  const fields = [];
  const values = [];

  for (const column of UPDATABLE_COLUMNS) {
    if (Object.prototype.hasOwnProperty.call(payload, column) && payload[column] !== undefined) {
      fields.push(`${column} = ?`);
      values.push(payload[column]);
    }
  }

  if (fields.length === 0) {
    return getTutorById(id);
  }

  const sql = `UPDATE tutors SET ${fields.join(", ")} WHERE id = ?`;
  const [result] = await pool.query(sql, [...values, id]);

  if (result.affectedRows === 0) {
    return null;
  }

  return getTutorById(id);
}

// 5. DELETE — Menghapus tutor berdasarkan `id` dan mengembalikan data yang dihapus.
async function deleteTutor(id) {
  const existing = await getTutorById(id);
  if (!existing) {
    return null;
  }

  const sql = "DELETE FROM tutors WHERE id = ?";
  await pool.query(sql, [id]);

  return existing;
}

module.exports = {
  getAllTutors,
  getTutorById,
  createTutor,
  updateTutor,
  deleteTutor,
  UPDATABLE_COLUMNS
};
