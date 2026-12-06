const db = require("../config/db");

// GET: Menampilkan semua kategori
const getCategories = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, description FROM categories ORDER BY id DESC",
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({
      message: "Gagal mengambil data kategori.",
      error: error.message,
    });
  }
};

// POST: Menambahkan kategori
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Nama kategori wajib diisi.",
      });
    }

    const [existing] = await db.query(
      "SELECT id FROM categories WHERE name = ?",
      [name.trim()],
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Nama kategori sudah digunakan.",
      });
    }

    const [result] = await db.query(
      "INSERT INTO categories (name, description) VALUES (?, ?)",
      [name.trim(), description?.trim() || null],
    );

    res.status(201).json({
      message: "Kategori berhasil ditambahkan.",
      id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Gagal menambahkan kategori.",
      error: error.message,
    });
  }
};

// PUT: Mengubah kategori
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Nama kategori wajib diisi.",
      });
    }

    const [category] = await db.query(
      "SELECT id FROM categories WHERE id = ?",
      [id],
    );

    if (category.length === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan.",
      });
    }

    const [existing] = await db.query(
      "SELECT id FROM categories WHERE name = ? AND id != ?",
      [name.trim(), id],
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Nama kategori sudah digunakan.",
      });
    }

    await db.query(
      "UPDATE categories SET name = ?, description = ? WHERE id = ?",
      [name.trim(), description?.trim() || null, id],
    );

    res.json({
      message: "Kategori berhasil diperbarui.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Gagal memperbarui kategori.",
      error: error.message,
    });
  }
};

// DELETE: Menghapus kategori
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM categories WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan.",
      });
    }

    res.json({
      message: "Kategori berhasil dihapus.",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "Kategori tidak dapat dihapus karena masih digunakan oleh data peralatan.",
      });
    }

    res.status(500).json({
      message: "Gagal menghapus kategori.",
      error: error.message,
    });
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
