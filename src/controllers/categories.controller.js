const repo = require('../repositories/categories.repository');

const TYPES = ['income', 'expense'];

exports.list = async (req, res, next) => {
  try {
    const { type } = req.query;
    if (type !== undefined && !TYPES.includes(type)) {
      return res.status(400).json({ error: "type deve ser 'income' ou 'expense'" });
    }
    res.json(await repo.findAll(req.user.uid, { type }));
  } catch (e) { next(e); }
};

exports.get = async (req, res, next) => {
  try {
    const item = await repo.findById(req.params.id, req.user.uid);
    if (!item) return res.status(404).json({ error: 'Categoria não encontrada' });
    res.json(item);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, type } = req.body;
    if (!name) return res.status(400).json({ error: 'name é obrigatório' });
    if (!TYPES.includes(type)) return res.status(400).json({ error: "type deve ser 'income' ou 'expense'" });
    res.status(201).json(await repo.create(req.user.uid, { name, type }));
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { type } = req.body;
    if (type !== undefined && !TYPES.includes(type)) {
      return res.status(400).json({ error: "type deve ser 'income' ou 'expense'" });
    }

    const current = await repo.findById(req.params.id, req.user.uid);
    if (!current) return res.status(404).json({ error: 'Categoria não encontrada' });

    // Regra nova: trocar receita <-> despesa bagunçaria os relatórios dos lançamentos já feitos
    if (type !== undefined && type !== current.type) {
      const total = await repo.countTransactions(req.params.id, req.user.uid);
      if (total > 0) {
        return res.status(409).json({
          error: 'Não é possível alterar o tipo de uma categoria que já possui lançamentos',
        });
      }
    }

    const item = await repo.update(req.params.id, req.user.uid, req.body);
    res.json(item);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const ok = await repo.remove(req.params.id, req.user.uid);
    if (!ok) return res.status(404).json({ error: 'Categoria não encontrada' });
    res.status(204).send();
  } catch (e) { next(e); }
};
