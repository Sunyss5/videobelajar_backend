// Controller untuk resource /categories (tabel `course_categories`).
const categoryService = require("../services/categoryService");

function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

// GET /categories — Mengambil seluruh kategori kelas.
async function getAllCategories(req, res, next) {
  try {
    const categories = await categoryService.getAllCategories();

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil daftar kategori",
      total: categories.length,
      data: categories
    });
  } catch (error) {
    return next(error);
  }
}

// GET /categories/:id — Mengambil detail satu kategori berdasarkan ID.
async function getCategoryById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        status: "fail",
        message: "Parameter id harus berupa bilangan bulat positif."
      });
    }

    const category = await categoryService.getCategoryById(id);
    if (!category) {
      return res.status(404).json({
        status: "fail",
        message: `Kategori dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil detail kategori",
      data: category
    });
  } catch (error) {
    return next(error);
  }
}

// POST /categories — Menambahkan kategori kelas baru.
async function createCategory(req, res, next) {
  try {
    const payload = req.body || {};

    if (typeof payload.name !== "string" || payload.name.trim() === "") {
      return res.status(400).json({
        status: "fail",
        message: "Field name wajib diisi dan tidak boleh kosong."
      });
    }

    const created = await categoryService.createCategory({
      ...payload,
      name: payload.name.trim()
    });

    return res.status(201).json({
      status: "success",
      message: "Berhasil menambahkan kategori baru",
      data: created
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /categories/:id & PUT /categories/:id — Memperbarui kategori berdasarkan ID.
async function updateCategory(req, res, next) {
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

    const hasUpdatableField = categoryService.UPDATABLE_COLUMNS.some(
      (column) => Object.prototype.hasOwnProperty.call(payload, column) && payload[column] !== undefined
    );

    if (!hasUpdatableField) {
      return res.status(400).json({
        status: "fail",
        message: "Minimal satu field kategori yang valid wajib dikirim untuk diperbarui."
      });
    }

    if (payload.name !== undefined && (typeof payload.name !== "string" || payload.name.trim() === "")) {
      return res.status(400).json({
        status: "fail",
        message: "Field name harus berupa teks dan tidak boleh kosong."
      });
    }

    const updated = await categoryService.updateCategory(id, payload);
    if (!updated) {
      return res.status(404).json({
        status: "fail",
        message: `Kategori dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil memperbarui data kategori",
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE /categories/:id — Menghapus kategori berdasarkan ID.
async function deleteCategory(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        status: "fail",
        message: "Parameter id harus berupa bilangan bulat positif."
      });
    }

    const deleted = await categoryService.deleteCategory(id);
    if (!deleted) {
      return res.status(404).json({
        status: "fail",
        message: `Kategori dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil menghapus kategori",
      data: deleted
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
