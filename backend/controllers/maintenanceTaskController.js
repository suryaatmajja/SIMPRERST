const db = require("../config/db");

// Mengambil tugas Preventive dan Corrective
const getMaintenanceTasks = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        CONCAT('P-', ms.id) AS id,
        ms.id AS source_id,
        'Preventive' AS type,
        e.name AS equipment,
        ms.title,
        ms.scheduled_date AS date,
        ms.status,
        'Jadwal Maintenance' AS source
      FROM maintenance_schedules ms
      JOIN equipments e ON ms.equipment_id = e.id

      UNION ALL

      SELECT
        CONCAT('C-', dr.id) AS id,
        dr.id AS source_id,
        'Corrective' AS type,
        e.name AS equipment,
        dr.title,
        DATE(dr.created_at) AS date,
        CASE
          WHEN dr.status = 'Menunggu' THEN 'Terjadwal'
          WHEN dr.status = 'Diproses' THEN 'Sedang Dikerjakan'
          ELSE 'Selesai'
        END AS status,
        'Laporan Kerusakan' AS source
      FROM damage_reports dr
      JOIN equipments e ON dr.equipment_id = e.id
      WHERE dr.assigned_to IS NOT NULL

      ORDER BY date DESC
    `);

    res.status(200).json(rows);
  } catch (error) {
    console.error("Gagal mengambil tugas maintenance:", error);

    res.status(500).json({
      message: "Gagal mengambil data tugas maintenance.",
      error: error.message,
    });
  }
};

// Memperbarui status tugas

const updateTaskStatus = async (req, res) => {
  let connection;

  try {
    const { type, id } = req.params;
    const {
      status,
      technician_id,
      maintenance_date,
      action_taken,
      cost,
      notes,
    } = req.body;

    const taskId = Number(id);

    if (!Number.isInteger(taskId) || taskId <= 0) {
      return res.status(400).json({
        message: "ID tugas tidak valid.",
      });
    }

    const isPreventive = type === "preventive";
    const isCorrective = type === "corrective";

    if (!isPreventive && !isCorrective) {
      return res.status(400).json({
        message: "Jenis tugas tidak valid.",
      });
    }

    const allowedStatuses = isPreventive
      ? ["Terjadwal", "Sedang Dikerjakan", "Selesai", "Terlewat"]
      : ["Terjadwal", "Sedang Dikerjakan", "Selesai"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status tugas tidak valid.",
      });
    }

    // Validasi data hasil maintenance jika tugas diselesaikan
    if (status === "Selesai") {
      if (
        !maintenance_date ||
        !action_taken ||
        !action_taken.trim() ||
        cost === undefined ||
        cost === null ||
        cost === ""
      ) {
        return res.status(400).json({
          message: "Tanggal, tindakan maintenance, dan biaya wajib diisi.",
        });
      }

      if (Number.isNaN(Date.parse(maintenance_date))) {
        return res.status(400).json({
          message: "Tanggal maintenance tidak valid.",
        });
      }

      if (!Number.isFinite(Number(cost)) || Number(cost) < 0) {
        return res.status(400).json({
          message: "Biaya maintenance tidak valid.",
        });
      }
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    let equipmentId;
    let technicianId;
    let scheduleId = null;
    let damageReportId = null;

    if (isPreventive) {
      const [rows] = await connection.query(
        `SELECT id, equipment_id, status
         FROM maintenance_schedules
         WHERE id = ?
         FOR UPDATE`,
        [taskId],
      );

      if (rows.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          message: "Tugas Preventive tidak ditemukan.",
        });
      }

      if (rows[0].status === "Selesai") {
        await connection.rollback();
        return res.status(409).json({
          message: "Tugas ini sudah diselesaikan.",
        });
      }

      equipmentId = rows[0].equipment_id;
      scheduleId = taskId;

      // Preventive: teknisi dipilih saat menyelesaikan tugas
      technicianId = Number(technician_id);
    } else {
      const [rows] = await connection.query(
        `SELECT id, equipment_id, assigned_to, status
         FROM damage_reports
         WHERE id = ? AND assigned_to IS NOT NULL
         FOR UPDATE`,
        [taskId],
      );

      if (rows.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          message: "Tugas Corrective tidak ditemukan.",
        });
      }

      if (rows[0].status === "Selesai") {
        await connection.rollback();
        return res.status(409).json({
          message: "Tugas ini sudah diselesaikan.",
        });
      }

      equipmentId = rows[0].equipment_id;
      damageReportId = taskId;

      // Corrective: teknisi diambil dari teknisi yang ditugaskan
      technicianId = rows[0].assigned_to;
    }

    // Jika tugas selesai, simpan catatan maintenance
    if (status === "Selesai") {
      const [technicians] = await connection.query(
        `SELECT id FROM users
         WHERE id = ? AND role = 'technician'`,
        [technicianId],
      );

      if (technicians.length === 0) {
        await connection.rollback();
        return res.status(400).json({
          message: "Teknisi tidak valid.",
        });
      }

      await connection.query(
        `INSERT INTO maintenance_records
        (
          equipment_id,
          schedule_id,
          damage_report_id,
          technician_id,
          maintenance_date,
          action_taken,
          cost,
          notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          equipmentId,
          scheduleId,
          damageReportId,
          technicianId,
          maintenance_date,
          action_taken.trim(),
          Number(cost),
          notes?.trim() || null,
        ],
      );
    }

    // Perbarui status tugas
    if (isPreventive) {
      await connection.query(
        `UPDATE maintenance_schedules
         SET status = ?
         WHERE id = ?`,
        [status, taskId],
      );
    } else {
      const statusMapping = {
        Terjadwal: "Menunggu",
        "Sedang Dikerjakan": "Diproses",
        Selesai: "Selesai",
      };

      await connection.query(
        `UPDATE damage_reports
         SET status = ?
         WHERE id = ?`,
        [statusMapping[status], taskId],
      );
    }

    await connection.commit();

    res.status(200).json({
      message:
        status === "Selesai"
          ? "Tugas berhasil diselesaikan dan riwayat maintenance berhasil disimpan."
          : "Status tugas berhasil diperbarui.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Gagal memperbarui tugas maintenance:", error);

    res.status(500).json({
      message: "Gagal memperbarui tugas maintenance.",
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

module.exports = {
  getMaintenanceTasks,
  updateTaskStatus,
};
