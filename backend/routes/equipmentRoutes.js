const express = require("express");
const router = express.Router();

const {
  getEquipments,
  getCategoryOptions,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} = require("../controllers/equipmentController");

router.get("/categories", getCategoryOptions);
router.get("/", getEquipments);
router.post("/", createEquipment);
router.put("/:id", updateEquipment);
router.delete("/:id", deleteEquipment);

module.exports = router;
