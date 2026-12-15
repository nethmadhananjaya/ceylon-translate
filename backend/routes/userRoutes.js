const express = require('express');
const auth = require('../controllers/auth.controllers');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const rateLimit = require('../middleware/rateLimit');
const router = express.Router();

router.post('/register', rateLimit({ max: 8 }), auth.register);
router.post('/login', rateLimit({ max: 10 }), auth.login);
router.post('/sendVerificationCode', rateLimit({ max: 4 }), auth.sendVerificationKey);
router.post('/changePassword', rateLimit({ max: 5 }), auth.changePassword);

router.post('/profile', authenticate, auth.getDetails);
router.put('/updateUser', authenticate, auth.updateUser);
router.post('/deleteUser', authenticate, auth.deleteUser);
router.post('/resetPassword', authenticate, rateLimit({ max: 5 }), auth.checkOldPassword);
router.post('/getAllUsers', authenticate, requireAdmin, auth.getUsers);
router.post('/adminRegister', authenticate, requireAdmin, auth.adminRegister);

module.exports = router;
