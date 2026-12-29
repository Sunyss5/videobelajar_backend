// Layer Controller bertugas menerima HTTP request (params, query, body),
// memvalidasi input, memanggil Service DML SQL, lalu mengirim HTTP response JSON.
const courseService = require("../services/courseService");

const VALID_STATUSES = ["draft", "published", "archived"];

// Helper memastikan ID / angka referensi berupa bilangan bulat positif (> 0).
function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

// Helper memeriksa apakah nilai bisa diubah menjadi angka non-negatif (>= 0).
function isValidNonNegativeNumber(value) {
  if (value === "" || value === null || typeof value === "boolean") {
    return false;
  }
  const num = Number(value);
  return Number.isFinite(num) && num >= 0;
}

// GET /course — Mengambil semua kelas dengan filter opsional.
async function getAllCourses(req, res, next) {
  try {
    const { category_id, tutor_id, status, search, sortBy, order } = req.query;
    const filters = { search, sortBy, order };

    if (category_id !== undefined && category_id !== "") {
      const parsedCategoryId = parsePositiveInt(category_id);
      if (!parsedCategoryId) {
        return res.status(400).json({
          status: "fail",
          message: "Query parameter category_id harus berupa bilangan bulat positif."
        });
      }
      filters.category_id = parsedCategoryId;
    }

    if (tutor_id !== undefined && tutor_id !== "") {
      const parsedTutorId = parsePositiveInt(tutor_id);
      if (!parsedTutorId) {
        return res.status(400).json({
          status: "fail",
          message: "Query parameter tutor_id harus berupa bilangan bulat positif."
        });
      }
      filters.tutor_id = parsedTutorId;
    }

    if (status !== undefined && status !== "") {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          status: "fail",
          message: `Query parameter status tidak valid. Pilihan: ${VALID_STATUSES.join(", ")}.`
        });
      }
      filters.status = status;
    }

    const courses = await courseService.getAllCourses(filters);

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil daftar kelas",
      total: courses.length,
      data: courses
    });
  } catch (error) {
    return next(error);
  }
}

// GET /course/:id — Mengambil satu kelas berdasarkan ID.
async function getCourseById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        status: "fail",
        message: "Parameter id harus berupa bilangan bulat positif."
      });
    }

    const course = await courseService.getCourseById(id);
    if (!course) {
      return res.status(404).json({
        status: "fail",
        message: `Kelas dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil detail kelas",
      data: course
    });
  } catch (error) {
    return next(error);
  }
}

// POST /course — Menambahkan kelas baru.
async function createCourse(req, res, next) {
  try {
    const payload = req.body || {};

    if (!parsePositiveInt(payload.category_id)) {
      return res.status(400).json({
        status: "fail",
        message: "Field category_id wajib berupa bilangan bulat positif."
      });
    }

    if (!parsePositiveInt(payload.tutor_id)) {
      return res.status(400).json({
        status: "fail",
        message: "Field tutor_id wajib berupa bilangan bulat positif."
      });
    }

    if (typeof payload.title !== "string" || payload.title.trim() === "") {
      return res.status(400).json({
        status: "fail",
        message: "Field title wajib diisi dan tidak boleh kosong."
      });
    }

    if (typeof payload.description !== "string" || payload.description.trim() === "") {
      return res.status(400).json({
        status: "fail",
        message: "Field description wajib diisi dan tidak boleh kosong."
      });
    }

    if (!isValidNonNegativeNumber(payload.price)) {
      return res.status(400).json({
        status: "fail",
        message: "Field price wajib berupa angka >= 0."
      });
    }

    if (payload.status !== undefined && !VALID_STATUSES.includes(payload.status)) {
      return res.status(400).json({
        status: "fail",
        message: `Field status tidak valid. Pilihan: ${VALID_STATUSES.join(", ")}.`
      });
    }

    if (
      payload.discount_price !== undefined &&
      payload.discount_price !== null &&
      !isValidNonNegativeNumber(payload.discount_price)
    ) {
      return res.status(400).json({
        status: "fail",
        message: "Field discount_price harus berupa angka >= 0 atau null."
      });
    }

    if (payload.discount_percent !== undefined) {
      const pct = Number(payload.discount_percent);
      if (!isValidNonNegativeNumber(payload.discount_percent) || pct > 100) {
        return res.status(400).json({
          status: "fail",
          message: "Field discount_percent harus berupa angka antara 0 sampai 100."
        });
      }
    }

    const created = await courseService.createCourse({
      ...payload,
      category_id: Number(payload.category_id),
      tutor_id: Number(payload.tutor_id),
      title: payload.title.trim(),
      description: payload.description.trim(),
      price: Number(payload.price)
    });

    return res.status(201).json({
      status: "success",
      message: "Berhasil menambahkan kelas baru",
      data: created
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /course/:id & PUT /course/:id — Memperbarui data kelas berdasarkan ID.
async function updateCourse(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        status: "fail",
        message: "Parameter id harus berupa bilangan bulat positif."
      });
    }

    const payload = req.body;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return res.status(400).json({
        status: "fail",
        message: "Request body harus berupa objek JSON."
      });
    }

    const hasUpdatableField = courseService.UPDATABLE_COLUMNS.some(
      (column) => Object.prototype.hasOwnProperty.call(payload, column) && payload[column] !== undefined
    );

    if (!hasUpdatableField) {
      return res.status(400).json({
        status: "fail",
        message: "Minimal satu field kelas yang valid wajib dikirim untuk diperbarui."
      });
    }

    if (payload.category_id !== undefined && !parsePositiveInt(payload.category_id)) {
      return res.status(400).json({
        status: "fail",
        message: "Field category_id harus berupa bilangan bulat positif."
      });
    }

    if (payload.tutor_id !== undefined && !parsePositiveInt(payload.tutor_id)) {
      return res.status(400).json({
        status: "fail",
        message: "Field tutor_id harus berupa bilangan bulat positif."
      });
    }

    if (payload.title !== undefined && (typeof payload.title !== "string" || payload.title.trim() === "")) {
      return res.status(400).json({
        status: "fail",
        message: "Field title harus berupa teks dan tidak boleh kosong."
      });
    }

    if (
      payload.description !== undefined &&
      (typeof payload.description !== "string" || payload.description.trim() === "")
    ) {
      return res.status(400).json({
        status: "fail",
        message: "Field description harus berupa teks dan tidak boleh kosong."
      });
    }

    if (payload.price !== undefined && !isValidNonNegativeNumber(payload.price)) {
      return res.status(400).json({
        status: "fail",
        message: "Field price harus berupa angka >= 0."
      });
    }

    if (
      payload.discount_price !== undefined &&
      payload.discount_price !== null &&
      !isValidNonNegativeNumber(payload.discount_price)
    ) {
      return res.status(400).json({
        status: "fail",
        message: "Field discount_price harus berupa angka >= 0 atau null."
      });
    }

    if (payload.discount_percent !== undefined) {
      const pct = Number(payload.discount_percent);
      if (!isValidNonNegativeNumber(payload.discount_percent) || pct > 100) {
        return res.status(400).json({
          status: "fail",
          message: "Field discount_percent harus berupa angka antara 0 sampai 100."
        });
      }
    }

    if (payload.status !== undefined && !VALID_STATUSES.includes(payload.status)) {
      return res.status(400).json({
        status: "fail",
        message: `Field status tidak valid. Pilihan: ${VALID_STATUSES.join(", ")}.`
      });
    }

    const updated = await courseService.updateCourse(id, payload);
    if (!updated) {
      return res.status(404).json({
        status: "fail",
        message: `Kelas dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil memperbarui data kelas",
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE /course/:id — Menghapus kelas berdasarkan ID.
async function deleteCourse(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        status: "fail",
        message: "Parameter id harus berupa bilangan bulat positif."
      });
    }

    const deleted = await courseService.deleteCourse(id);
    if (!deleted) {
      return res.status(404).json({
        status: "fail",
        message: `Kelas dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil menghapus kelas",
      data: deleted
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse
};
