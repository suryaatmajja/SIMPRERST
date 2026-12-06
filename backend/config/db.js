const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");

const caPath = path.join(__dirname, "../certs/ca.pem");

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 4000,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  ssl: {
    ca: process.env.DB_SSL_CA
      ? process.env.DB_SSL_CA.replace(/\\n/g, "\n")
      : fs.readFileSync(caPath, "utf8"),
  },
});

module.exports = db.promise();
