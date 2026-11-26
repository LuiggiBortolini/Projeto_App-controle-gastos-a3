const db = require('../config/db');

exports.findAll = async (uid) =>
  (await db.query('SELECT * FROM categories WHERE user_uid=$1 ORDER BY name', [uid])).rows;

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
