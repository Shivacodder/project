
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderController');
const { auth, requireRole } = require('../middlewares/authMiddleware');

router.post('/', auth(true), requireRole('Customer'), ctrl.create);
router.get('/', auth(true), ctrl.list);
router.get('/:id', auth(true), ctrl.get);
router.put('/:id/status', auth(true), requireRole('Admin', 'Seller'), ctrl.updateStatus);

router.get('/reports/daily-sales', auth(true), requireRole('Admin', 'Seller'), ctrl.dailySales);
router.get('/reports/top-books', auth(true), requireRole('Admin', 'Seller'), ctrl.topBooks);

module.exports = router;
