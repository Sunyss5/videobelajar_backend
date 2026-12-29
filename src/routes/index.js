// Router utama yang menggabungkan seluruh route modular REST API VideoBelajar.
const express = require("express");
const courseRoutes = require("./courseRoutes");

const router = express.Router();

// Endpoint utama sesuai Slide 9 Mission 2A
router.use("/course", courseRoutes);

module.exports = router;
