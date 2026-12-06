const express = require("express");
const router = express.Router();

const {
  getMaintenanceTasks,
  updateTaskStatus,
} = require("../controllers/maintenanceTaskController");

router.get("/", getMaintenanceTasks);
router.patch("/:type/:id/status", updateTaskStatus);

module.exports = router;
