const router = require('express').Router();
const c = require('../controllers/categories.controller');
const validate = require('../middlewares/validate');
const { idParam } = require('../validators/common.validator');
const v = require('../validators/categories.validator');

router.get('/', validate(v.listQuery, 'query'), c.list);
router.get('/:id', validate(idParam, 'params'), c.get);
router.post('/', validate(v.create), c.create);
router.put('/:id', validate(idParam, 'params'), validate(v.update), c.update);
router.delete('/:id', validate(idParam, 'params'), c.remove);

module.exports = router;
