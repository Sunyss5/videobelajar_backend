// Controller untuk resource /users (tabel `users`).
const userService = require("../services/userService");

const VALID_ROLES = ["student", "admin"];
const VALID_GENDERS = ["male", "female", "other"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

// GET /users — Mengambil semua pengguna (tanpa password_hash) dengan filter role & search opsional.
async function getAllUsers(req, res, next) {
  try {
    const { role, search } = req.query;

    if (role !== undefined && role !== "" && !VALID_ROLES.includes(role)) {
      return res.status(400).json({
        status: "fail",
        message: `Query parameter role tidak valid. Pilihan: ${VALID_ROLES.join(", ")}.`
      });
    }

    const users = await userService.getAllUsers({ role, search });

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil daftar pengguna",
      total: users.length,
      data: users
    });
  } catch (error) {
    return next(error);
  }
}

// GET /users/:id — Mengambil detail satu pengguna berdasarkan ID (tanpa password_hash).
async function getUserById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        status: "fail",
        message: "Parameter id harus berupa bilangan bulat positif."
      });
    }

    const user = await userService.getUserById(id);
    if (!user) {
      return res.status(404).json({
        status: "fail",
        message: `Pengguna dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil detail pengguna",
      data: user
    });
  } catch (error) {
    return next(error);
  }
}

// POST /users — Menambahkan pengguna baru.
async function createUser(req, res, next) {
  try {
    const payload = req.body || {};

    if (typeof payload.full_name !== "string" || payload.full_name.trim() === "") {
      return res.status(400).json({
        status: "fail",
        message: "Field full_name wajib diisi dan tidak boleh kosong."
      });
    }

    if (typeof payload.email !== "string" || !EMAIL_REGEX.test(payload.email.trim())) {
      return res.status(400).json({
        status: "fail",
        message: "Field email wajib diisi dengan format email yang valid."
      });
    }

    if (typeof payload.phone_number !== "string" || payload.phone_number.trim() === "") {
      return res.status(400).json({
        status: "fail",
        message: "Field phone_number wajib diisi dan tidak boleh kosong."
      });
    }

    if (payload.role !== undefined && !VALID_ROLES.includes(payload.role)) {
      return res.status(400).json({
        status: "fail",
        message: `Field role tidak valid. Pilihan: ${VALID_ROLES.join(", ")}.`
      });
    }

    if (
      payload.gender !== undefined &&
      payload.gender !== null &&
      !VALID_GENDERS.includes(payload.gender)
    ) {
      return res.status(400).json({
        status: "fail",
        message: `Field gender tidak valid. Pilihan: ${VALID_GENDERS.join(", ")} atau null.`
      });
    }

    const created = await userService.createUser({
      ...payload,
      full_name: payload.full_name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone_number: payload.phone_number.trim()
    });

    return res.status(201).json({
      status: "success",
      message: "Berhasil menambahkan pengguna baru",
      data: created
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /users/:id & PUT /users/:id — Memperbarui data pengguna berdasarkan ID.
async function updateUser(req, res, next) {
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

    const hasUpdatableField = userService.UPDATABLE_COLUMNS.some(
      (column) => Object.prototype.hasOwnProperty.call(payload, column) && payload[column] !== undefined
    );

    if (!hasUpdatableField) {
      return res.status(400).json({
        status: "fail",
        message: "Minimal satu field pengguna yang valid wajib dikirim untuk diperbarui."
      });
    }

    if (
      payload.full_name !== undefined &&
      (typeof payload.full_name !== "string" || payload.full_name.trim() === "")
    ) {
      return res.status(400).json({
        status: "fail",
        message: "Field full_name harus berupa teks dan tidak boleh kosong."
      });
    }

    if (
      payload.email !== undefined &&
      (typeof payload.email !== "string" || !EMAIL_REGEX.test(payload.email.trim()))
    ) {
      return res.status(400).json({
        status: "fail",
        message: "Field email harus menggunakan format email yang valid."
      });
    }

    if (
      payload.phone_number !== undefined &&
      (typeof payload.phone_number !== "string" || payload.phone_number.trim() === "")
    ) {
      return res.status(400).json({
        status: "fail",
        message: "Field phone_number harus berupa teks dan tidak boleh kosong."
      });
    }

    if (payload.role !== undefined && !VALID_ROLES.includes(payload.role)) {
      return res.status(400).json({
        status: "fail",
        message: `Field role tidak valid. Pilihan: ${VALID_ROLES.join(", ")}.`
      });
    }

    if (
      payload.gender !== undefined &&
      payload.gender !== null &&
      !VALID_GENDERS.includes(payload.gender)
    ) {
      return res.status(400).json({
        status: "fail",
        message: `Field gender tidak valid. Pilihan: ${VALID_GENDERS.join(", ")} atau null.`
      });
    }

    const updated = await userService.updateUser(id, payload);
    if (!updated) {
      return res.status(404).json({
        status: "fail",
        message: `Pengguna dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil memperbarui data pengguna",
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE /users/:id — Menghapus pengguna berdasarkan ID.
async function deleteUser(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        status: "fail",
        message: "Parameter id harus berupa bilangan bulat positif."
      });
    }

    const deleted = await userService.deleteUser(id);
    if (!deleted) {
      return res.status(404).json({
        status: "fail",
        message: `Pengguna dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil menghapus pengguna",
      data: deleted
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
