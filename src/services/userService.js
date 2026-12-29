// Service DML SQL untuk tabel `users` (data pengguna/student & admin).
const { pool } = require("../config/database");

// Keamanan: daftar kolom publik eksplisit TANPA `password_hash`.
// Jangan pernah menggunakan SELECT * pada tabel users agar hash password tidak bocor ke respons API.
const SAFE_USER_COLUMNS =
  "id, full_name, email, google_id, phone_country_code, phone_number, gender, avatar_url, role, is_verified, created_at, updated_at";

// Whitelist kolom yang diizinkan untuk diubah melalui UPDATE.
const UPDATABLE_COLUMNS = [
  "full_name",
  "email",
  "password_hash",
  "google_id",
  "phone_country_code",
  "phone_number",
  "gender",
  "avatar_url",
  "role",
  "is_verified"
];

// 1. SELECT — Mengambil semua pengguna dengan filter `role` dan `search` opsional.
async function getAllUsers(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.role !== undefined && filters.role !== "") {
    conditions.push("role = ?");
    params.push(filters.role);
  }

  if (filters.search !== undefined && String(filters.search).trim() !== "") {
    const keyword = `%${String(filters.search).trim()}%`;
    conditions.push("(full_name LIKE ? OR email LIKE ?)");
    params.push(keyword, keyword);
  }

  let sql = `SELECT ${SAFE_USER_COLUMNS} FROM users`;
  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(" AND ")}`;
  }
  sql += " ORDER BY id ASC";

  const [rows] = await pool.query(sql, params);
  return rows;
}

// 2. SELECT BY ID — Mengambil satu pengguna berdasarkan `id` (tanpa password_hash).
async function getUserById(id) {
  const sql = `SELECT ${SAFE_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`;
  const [rows] = await pool.query(sql, [id]);
  return rows[0] || null;
}

// 3. INSERT — Menambahkan pengguna baru dengan nilai default selaras skema SQL.
async function createUser(payload) {
  const sql = `
    INSERT INTO users (
      full_name,
      email,
      password_hash,
      google_id,
      phone_country_code,
      phone_number,
      gender,
      avatar_url,
      role,
      is_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const params = [
    payload.full_name,
    payload.email,
    payload.password_hash ?? null,
    payload.google_id ?? null,
    payload.phone_country_code ?? "+62",
    payload.phone_number,
    payload.gender ?? null,
    payload.avatar_url ?? null,
    payload.role ?? "student",
    payload.is_verified ?? 0
  ];
  const [result] = await pool.query(sql, params);

  return getUserById(result.insertId);
}

// 4. UPDATE — Mengubah data pengguna berdasarkan `id` (mendukung PATCH & PUT).
async function updateUser(id, payload = {}) {
  const fields = [];
  const values = [];

  for (const column of UPDATABLE_COLUMNS) {
    if (Object.prototype.hasOwnProperty.call(payload, column) && payload[column] !== undefined) {
      fields.push(`${column} = ?`);
      values.push(payload[column]);
    }
  }

  if (fields.length === 0) {
    return getUserById(id);
  }

  const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
  const [result] = await pool.query(sql, [...values, id]);

  if (result.affectedRows === 0) {
    return null;
  }

  return getUserById(id);
}

// 5. DELETE — Menghapus pengguna berdasarkan `id` dan mengembalikan data publik yang dihapus.
async function deleteUser(id) {
  const existing = await getUserById(id);
  if (!existing) {
    return null;
  }

  const sql = "DELETE FROM users WHERE id = ?";
  await pool.query(sql, [id]);

  return existing;
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  UPDATABLE_COLUMNS
};
