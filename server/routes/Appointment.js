const express = require('express');
const router = express.Router();
const AppointmentController = require('../controllers/Appointment');
const { checkAppointmentAccess, requirePermission } = require('../middlewares/authMiddleware');
const { validateParams, validate } = require('../middlewares/validateMiddleware');
const { lockAppointmentScheme, bookAppointmentScheme, cancelAppointmentScheme, updateAppointmentScheme } = require('../scheme/appointmentScheme');

router.patch('/:uuid/lock',validateParams(lockAppointmentScheme), AppointmentController.lockApp);

router.patch('/:uuid/book',validate(bookAppointmentScheme), checkAppointmentAccess(null, true), AppointmentController.bookApp);

router.patch('/:uuid/cancel',validate(cancelAppointmentScheme), checkAppointmentAccess('canCancelOthers'), AppointmentController.cancelApp);

router.patch('/:uuid/update-app', validate(updateAppointmentScheme), checkAppointmentAccess('canUpdateOthers'), AppointmentController.updateApp);

router.patch('/:uuid/update-exten', checkAppointmentAccess('canUpdateOthers'), AppointmentController.updateExten);

router.patch('/block', requirePermission('canBlockOthers'), AppointmentController.blockApp);

module.exports = router
