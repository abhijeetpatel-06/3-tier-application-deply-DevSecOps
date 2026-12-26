const fs = require('node:fs');
const mysql = require('mysql2/promise');

function createRepo(env = process.env) {
  for (const key of ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME']) {
    if (!env[key]) throw new Error(`missing environment variable ${key}`);
  }
  const pool = mysql.createPool({
    host: env.DB_HOST,
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    connectionLimit: 10,
    connectTimeout: 5000,
    // on RDS, point DB_SSL_CA at the AWS certificate bundle
    ssl: env.DB_SSL_CA ? { ca: fs.readFileSync(env.DB_SSL_CA, 'utf8') } : undefined,
  });
  const run = async (sql, params) => (await pool.execute(sql, params))[0];
  const one = async (id) => (await run('SELECT * FROM employees WHERE id = ?', [id]))[0];

  return {
    init: () => run(`CREATE TABLE IF NOT EXISTS employees (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      department VARCHAR(80) NOT NULL,
      position VARCHAR(80) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`),
    ping: () => run('SELECT 1'),
    list(search = '') {
      const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
      return run('SELECT * FROM employees WHERE name LIKE ? OR email LIKE ? OR department LIKE ? ORDER BY id DESC', [like, like, like]);
    },
    get: one,
    async create(e) {
      const result = await run('INSERT INTO employees (name, email, department, position) VALUES (?, ?, ?, ?)', [e.name, e.email, e.department, e.position]);
      return one(result.insertId);
    },
    async update(id, e) {
      await run('UPDATE employees SET name = ?, email = ?, department = ?, position = ? WHERE id = ?', [e.name, e.email, e.department, e.position, id]);
      return one(id);
    },
    remove: async (id) => (await run('DELETE FROM employees WHERE id = ?', [id])).affectedRows > 0,
    close: () => pool.end(),
  };
}

module.exports = { createRepo };
