const mysql = require('mysql2/promise');
//require('dotenv').config();
require('dotenv').config({ path: '../.env' });

const pool = mysql.createPool({
  host:              process.env.DB_HOST     || 'localhost',
  port:              process.env.DB_PORT     || 3306,
  user:              process.env.DB_USER     || 'root',
  password:          process.env.DB_PASSWORD || 'b0NanZ@#06',
  database:          process.env.DB_NAME     || 'biblioteca',
  waitForConnections: true,
  connectionLimit:   10,
  queueLimit:        0,
  timezone:          '-03:00',
});

pool.getConnection()
  .then(conn => {
    console.log('✅  MySQL conectado com sucesso!');
    conn.release();
  })
  .catch(err => {
    console.error('❌  Falha ao conectar ao MySQL:', err.message);
    process.exit(1);
  });

module.exports = pool;
