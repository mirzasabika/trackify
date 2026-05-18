const express  = require('express');
const { body } = require('express-validator');
const ctrl     = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

const txnValidation = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be positive'),
  body('category').trim().notEmpty().withMessage('Category required'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('date').isDate().withMessage('Valid date required'),
];

router.get('/',         ctrl.getAll);
router.get('/:id',      ctrl.getOne);
router.post('/',        txnValidation, ctrl.create);
router.put('/:id',      ctrl.update);
router.delete('/bulk',  ctrl.bulkDelete);
router.delete('/:id',   ctrl.remove);

module.exports = router;
