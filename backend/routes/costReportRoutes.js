const express = require("express");
const router = express.Router();

const { getCostReports } = require("../controllers/costReportController");

router.get("/", getCostReports);

module.exports = router;
