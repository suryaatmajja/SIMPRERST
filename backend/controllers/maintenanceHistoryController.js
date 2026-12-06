const db = require("../config/db");

// Mengambil seluruh riwayat maintenance
const getMaintenanceHistory = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        mr.id,
        e.asset_code,
        e.name AS equipment,
        u.name AS technician,

        CASE
          WHEN mr.damage_report_id IS NOT NULL THEN 'Corrective'
          WHEN mr.schedule_id IS NOT NULL THEN 'Preventive'
          ELSE 'Lainnya'
        END AS type,

        mr.maintenance_date AS date,
        mr.action_taken AS action,
        mr.cost,
        mr.notes

      FROM maintenance_records mr

      JOIN equipments e
        ON mr.equipment_id = e.id

      JOIN users u
        ON mr.technician_id = u.id

      ORDER BY mr.maintenance_date DESC, mr.id DESC
    `);

    res.status(200).json(rows);
  } catch (error) {
    console.error("Gagal mengambil riwayat maintenance:", error);

    res.status(500).json({
      message: "Gagal mengambil data riwayat maintenance.",
      error: error.message,
    });
  }
};

module.exports = {
  getMaintenanceHistory,
};
