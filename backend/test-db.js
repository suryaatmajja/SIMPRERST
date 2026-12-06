require("dotenv").config();

const db = require("./config/db");

async function testConnection() {
  try {
    const [rows] = await db.query(
      "SELECT VERSION() AS version, DATABASE() AS database_name",
    );

    console.log("Koneksi database berhasil!");
    console.log("Versi database:", rows[0].version);
    console.log("Nama database:", rows[0].database_name);
  } catch (error) {
    console.error("Koneksi database gagal!");
    console.error(error.message);
  } finally {
    await db.end();
  }
}

testConnection();
