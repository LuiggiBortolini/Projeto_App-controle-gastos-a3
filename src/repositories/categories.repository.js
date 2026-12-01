const db = require('../config/db');

// filtro opcional: type ('income' | 'expense')
exports.findAll = async (uid, { type } = {}) => {
  const params = [uid];
  let where = 'WHERE user_uid=$1';
  if (type) { params.push(type); where += ` AND type=$${params.length}`; }
  return (await db.query(`SELECT * FROM categories ${where} ORDER BY name`, params)).rows;
};

exports.findById = async (id, uid) =>
  (await db.query('SELECT * FROM categories WHERE id=$1 AND user_uid=$2', [id, uid])).rows[0];

exports.create = async (uid, { name, type }) =>
  (await db.query(
    'INSERT INTO categories (user_uid, name, type) VALUES ($1,$2,$3) RETURNING *',
    [uid, name, type]
  )).rows[0];

exports.update = async (id, uid, { name, type }) =>
  (await db.query(
    `UPDATE categories SET name=COALESCE($3,name), type=COALESCE($4,type)
      WHERE id=$1 AND user_uid=$2 RETURNING *`,
    [id, uid, name, type]
  )).rows[0];

exports.remove = async (id, uid) =>
  (await db.query('DELETE FROM categories WHERE id=$1 AND user_uid=$2', [id, uid])).rowCount > 0;

// quantos lançamentos usam esta categoria
exports.countTransactions = async (id, uid) =>
  Number((await db.query(
    'SELECT COUNT(*) FROM transactions WHERE category_id=$1 AND user_uid=$2',
    [id, uid]
  )).rows[0].count);
