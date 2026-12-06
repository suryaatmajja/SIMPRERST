const express = require("express");
const router = express.Router();

const {
  getSchedules,
  getEquipmentOptions,
  createSchedule,
  updateSchedule,
  deleteSchedule,
} = require("../controllers/scheduleController");

// Daftar peralatan untuk dropdown
router.get("/equipments", getEquipmentOptions);

// CRUD jadwal maintenance
router.get("/", getSchedules);
router.post("/", createSchedule);
router.put("/:id", updateSchedule);
router.delete("/:id", deleteSchedule);

module.exports = router;
