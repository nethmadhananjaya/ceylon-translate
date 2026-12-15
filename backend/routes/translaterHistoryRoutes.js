const express = require('express');
const router = express.Router();
const controller = require('../controllers/translaterHistoryController');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.post('/', controller.setTranslaterHistory);
router.get('/', controller.getTranslaterHistory);
router.get('/:itemid', controller.getOneTranslaterHistory);
router.patch('/:itemid', controller.updateTranslaterHistory);
router.delete('/:itemid', controller.deleteOneTranslationHistory);
router.delete('/', controller.deleteAllTranslationHistory);

module.exports = router;
