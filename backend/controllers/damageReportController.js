const db = require("../config/db");

// Mengambil seluruh laporan kerusakan
const getDamageReports = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        dr.id,
        dr.equipment_id,
        e.name AS equipment,
        dr.title,
        dr.description,
        dr.severity,
        dr.assigned_to,
        COALESCE(u.name, 'Belum ditentukan') AS technician,
        dr.reported_by,
        reporter.name AS reporter,
        dr.status,
        dr.created_at
      FROM damage_reports dr
      JOIN equipments e ON dr.equipment_id = e.id
      LEFT JOIN users u ON dr.assigned_to = u.id
      JOIN users reporter ON dr.reported_by = reporter.id
      ORDER BY dr.created_at DESC, dr.id DESC
    `);

    res.status(200).json(rows);
  } catch (error) {
    console.error("Gagal mengambil laporan kerusakan:", error);
    res.status(500).json({
      message: "Gagal mengambil data laporan kerusakan.",
      error: error.message,
    });
  }
};

// Mengambil pilihan peralatan dan teknisi untuk form
const getDamageReportOptions = async (req, res) => {
  try {
    const [equipments] = await db.query(`
      SELECT id, name, asset_code
      FROM equipments
      ORDER BY name ASC
    `);

    const [technicians] = await db.query(`
      SELECT id, name
      FROM users
      WHERE role = 'technician'
      ORDER BY name ASC
    `);

    res.status(200).json({
      equipments,
      technicians,
    });
  } catch (error) {
    console.error("Gagal mengambil pilihan form:", error);
    res.status(500).json({
      message: "Gagal mengambil pilihan peralatan dan teknisi.",
      error: error.message,
    });
  }
};

// Menambahkan laporan kerusakan
const createDamageReport = async (req, res) => {
  try {
    const { equipment_id, title, description, severity, assigned_to, status } =
      req.body;

    const allowedSeverity = ["Rendah", "Sedang", "Tinggi"];
    const allowedStatus = ["Menunggu", "Diproses", "Selesai"];

    if (!equipment_id || !title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: "Peralatan, judul, dan deskripsi wajib diisi.",
      });
    }

    if (!allowedSeverity.includes(severity)) {
      return res.status(400).json({
        message: "Tingkat kerusakan tidak valid.",
      });
    }

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Status laporan tidak valid.",
      });
    }

    // Pastikan peralatan tersedia
    const [equipment] = await db.query(
      "SELECT id FROM equipments WHERE id = ?",
      [equipment_id],
    );

    if (equipment.length === 0) {
      return res.status(404).json({
        message: "Peralatan tidak ditemukan.",
      });
    }

    // Pastikan teknisi yang dipilih benar-benar teknisi
    if (assigned_to) {
      const [technician] = await db.query(
        "SELECT id FROM users WHERE id = ? AND role = 'technician'",
        [assigned_to],
      );

      if (technician.length === 0) {
        return res.status(400).json({
          message: "Teknisi yang dipilih tidak valid.",
        });
      }
    }

    // ID 3 adalah admin sementara, sebelum fitur login selesai
    const reportedBy = 3;

    const [result] = await db.query(
      `INSERT INTO damage_reports
        (equipment_id, reported_by, assigned_to, title, description, severity, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        equipment_id,
        reportedBy,
        assigned_to || null,
        title.trim(),
        description.trim(),
        severity,
        status,
      ],
    );

    res.status(201).json({
      message: "Laporan kerusakan berhasil ditambahkan.",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Gagal menambahkan laporan:", error);
    res.status(500).json({
      message: "Gagal menambahkan laporan kerusakan.",
      error: error.message,
    });
  }
};

// Mengedit laporan kerusakan
const updateDamageReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { equipment_id, title, description, severity, assigned_to, status } =
      req.body;

    const reportId = Number(id);
    const allowedSeverity = ["Rendah", "Sedang", "Tinggi"];
    const allowedStatus = ["Menunggu", "Diproses", "Selesai"];

    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({
        message: "ID laporan tidak valid.",
      });
    }

    if (!equipment_id || !title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: "Peralatan, judul, dan deskripsi wajib diisi.",
      });
    }

    if (!allowedSeverity.includes(severity)) {
      return res.status(400).json({
        message: "Tingkat kerusakan tidak valid.",
      });
    }

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Status laporan tidak valid.",
      });
    }

    const [equipment] = await db.query(
      "SELECT id FROM equipments WHERE id = ?",
      [equipment_id],
    );

    if (equipment.length === 0) {
      return res.status(404).json({
        message: "Peralatan tidak ditemukan.",
      });
    }

    if (assigned_to) {
      const [technician] = await db.query(
        "SELECT id FROM users WHERE id = ? AND role = 'technician'",
        [assigned_to],
      );

      if (technician.length === 0) {
        return res.status(400).json({
          message: "Teknisi yang dipilih tidak valid.",
        });
      }
    }

    const [result] = await db.query(
      `UPDATE damage_reports
       SET equipment_id = ?,
           assigned_to = ?,
           title = ?,
           description = ?,
           severity = ?,
           status = ?
       WHERE id = ?`,
      [
        equipment_id,
        assigned_to || null,
        title.trim(),
        description.trim(),
        severity,
        status,
        reportId,
      ],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Laporan kerusakan tidak ditemukan.",
      });
    }

    res.status(200).json({
      message: "Laporan kerusakan berhasil diperbarui.",
    });
  } catch (error) {
    console.error("Gagal memperbarui laporan:", error);
    res.status(500).json({
      message: "Gagal memperbarui laporan kerusakan.",
      error: error.message,
    });
  }
};

// Menghapus laporan kerusakan
const deleteDamageReport = async (req, res) => {
  try {
    const { id } = req.params;
    const reportId = Number(id);

    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({
        message: "ID laporan tidak valid.",
      });
    }

    const [result] = await db.query("DELETE FROM damage_reports WHERE id = ?", [
      reportId,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Laporan kerusakan tidak ditemukan.",
      });
    }

    res.status(200).json({
      message: "Laporan kerusakan berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus laporan:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "Laporan tidak dapat dihapus karena sudah digunakan dalam riwayat maintenance.",
      });
    }

    res.status(500).json({
      message: "Gagal menghapus laporan kerusakan.",
      error: error.message,
    });
  }
};

module.exports = {
  getDamageReports,
  getDamageReportOptions,
  createDamageReport,
  updateDamageReport,
  deleteDamageReport,
};
