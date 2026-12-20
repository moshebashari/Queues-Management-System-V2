const express = require('express');
const router = express.Router();
const UserController = require('../controllers/User');
const { requireAuth } = require('../middlewares/authMiddleware');
const { validateBody } = require('../middlewares/validateMiddleware');
const { changeProfileScheme } = require('../scheme/userScheme');

router.get('/profile', requireAuth(), UserController.getUserProfile)

router.patch('/update-profile', validateBody(changeProfileScheme), requireAuth(), UserController.changeUserProfile)

module.exports = router