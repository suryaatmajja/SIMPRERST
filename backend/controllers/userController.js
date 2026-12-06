const db = require("../config/db");
const bcrypt = require("bcryptjs");

// GET: Menampilkan seluruh pengguna
const getUsers = async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, name, email, role, created_at FROM users ORDER BY id DESC",
    );

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET: Menampilkan pengguna berdasarkan ID
const getUserById = async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
      [req.params.id],
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "Pengguna tidak ditemukan",
      });
    }

    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST: Menambahkan pengguna
const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Semua field wajib diisi",
      });
    }

    if (!["admin", "technician"].includes(role)) {
      return res.status(400).json({
        message: "Role tidak valid",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role],
    );

    res.status(201).json({
      message: "Pengguna berhasil ditambahkan",
      id: result.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email sudah digunakan",
      });
    }

    res.status(500).json({ message: error.message });
  }
};

// PUT: Mengubah pengguna
const updateUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const { id } = req.params;

    if (!name || !email || !role) {
      return res.status(400).json({
        message: "Nama, email, dan role wajib diisi",
      });
    }

    if (!["admin", "technician"].includes(role)) {
      return res.status(400).json({
        message: "Role tidak valid",
      });
    }

    let query;
    let values;

    if (password && password.trim() !== "") {
      const hashedPassword = await bcrypt.hash(password, 10);

      query =
        "UPDATE users SET name = ?, email = ?, password = ?, role = ? WHERE id = ?";

      values = [name, email, hashedPassword, role, id];
    } else {
      query = "UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?";

      values = [name, email, role, id];
    }

    const [result] = await db.query(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Pengguna tidak ditemukan",
      });
    }

    res.json({
      message: "Pengguna berhasil diperbarui",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email sudah digunakan",
      });
    }

    res.status(500).json({ message: error.message });
  }
};

// DELETE: Menghapus pengguna
const deleteUser = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM users WHERE id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Pengguna tidak ditemukan",
      });
    }

    res.json({
      message: "Pengguna berhasil dihapus",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
