require('dotenv').config();
const mysql = require("mysql2");

var dbconnect = {
  getConnection: function () {

      var conn = mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    return conn;
  }
};

module.exports = dbconnect;
