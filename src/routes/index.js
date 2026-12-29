// Router utama yang menggabungkan seluruh route modular REST API VideoBelajar.
const express = require("express");
const courseRoutes = require("./courseRoutes");
const categoryRoutes = require("./categoryRoutes");
const tutorRoutes = require("./tutorRoutes");
const userRoutes = require("./userRoutes");

const router = express.Router();

// Endpoint utama sesuai Slide 9 Mission 2A
router.use("/course", courseRoutes);

// Endpoint entitas pendukung
router.use("/categories", categoryRoutes);
router.use("/tutors", tutorRoutes);
router.use("/users", userRoutes);

module.exports = router;
