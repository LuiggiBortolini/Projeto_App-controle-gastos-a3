const repo = require('../repositories/transactions.repository');
const categories = require('../repositories/categories.repository');

const validAmount = (v) => !Number.isNaN(Number(v)) && Number(v) > 0;

// GET /api/transactions?month=&category_id=&page=&limit=
// Resposta: { data, page, limit, total, totalPages }
exports.list = async (req, res, next) => {
  try {
    const { month, category_id } = req.query;
    const page = req.query.page || 1;
    const limit = req.query.limit || 20;

    const { rows, total } = await repo.findAll(req.user.uid, { month, category_id, page, limit });
    res.json({ data: rows, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
};

exports.get = async (req, res, next) => {
  try {
    const item = await repo.findById(req.params.id, req.user.uid);
    if (!item) return res.status(404).json({ error: 'Lançamento não encontrado' });
    res.json(item);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { category_id, description, amount } = req.body;
    if (!description) return res.status(400).json({ error: 'description é obrigatório' });
    if (!validAmount(amount)) return res.status(400).json({ error: 'amount deve ser um número maior que 0' });
    if (!category_id) return res.status(400).json({ error: 'category_id é obrigatório' });

    const cat = await categories.findById(category_id, req.user.uid);
    if (!cat) return res.status(400).json({ error: 'Categoria inexistente' });

    res.status(201).json(await repo.create(req.user.uid, req.body));
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { category_id, amount } = req.body;
    if (amount !== undefined && !validAmount(amount)) {
      return res.status(400).json({ error: 'amount deve ser um número maior que 0' });
    }
    if (category_id !== undefined) {
      const cat = await categories.findById(category_id, req.user.uid);
      if (!cat) return res.status(400).json({ error: 'Categoria inexistente' });
    }
    const item = await repo.update(req.params.id, req.user.uid, req.body);
    if (!item) return res.status(404).json({ error: 'Lançamento não encontrado' });
    res.json(item);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const ok = await repo.remove(req.params.id, req.user.uid);
    if (!ok) return res.status(404).json({ error: 'Lançamento não encontrado' });
    res.status(204).send();
  } catch (e) { next(e); }
};
