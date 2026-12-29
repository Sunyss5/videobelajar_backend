// Layer Service bertanggung jawab khusus menangani logika akses database (DML SQL).
// Memisahkan query SQL dari route Express membuat kode rapi, mudah diuji, dan reusable.
const { pool } = require("../config/database");

// Query SELECT dasar dengan JOIN ke tabel course_categories dan tutors
// agar data kelas yang dikembalikan sudah dilengkapi nama kategori dan info tutor.
const BASE_SELECT_QUERY = `
  SELECT
    c.id,
    c.category_id,
    c.tutor_id,
    c.title,
    c.slug,
    c.subtitle,
    c.description,
    c.thumbnail_url,
    c.price,
    c.discount_price,
    c.discount_percent,
    c.language,
    c.total_duration_minutes,
    c.has_certificate,
    c.has_pretest,
    c.has_final_exam,
    c.rating_avg,
    c.review_count,
    c.status,
    c.created_at,
    c.updated_at,
    cat.name AS category_name,
    cat.slug AS category_slug,
    t.full_name AS tutor_name,
    t.job_title AS tutor_job_title,
    t.company AS tutor_company,
    t.avatar_url AS tutor_avatar_url
  FROM courses c
  JOIN course_categories cat ON cat.id = c.category_id
  JOIN tutors t ON t.id = c.tutor_id
`;

// Whitelist kolom yang diizinkan untuk diubah melalui UPDATE (mencegah mass assignment).
const UPDATABLE_COLUMNS = [
  "category_id",
  "tutor_id",
  "title",
  "slug",
  "subtitle",
  "description",
  "thumbnail_url",
  "price",
  "discount_price",
  "discount_percent",
  "language",
  "total_duration_minutes",
  "has_certificate",
  "has_pretest",
  "has_final_exam",
  "rating_avg",
  "review_count",
  "status"
];

// Whitelist kolom yang diizinkan untuk ORDER BY (karena nama kolom tidak bisa memakai placeholder ?).
const SORTABLE_COLUMNS = {
  id: "c.id",
  price: "c.price",
  rating_avg: "c.rating_avg",
  created_at: "c.created_at",
  title: "c.title"
};

// Helper membuat slug URL-friendly dari judul kelas.
function generateSlug(title) {
  return String(title || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// 1. SELECT — Mengambil semua kelas dengan filter pencarian & pengurutan opsional.
// Setiap nilai dari user dikirim lewat placeholder `?` (parameterized query) untuk mencegah SQL Injection.
async function getAllCourses(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.category_id !== undefined && filters.category_id !== "") {
    conditions.push("c.category_id = ?");
    params.push(filters.category_id);
  }

  if (filters.tutor_id !== undefined && filters.tutor_id !== "") {
    conditions.push("c.tutor_id = ?");
    params.push(filters.tutor_id);
  }

  if (filters.status !== undefined && filters.status !== "") {
    conditions.push("c.status = ?");
    params.push(filters.status);
  }

  if (filters.search !== undefined && String(filters.search).trim() !== "") {
    const keyword = `%${String(filters.search).trim()}%`;
    conditions.push("(c.title LIKE ? OR c.subtitle LIKE ? OR c.description LIKE ?)");
    params.push(keyword, keyword, keyword);
  }

  let sql = BASE_SELECT_QUERY;
  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(" AND ")}`;
  }

  const sortColumn = SORTABLE_COLUMNS[filters.sortBy] || "c.id";
  const sortOrder = String(filters.order || "").toLowerCase() === "desc" ? "DESC" : "ASC";
  sql += ` ORDER BY ${sortColumn} ${sortOrder}`;

  const [rows] = await pool.query(sql, params);
  return rows;
}

// 2. SELECT BY ID — Mengambil satu kelas berdasarkan primary key `id`.
async function getCourseById(id) {
  const sql = `${BASE_SELECT_QUERY} WHERE c.id = ? LIMIT 1`;
  const [rows] = await pool.query(sql, [id]);
  return rows[0] || null;
}

// 3. INSERT — Menambahkan data kelas baru ke tabel `courses`.
async function createCourse(payload) {
  const data = {
    category_id: payload.category_id,
    tutor_id: payload.tutor_id,
    title: payload.title,
    slug: payload.slug || generateSlug(payload.title),
    subtitle: payload.subtitle ?? null,
    description: payload.description,
    thumbnail_url: payload.thumbnail_url ?? null,
    price: payload.price,
    discount_price: payload.discount_price ?? null,
    discount_percent: payload.discount_percent ?? 0,
    language: payload.language ?? "Bahasa Indonesia",
    total_duration_minutes: payload.total_duration_minutes ?? 0,
    has_certificate: payload.has_certificate ?? 1,
    has_pretest: payload.has_pretest ?? 1,
    has_final_exam: payload.has_final_exam ?? 1,
    rating_avg: payload.rating_avg ?? 0.0,
    review_count: payload.review_count ?? 0,
    status: payload.status ?? "published"
  };

  const columns = Object.keys(data);
  const placeholders = columns.map(() => "?").join(", ");
  const values = columns.map((column) => data[column]);

  const sql = `INSERT INTO courses (${columns.join(", ")}) VALUES (${placeholders})`;
  const [result] = await pool.query(sql, values);

  // Kembalikan data lengkap (hasil JOIN kategori & tutor) berdasarkan insertId yang baru dibuat.
  return getCourseById(result.insertId);
}

// 4. UPDATE — Mengubah data kelas secara spesifik berdasarkan `id`.
// Mendukung PATCH (sebagian kolom) maupun PUT (seluruh kolom) melalui whitelist UPDATABLE_COLUMNS.
async function updateCourse(id, payload = {}) {
  const fields = [];
  const values = [];

  for (const column of UPDATABLE_COLUMNS) {
    if (Object.prototype.hasOwnProperty.call(payload, column) && payload[column] !== undefined) {
      fields.push(`${column} = ?`);
      values.push(payload[column]);
    }
  }

  // Jika tidak ada kolom valid yang dikirim, kembalikan data saat ini tanpa query UPDATE kosong.
  if (fields.length === 0) {
    return getCourseById(id);
  }

  const sql = `UPDATE courses SET ${fields.join(", ")} WHERE id = ?`;
  const [result] = await pool.query(sql, [...values, id]);

  if (result.affectedRows === 0) {
    return null;
  }

  return getCourseById(id);
}

// 5. DELETE — Menghapus data kelas berdasarkan `id` dan mengembalikan data yang dihapus.
async function deleteCourse(id) {
  const existing = await getCourseById(id);
  if (!existing) {
    return null;
  }

  const sql = "DELETE FROM courses WHERE id = ?";
  await pool.query(sql, [id]);

  return existing;
}

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  generateSlug,
  UPDATABLE_COLUMNS
};
