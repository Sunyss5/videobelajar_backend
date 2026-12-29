// Definisi endpoint REST API untuk resource /tutors.
const express = require("express");
const tutorController = require("../controllers/tutorController");

const router = express.Router();

router.get("/", tutorController.getAllTutors);
router.get("/:id", tutorController.getTutorById);
router.post("/", tutorController.createTutor);
router.patch("/:id", tutorController.updateTutor);
router.put("/:id", tutorController.updateTutor);
router.delete("/:id", tutorController.deleteTutor);

module.exports = router;
