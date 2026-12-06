const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

// Import middleware
const { verifyToken, authorizeRole } = require("./middleware/authMiddleware");

// Import routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const costReportRoutes = require("./routes/costReportRoutes");
const maintenanceHistoryRoutes = require("./routes/maintenanceHistoryRoutes");
const maintenanceTaskRoutes = require("./routes/maintenanceTaskRoutes");
const scheduleRoutes = require("./routes/scheduleRoutes");
const damageReportRoutes = require("./routes/damageReportRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const equipmentRoutes = require("./routes/equipmentRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const app = express();

// Middleware utama
app.use(cors());
app.use(express.json());

// API utama
app.get("/", (req, res) => {
  res.json({
    message: "API SIMPREST berhasil berjalan!",
  });
});

// Cek koneksi database
app.get("/api/health/db", async (req, res) => {
  try {
    const [result] = await db.query("SELECT 1 AS status");

    res.json({
      message: "Database berhasil terhubung!",
      database_status: result[0].status,
    });
  } catch (error) {
    res.status(500).json({
      message: "Koneksi database gagal!",
      error: error.message,
    });
  }
});

// Autentikasi
app.use("/api/auth", authRoutes);

// Khusus Admin
app.use("/api/users", verifyToken, authorizeRole("admin"), userRoutes);

app.use(
  "/api/cost-reports",
  verifyToken,
  authorizeRole("admin"),
  costReportRoutes,
);

// Admin dan Teknisi
app.use("/api/maintenance-history", verifyToken, maintenanceHistoryRoutes);
app.use("/api/maintenance-tasks", verifyToken, maintenanceTaskRoutes);
app.use("/api/schedules", verifyToken, scheduleRoutes);
app.use("/api/damage-reports", verifyToken, damageReportRoutes);
app.use("/api/dashboard", verifyToken, dashboardRoutes);
app.use("/api/equipments", verifyToken, equipmentRoutes);
app.use("/api/categories", verifyToken, categoryRoutes);

// Menjalankan server secara lokal
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
}

// Export Express untuk Vercel
module.exports = app;
