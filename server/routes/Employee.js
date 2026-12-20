const express = require('express');
const router = express.Router();
const EmployeeController = require('../controllers/Employee');
const { requirePermission } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateMiddleware');
const { checkShiftHoursConflictsScheme, changeShiftHoursScheme, checkAppDurConfilctsScheme, changeAppDurScheme, checkBookingWindowConfilctsScheme, changeBookingWindowScheme, changeEmployeeDetalisScheme } = require('../scheme/employeeScheme');


router.patch('/check-change-shift-hours', validate(checkShiftHoursConflictsScheme), requirePermission('sameEmployee'), EmployeeController.checkConflicts);

router.patch('/change-shift-hours', validate(changeShiftHoursScheme), requirePermission('sameEmployee'), EmployeeController.changeShiftHours);

router.patch('/check-change-appointment-duration',validate(checkAppDurConfilctsScheme), requirePermission('sameEmployee'), EmployeeController.checkAppDurChangeAndConflict);

router.patch('/change-appointment-duration', validate(changeAppDurScheme), requirePermission('sameEmployee'), EmployeeController.changeAppDur);

router.patch('/check-change-booking-window', validate(checkBookingWindowConfilctsScheme), requirePermission('sameEmployee'), EmployeeController.checkBookingWinChangeAndConflicts);

router.patch('/change-booking-window', validate(changeBookingWindowScheme), requirePermission('sameEmployee'), EmployeeController.changeBookingWin);

router.patch('/change-employee-details',validate(changeEmployeeDetalisScheme), requirePermission('sameEmployee'), EmployeeController.changeEmpDetails);


module.exports = router