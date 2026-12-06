const db = require("../config/db");

const getDashboard = async (req, res) => {
  try {
    const [
      [equipmentResult],
      [scheduleResult],
      [damageResult],
      [completedScheduleResult],
      [recentSchedules],
    ] = await Promise.all([
      // Total peralatan
      db.query(`
        SELECT COUNT(*) AS total
        FROM equipments
      `),

      // Jadwal maintenance yang masih aktif
      db.query(`
        SELECT COUNT(*) AS total
        FROM maintenance_schedules
        WHERE status IN ('Terjadwal', 'Sedang Dikerjakan')
      `),

      // Laporan kerusakan yang menunggu penanganan
      db.query(`
        SELECT COUNT(*) AS total
        FROM damage_reports
        WHERE status = 'Menunggu'
      `),

      // Total pekerjaan yang sudah selesai
      db.query(`
        SELECT
          (
            SELECT COUNT(*)
            FROM maintenance_schedules
            WHERE status = 'Selesai'
          ) +
          (
            SELECT COUNT(*)
            FROM damage_reports
            WHERE status = 'Selesai'
          ) AS total
      `),

      // Jadwal Preventive dan Corrective terbaru
      db.query(`
        SELECT *
        FROM (
          SELECT
            CONCAT('preventive-', ms.id) AS id,
            e.name AS equipment,
            'Preventive' AS type,
            ms.scheduled_date AS date,
            ms.status
          FROM maintenance_schedules ms
          JOIN equipments e ON ms.equipment_id = e.id

          UNION ALL

          SELECT
            CONCAT('corrective-', dr.id) AS id,
            e.name AS equipment,
            'Corrective' AS type,
            DATE(dr.created_at) AS date,
            CASE
              WHEN dr.status = 'Menunggu' THEN 'Terjadwal'
              WHEN dr.status = 'Diproses' THEN 'Sedang Dikerjakan'
              WHEN dr.status = 'Selesai' THEN 'Selesai'
            END AS status
          FROM damage_reports dr
          JOIN equipments e ON dr.equipment_id = e.id
          WHERE dr.assigned_to IS NOT NULL
        ) AS maintenance
        ORDER BY date DESC
        LIMIT 5
      `),
    ]);

    res.status(200).json({
      stats: {
        totalEquipment: equipmentResult[0].total,
        activeSchedules: scheduleResult[0].total,
        pendingReports: damageResult[0].total,
        completedMaintenance: completedScheduleResult[0].total,
      },
      recentSchedules,
    });
  } catch (error) {
    console.error("Gagal mengambil data dashboard:", error);

    res.status(500).json({
      message: "Gagal mengambil data dashboard.",
      error: error.message,
    });
  }
};

module.exports = { getDashboard };
