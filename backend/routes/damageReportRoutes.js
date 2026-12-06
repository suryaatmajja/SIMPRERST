const express = require("express");
const router = express.Router();

const {
  getDamageReports,
  getDamageReportOptions,
  createDamageReport,
  updateDamageReport,
  deleteDamageReport,
} = require("../controllers/damageReportController");

router.get("/options", getDamageReportOptions);
router.get("/", getDamageReports);
router.post("/", createDamageReport);
router.put("/:id", updateDamageReport);
router.delete("/:id", deleteDamageReport);

module.exports = router;
