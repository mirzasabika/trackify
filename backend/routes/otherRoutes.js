const express = require('express');
const budgetCtrl    = require('../controllers/budgetController');
const analyticsCtrl = require('../controllers/analyticsController');
const { protect }   = require('../middleware/auth');

const budgetRouter    = express.Router();
const analyticsRouter = express.Router();

budgetRouter.use(protect);
budgetRouter.get('/',    budgetCtrl.getBudget);
budgetRouter.post('/',   budgetCtrl.setBudget);
budgetRouter.delete('/', budgetCtrl.deleteBudget);

analyticsRouter.use(protect);
analyticsRouter.get('/summary',    analyticsCtrl.getSummary);
analyticsRouter.get('/monthly',    analyticsCtrl.getMonthly);
analyticsRouter.get('/categories', analyticsCtrl.getCategories);
analyticsRouter.get('/trends',     analyticsCtrl.getTrends);

module.exports = { budgetRouter, analyticsRouter };
