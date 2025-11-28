
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/bookController');
const { upload } = require('../utils/fileHandler');
const { auth, requireRole } = require('../middlewares/authMiddleware');

router.get('/', ctrl.list);
router.get('/:id', ctrl.get);
router.post('/', auth(true), requireRole('Admin', 'Seller'), ctrl.create);
router.put('/:id', auth(true), requireRole('Admin', 'Seller'), ctrl.update);
router.delete('/:id', auth(true), requireRole('Admin', 'Seller'), ctrl.remove);
router.post('/:id/image', auth(true), requireRole('Admin', 'Seller'), upload.single('file'), ctrl.uploadImage);

module.exports = router;
