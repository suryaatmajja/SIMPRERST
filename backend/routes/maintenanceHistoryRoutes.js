const express = require("express");
const router = express.Router();

const {
  getMaintenanceHistory,
} = require("../controllers/maintenanceHistoryController");

router.get("/", getMaintenanceHistory);

module.exports = router;
