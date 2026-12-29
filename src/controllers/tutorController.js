// Controller untuk resource /tutors (tabel `tutors`).
const tutorService = require("../services/tutorService");

function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

// GET /tutors — Mengambil seluruh tutor dengan filter pencarian opsional.
async function getAllTutors(req, res, next) {
  try {
    const { search } = req.query;
    const tutors = await tutorService.getAllTutors({ search });

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil daftar tutor",
      total: tutors.length,
      data: tutors
    });
  } catch (error) {
    return next(error);
  }
}

// GET /tutors/:id — Mengambil detail satu tutor berdasarkan ID.
async function getTutorById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        status: "fail",
        message: "Parameter id harus berupa bilangan bulat positif."
      });
    }

    const tutor = await tutorService.getTutorById(id);
    if (!tutor) {
      return res.status(404).json({
        status: "fail",
        message: `Tutor dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil mengambil detail tutor",
      data: tutor
    });
  } catch (error) {
    return next(error);
  }
}

// POST /tutors — Menambahkan tutor baru.
async function createTutor(req, res, next) {
  try {
    const payload = req.body || {};

    if (typeof payload.full_name !== "string" || payload.full_name.trim() === "") {
      return res.status(400).json({
        status: "fail",
        message: "Field full_name wajib diisi dan tidak boleh kosong."
      });
    }

    if (typeof payload.job_title !== "string" || payload.job_title.trim() === "") {
      return res.status(400).json({
        status: "fail",
        message: "Field job_title wajib diisi dan tidak boleh kosong."
      });
    }

    if (typeof payload.company !== "string" || payload.company.trim() === "") {
      return res.status(400).json({
        status: "fail",
        message: "Field company wajib diisi dan tidak boleh kosong."
      });
    }

    const created = await tutorService.createTutor({
      ...payload,
      full_name: payload.full_name.trim(),
      job_title: payload.job_title.trim(),
      company: payload.company.trim()
    });

    return res.status(201).json({
      status: "success",
      message: "Berhasil menambahkan tutor baru",
      data: created
    });
  } catch (error) {
    return next(error);
  }
}

// PATCH /tutors/:id & PUT /tutors/:id — Memperbarui data tutor berdasarkan ID.
async function updateTutor(req, res, next) {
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

    const hasUpdatableField = tutorService.UPDATABLE_COLUMNS.some(
      (column) => Object.prototype.hasOwnProperty.call(payload, column) && payload[column] !== undefined
    );

    if (!hasUpdatableField) {
      return res.status(400).json({
        status: "fail",
        message: "Minimal satu field tutor yang valid wajib dikirim untuk diperbarui."
      });
    }

    for (const requiredField of ["full_name", "job_title", "company"]) {
      if (
        payload[requiredField] !== undefined &&
        (typeof payload[requiredField] !== "string" || payload[requiredField].trim() === "")
      ) {
        return res.status(400).json({
          status: "fail",
          message: `Field ${requiredField} harus berupa teks dan tidak boleh kosong.`
        });
      }
    }

    const updated = await tutorService.updateTutor(id, payload);
    if (!updated) {
      return res.status(404).json({
        status: "fail",
        message: `Tutor dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil memperbarui data tutor",
      data: updated
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE /tutors/:id — Menghapus tutor berdasarkan ID.
async function deleteTutor(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        status: "fail",
        message: "Parameter id harus berupa bilangan bulat positif."
      });
    }

    const deleted = await tutorService.deleteTutor(id);
    if (!deleted) {
      return res.status(404).json({
        status: "fail",
        message: `Tutor dengan id ${id} tidak ditemukan.`
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Berhasil menghapus tutor",
      data: deleted
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllTutors,
  getTutorById,
  createTutor,
  updateTutor,
  deleteTutor
};
