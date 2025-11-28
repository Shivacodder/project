
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/authorController');
const { auth, requireRole } = require('../middlewares/authMiddleware');

router.post('/', auth(true), requireRole('Admin', 'Seller'), ctrl.create);
router.get('/', ctrl.list);
router.get('/:id', ctrl.get);
router.put('/:id', auth(true), requireRole('Admin', 'Seller'), ctrl.update);
router.delete('/:id', auth(true), requireRole('Admin'), ctrl.remove);
router.get('/:id/books', ctrl.booksByAuthor);

module.exports = router;
