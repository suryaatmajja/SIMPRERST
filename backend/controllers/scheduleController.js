const db = require("../config/db");

// Mengambil semua jadwal maintenance
const getSchedules = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        ms.id,
        ms.equipment_id,
        e.name AS equipment,
        ms.title,
        ms.scheduled_date,
        ms.status
      FROM maintenance_schedules ms
      JOIN equipments e ON ms.equipment_id = e.id
      ORDER BY ms.scheduled_date DESC, ms.id DESC
    `);

    res.status(200).json(rows);
  } catch (error) {
    console.error("Gagal mengambil jadwal:", error);
    res.status(500).json({
      message: "Gagal mengambil data jadwal maintenance.",
      error: error.message,
    });
  }
};

// Mengambil daftar peralatan untuk dropdown
const getEquipmentOptions = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, name, asset_code
      FROM equipments
      ORDER BY name ASC
    `);

    res.status(200).json(rows);
  } catch (error) {
    console.error("Gagal mengambil peralatan:", error);
    res.status(500).json({
      message: "Gagal mengambil daftar peralatan.",
      error: error.message,
    });
  }
};

// Menambahkan jadwal maintenance
const createSchedule = async (req, res) => {
  try {
    const { equipment_id, title, scheduled_date, status } = req.body;

    if (!equipment_id || !title || !scheduled_date) {
      return res.status(400).json({
        message: "Peralatan, kegiatan, dan tanggal wajib diisi.",
      });
    }

    const allowedStatuses = [
      "Terjadwal",
      "Sedang Dikerjakan",
      "Selesai",
      "Terlewat",
    ];

    if (!allowedStatuses.includes(status || "Terjadwal")) {
      return res.status(400).json({
        message: "Status jadwal tidak valid.",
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

    // ID 3 adalah akun admin untuk pengembangan saat ini.
    const [result] = await db.query(
      `INSERT INTO maintenance_schedules
       (equipment_id, created_by, title, scheduled_date, status)
       VALUES (?, ?, ?, ?, ?)`,
      [equipment_id, 3, title.trim(), scheduled_date, status || "Terjadwal"],
    );

    res.status(201).json({
      message: "Jadwal maintenance berhasil ditambahkan.",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Gagal menambahkan jadwal:", error);
    res.status(500).json({
      message: "Gagal menambahkan jadwal maintenance.",
      error: error.message,
    });
  }
};

// Mengedit jadwal maintenance
const updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const { equipment_id, title, scheduled_date, status } = req.body;

    const scheduleId = Number(id);

    if (!Number.isInteger(scheduleId) || scheduleId <= 0) {
      return res.status(400).json({
        message: "ID jadwal tidak valid.",
      });
    }

    if (!equipment_id || !title || !scheduled_date || !status) {
      return res.status(400).json({
        message: "Semua informasi jadwal wajib diisi.",
      });
    }

    const allowedStatuses = [
      "Terjadwal",
      "Sedang Dikerjakan",
      "Selesai",
      "Terlewat",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status jadwal tidak valid.",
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

    const [result] = await db.query(
      `UPDATE maintenance_schedules
       SET equipment_id = ?,
           title = ?,
           scheduled_date = ?,
           status = ?
       WHERE id = ?`,
      [equipment_id, title.trim(), scheduled_date, status, scheduleId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Jadwal maintenance tidak ditemukan.",
      });
    }

    res.status(200).json({
      message: "Jadwal maintenance berhasil diperbarui.",
    });
  } catch (error) {
    console.error("Gagal memperbarui jadwal:", error);
    res.status(500).json({
      message: "Gagal memperbarui jadwal maintenance.",
      error: error.message,
    });
  }
};

// Menghapus jadwal maintenance
const deleteSchedule = async (req, res) => {
  try {
    const scheduleId = Number(req.params.id);

    if (!Number.isInteger(scheduleId) || scheduleId <= 0) {
      return res.status(400).json({
        message: "ID jadwal tidak valid.",
      });
    }

    const [result] = await db.query(
      "DELETE FROM maintenance_schedules WHERE id = ?",
      [scheduleId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Jadwal maintenance tidak ditemukan.",
      });
    }

    res.status(200).json({
      message: "Jadwal maintenance berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus jadwal:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "Jadwal tidak dapat dihapus karena sudah digunakan dalam riwayat maintenance.",
      });
    }

    res.status(500).json({
      message: "Gagal menghapus jadwal maintenance.",
      error: error.message,
    });
  }
};

module.exports = {
  getSchedules,
  getEquipmentOptions,
  createSchedule,
  updateSchedule,
  deleteSchedule,
};
