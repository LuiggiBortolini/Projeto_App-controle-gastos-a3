const db = require('../config/db');
const { monthRange } = require('../utils/month');

const SELECT = `
  SELECT t.id, t.description, t.amount, t.date, t.category_id,
         c.name AS category_name, c.type
    FROM transactions t
    JOIN categories c ON c.id = t.category_id`;

// filtros opcionais: month (YYYY-MM) e category_id; paginação: page e limit
// Retorna { rows, total }
exports.findAll = async (uid, { month, category_id, page = 1, limit = 20 } = {}) => {
  const params = [uid];
  let where = ' WHERE t.user_uid=$1';
  if (month) {
    const { start, end } = monthRange(month);
    params.push(start, end);
    where += ` AND t.date >= $${params.length - 1} AND t.date < $${params.length}`;
  }
  if (category_id) { params.push(category_id); where += ` AND t.category_id=$${params.length}`; }

  const countResult = await db.query(`SELECT COUNT(*) FROM transactions t${where}`, params);
  const total = Number(countResult.rows[0].count);

  const offset = (page - 1) * limit;
  const { rows } = await db.query(
    `${SELECT}${where} ORDER BY t.date DESC, t.id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset]
  );

  return { rows, total };
};

exports.findById = async (id, uid) =>
  (await db.query(`${SELECT} WHERE t.id=$1 AND t.user_uid=$2`, [id, uid])).rows[0];

exports.create = async (uid, { category_id, description, amount, date }) => {
  const { rows } = await db.query(
    `INSERT INTO transactions (user_uid, category_id, description, amount, date)
     VALUES ($1,$2,$3,$4,COALESCE($5, CURRENT_DATE)) RETURNING id`,
    [uid, category_id, description, amount, date || null]
  );
  return exports.findById(rows[0].id, uid);
};

exports.update = async (id, uid, { category_id, description, amount, date }) => {
  const { rows } = await db.query(
    `UPDATE transactions
        SET category_id=COALESCE($3,category_id),
            description=COALESCE($4,description),
            amount=COALESCE($5,amount),
            date=COALESCE($6,date)
      WHERE id=$1 AND user_uid=$2 RETURNING id`,
    [id, uid, category_id, description, amount, date]
  );
  return rows[0] ? exports.findById(id, uid) : undefined;
};

exports.remove = async (id, uid) =>
  (await db.query('DELETE FROM transactions WHERE id=$1 AND user_uid=$2', [id, uid])).rowCount > 0;
