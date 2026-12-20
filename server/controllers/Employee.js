const { checkShiftAndBreaksChanges, changeShiftHoursAndAddOrRemoveApps, checkAppointmentDurationChange, changeAppointmentDuration, checkBookingWindowChange, changeBookingWindow, changeEmployeeDetalis } = require("../services/employeeService");
const { getBusinessByEmployeeId } = require("../utils/DBFanctionsIVR");
const { validateAndSortDates } = require("../utils/utils");


const checkConflicts = async (req, res) => {
    let { employeeId } = req.query;
    const newShift = req.body;
    // employeeId = Number(employeeId);
    try {
        if (newShift.breaks > 2) {
            newShift.breaks = validateAndSortDates(newShift.breaks);
        }

        const ranges = await checkShiftAndBreaksChanges(employeeId, newShift);
        if (!ranges) {
            return res.status(200).json({ message: "אין שום שינויים בשעות" });
        }

        const businessId = await getBusinessByEmployeeId(employeeId);
        if (!businessId) {
            return res.status(404).json({ message: "העובד לא נמצא" });
        }
        const results = await changeShiftHoursAndAddOrRemoveApps(businessId, employeeId, newShift);

        return res.status(200).json({ results })
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

const changeShiftHours = async (req, res) => {
    // const { uuid } = req.params;
    let { employeeId } = req.query;
    // employeeId = Number(employeeId);
    const newShift = req.body;

    if (newShift.breaks > 2) {
        newShift.breaks = validateAndSortDates(newShift.breaks);
    }

    // const forceRemove = newShift.forceRemove ? newShift.forceRemove : false

    try {
        const businessId = await getBusinessByEmployeeId(employeeId);
        if (!businessId) {
            return res.status(404).json({ message: "העובד לא נמצא" });
        }
        const modifiedShift = await changeShiftHoursAndAddOrRemoveApps(businessId, employeeId, newShift, false, forceRemove);
        return res.status(200).json({ modifiedShift })

    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

const checkAppDurChangeAndConflict = async (req, res) => {
    let { employeeId } = req.query;
    employeeId = Number(employeeId);

    const newAppDur = req.body;
    // if (!newAppDur.effectiveDate || !newAppDur.duration) {
    //     return res.status(400).json({ message: "missing keys" })
    // }

    try {
        const isChange = await checkAppointmentDurationChange(employeeId, newAppDur);
        if (!isChange) {
            return res.status(200).json({ message: "לא נעשה שינוי במשך זמן התור" })
        }

        const businessId = await getBusinessByEmployeeId(employeeId);
        if (!businessId) {
            return res.status(404).json({ message: "העובד לא נמצא" });
        }

        const result = await changeAppointmentDuration(businessId, employeeId, newAppDur);
        return res.status(200).json(result)
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

const changeAppDur = async (req, res) => {
    let { employeeId } = req.query;
    // employeeId = Number(employeeId);

    const newAppDur = req.body;
    // if (!newAppDur.effectiveDate || !newAppDur.duration) {
    //     return res.status(400).json({ message: "missing keys" })
    // }

    // const forceRemove = newAppDur.forceRemove ? newAppDur.forceRemove : false

    try {
        const businessId = await getBusinessByEmployeeId(employeeId);
        if (!businessId) {
            return res.status(404).json({ message: "העובד לא נמצא" });
        }
        const result = await changeAppointmentDuration(businessId, employeeId, newAppDur, false, forceRemove);
        return res.status(200).json(result)
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

const checkBookingWinChangeAndConflicts = async (req, res) => {
    let { employeeId } = req.query;
    // employeeId = Number(employeeId);

    const newBookingWin = req.body;

    // if (!newBookingWin.bookingWindow) {
    //     return res.status(400).json({ message: "missing keys" })
    // }

    try {
        const isChange = await checkBookingWindowChange(employeeId, newBookingWin);
        if (!isChange) {
            return res.status(200).json({ message: "לא נעשה שינוי בחלון הזמנות התורים" })
        }

        const businessId = await getBusinessByEmployeeId(employeeId);
        if (!businessId) {
            return res.status(404).json({ message: "העובד לא נמצא" });
        }

        const result = await changeBookingWindow(businessId, employeeId, newBookingWin);
        return res.status(200).json(result)

    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

const changeBookingWin = async (req, res) => {
    let { employeeId } = req.query;
    // employeeId = Number(employeeId);

    const newBookingWin = req.body;

    // if (!newBookingWin.bookingWindow) {
    //     return res.status(400).json({ message: "missing keys" })
    // }

    // const forceRemove = newBookingWin.forceRemove ? newBookingWin.forceRemove : false

    try {
        const businessId = await getBusinessByEmployeeId(employeeId);
        if (!businessId) {
            return res.status(404).json({ message: "העובד לא נמצא" });
        }
        const result = await changeBookingWindow(businessId, employeeId, newBookingWin, false, forceRemove);
        return res.status(200).json(result)
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

const changeEmpDetails = async (req, res) => {
    let { employeeId } = req.query;
    // employeeId = Number(employeeId);

    const updateData = req.body;

    if (updateData.employeeCode && req.currentUser.role !== "admin") {
        return res.status(403).json({ message: "אין לך הרשאות שינוי" });
    }

    try {
        const upadtedRow = await changeEmployeeDetalis(employeeId, updateData);
        return res.status(200).json(upadtedRow);
    } catch (err) {
        return res.status(err.statusCode).json({ message: err.message })
    }
}

module.exports = {
    checkConflicts,
    changeShiftHours,
    checkAppDurChangeAndConflict,
    changeAppDur,
    checkBookingWinChangeAndConflicts,
    changeBookingWin,
    changeEmpDetails
}