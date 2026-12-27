const express = require('express');
const router = express.Router({ mergeParams: true });
const AdminController = require('../controllers/Admin');
const { requirePermission } = require('../middlewares/authMiddleware');
const { validate, validateBody } = require('../middlewares/validateMiddleware');
const { updateBusinessDetailsScheme, updateBusinessSettingsScheme, createEmployeeScheme, createBusinessScheme } = require('../scheme/adminScheme');


router.patch('/update-business-details', validate(updateBusinessDetailsScheme) ,requirePermission("adminOnly"), AdminController.updateBusinessDetails);

router.patch('/update-business-settings', validate(updateBusinessSettingsScheme) ,requirePermission("adminOnly"), AdminController.updateBusinessSettings);

router.patch('/create-employee', validate(createEmployeeScheme) ,requirePermission("adminOnly"), AdminController.createEmployee);

router.post('/create-business', validateBody(createBusinessScheme), AdminController.createBusiness);

module.exports = router
