const db = require("../config/db");

// GET: Mengambil seluruh data peralatan
const getEquipments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        e.id,
        e.category_id,
        e.asset_code,
        e.name,
        c.name AS category,
        e.location,
        e.purchase_date,
        e.\`condition\` AS \`condition\`,
        e.status
      FROM equipments e
      JOIN categories c ON e.category_id = c.id
      ORDER BY e.id DESC
    `);

    res.status(200).json(rows);
  } catch (error) {
    console.error("Gagal mengambil data peralatan:", error);
    res.status(500).json({
      message: "Gagal mengambil data peralatan.",
      error: error.message,
    });
  }
};

// GET: Mengambil pilihan kategori
const getCategoryOptions = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, name
      FROM categories
      ORDER BY name ASC
    `);

    res.status(200).json(rows);
  } catch (error) {
    console.error("Gagal mengambil kategori:", error);
    res.status(500).json({
      message: "Gagal mengambil data kategori.",
      error: error.message,
    });
  }
};

// POST: Menambahkan peralatan
const createEquipment = async (req, res) => {
  try {
    const {
      category_id,
      asset_code,
      name,
      location,
      purchase_date,
      condition,
      status,
    } = req.body;

    if (!category_id || !asset_code || !name || !location) {
      return res.status(400).json({
        message: "Kategori, kode aset, nama, dan lokasi wajib diisi.",
      });
    }

    const allowedConditions = ["Baik", "Perlu Perbaikan", "Rusak"];
    const allowedStatuses = ["Aktif", "Dalam Perbaikan", "Tidak Aktif"];

    if (condition && !allowedConditions.includes(condition)) {
      return res.status(400).json({
        message: "Kondisi peralatan tidak valid.",
      });
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status peralatan tidak valid.",
      });
    }

    const [categories] = await db.query(
      "SELECT id FROM categories WHERE id = ?",
      [category_id],
    );

    if (categories.length === 0) {
      return res.status(400).json({
        message: "Kategori tidak ditemukan.",
      });
    }

    const [result] = await db.query(
      `INSERT INTO equipments
        (category_id, asset_code, name, location, purchase_date, \`condition\`, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        category_id,
        asset_code,
        name,
        location,
        purchase_date || null,
        condition || "Baik",
        status || "Aktif",
      ],
    );

    res.status(201).json({
      message: "Peralatan berhasil ditambahkan.",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Gagal menambahkan peralatan:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Kode aset sudah digunakan.",
      });
    }

    res.status(500).json({
      message: "Gagal menambahkan peralatan.",
      error: error.message,
    });
  }
};

// PUT: Mengubah data peralatan
const updateEquipment = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      category_id,
      asset_code,
      name,
      location,
      purchase_date,
      condition,
      status,
    } = req.body;

    if (!category_id || !asset_code || !name || !location) {
      return res.status(400).json({
        message: "Kategori, kode aset, nama, dan lokasi wajib diisi.",
      });
    }

    const allowedConditions = ["Baik", "Perlu Perbaikan", "Rusak"];
    const allowedStatuses = ["Aktif", "Dalam Perbaikan", "Tidak Aktif"];

    if (condition && !allowedConditions.includes(condition)) {
      return res.status(400).json({
        message: "Kondisi peralatan tidak valid.",
      });
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status peralatan tidak valid.",
      });
    }

    const [existing] = await db.query(
      "SELECT id FROM equipments WHERE id = ?",
      [id],
    );

    if (existing.length === 0) {
      return res.status(404).json({
        message: "Peralatan tidak ditemukan.",
      });
    }

    const [categories] = await db.query(
      "SELECT id FROM categories WHERE id = ?",
      [category_id],
    );

    if (categories.length === 0) {
      return res.status(400).json({
        message: "Kategori tidak ditemukan.",
      });
    }

    await db.query(
      `UPDATE equipments
       SET category_id = ?,
           asset_code = ?,
           name = ?,
           location = ?,
           purchase_date = ?,
           \`condition\` = ?,
           status = ?
       WHERE id = ?`,
      [
        category_id,
        asset_code,
        name,
        location,
        purchase_date || null,
        condition || "Baik",
        status || "Aktif",
        id,
      ],
    );

    res.status(200).json({
      message: "Data peralatan berhasil diperbarui.",
    });
  } catch (error) {
    console.error("Gagal memperbarui peralatan:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Kode aset sudah digunakan.",
      });
    }

    res.status(500).json({
      message: "Gagal memperbarui peralatan.",
      error: error.message,
    });
  }
};

// DELETE: Menghapus peralatan
const deleteEquipment = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM equipments WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Peralatan tidak ditemukan.",
      });
    }

    res.status(200).json({
      message: "Peralatan berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus peralatan:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "Peralatan tidak dapat dihapus karena masih digunakan pada jadwal atau riwayat maintenance.",
      });
    }

    res.status(500).json({
      message: "Gagal menghapus peralatan.",
      error: error.message,
    });
  }
};

module.exports = {
  getEquipments,
  getCategoryOptions,
  createEquipment,
  updateEquipment,
  deleteEquipment,
};
