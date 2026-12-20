const express = require('express');
const router = express.Router({ mergeParams: true });
const AuthContorller = require('../controllers/Auth');
const { requireAuth } = require('../middlewares/authMiddleware');
const { validate, validateQuery, validateBody } = require('../middlewares/validateMiddleware');
const { signupScheme, loginScheme, inviteTokenScheme, activeAccountScheme, changePasswordScheme } = require('../scheme/authScheme');

router.post('/signup', validate(signupScheme), AuthContorller.signUp);

router.post('/login', validate(loginScheme), AuthContorller.login);

router.get('/verify-token', validateQuery(inviteTokenScheme), AuthContorller.verifyToken);

router.post('/resend-invite', validateQuery(inviteTokenScheme) ,AuthContorller.resendInvite);

router.post('/active-account', validate(activeAccountScheme), AuthContorller.activateAccount);

router.post('/change-password', validateBody(changePasswordScheme), requireAuth(),  AuthContorller.changePass);

module.exports = router
