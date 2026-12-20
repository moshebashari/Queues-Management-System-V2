const { Op, where } = require('sequelize');
const { Shift, Break, Employee, EmployeeConfigs, Appointment, PendingEmployeeConfigs, User, sequelize } = require('../models');
const { generateSlotsPerDay, isJewishHolidayPerDate, getdifferenceSlots, convertDateAndHourToUtcDate, checkDistantAppWinPerDate } = require('../utils/utils');
const { DateTime } = require('luxon');
const { generateSlotPerEmployee } = require('../utils/generateSlots');

const currentDate = new Date("2026-05-17T00:00:00");

const findEndDate = async (employeeId, options = {}) => {

    const { transaction } = options;

    const endDate = await Appointment.findOne({
        where: {
            employeeId,
            // [Op.or]: [
            //     { status: 'available' },
            //     { status: 'pending' }
            // ]
        },
        raw: true,
        attributes: ['appointment_date_time'],
        order: [['appointment_date_time', 'DESC']],
        transaction
    })

    console.log(endDate)
    return endDate.appointment_date_time
}

const generateSlotsForShiftChanges = async (businessId, employeeId, newShift) => {
    const employeeConfigs = await EmployeeConfigs.findOne({
        where: {
            employeeId
        },
        raw: true
    })

    // const oldShift = await Shift.findOne({
    //     where: {
    //         employeeId,
    //         dayOfWeek: newShift.dayOfWeek
    //     },
    //     raw: true
    // })

    const { effectiveDate } = newShift;

    console.log(employeeConfigs)
    if (!employeeConfigs) {
        throw new Error("employee configs doesn't found");
    }

    const startDate = effectiveDate ? new Date(effectiveDate) : new Date();
    const endDate = await findEndDate(employeeId);
    let current = DateTime.fromJSDate(startDate);
    console.log(current);
    const end = DateTime.fromJSDate(endDate);
    console.log(end)

    const newSlots = [];
    const dates = []
    const dayOfWeek = newShift.dayOfWeek === 0 ? 7 : newShift.dayOfWeek;
    while (current <= end) {
        if (current.setZone("Asia/Jerusalem").weekday !== dayOfWeek || isJewishHolidayPerDate(current.toUTC().toJSDate())) {
            // current.setDate(current.getDate() + 1);
            current = current.plus({ days: 1 })
            continue;
        }

        // const startTime = changeDefinitions && changeDefinitions['shift_start'].effectiveDate < current ? newShift.startTime : oldShift.startTime;
        // const endTime = changeDefinitions && changeDefinitions['shift_end'].effectiveDate < current ? newShift.endTime : oldShift.endTime

        // let breaks = [];
        // if (changeDefinitions){
        //     breaks = newShift.breaks.filter(b => {
        //         const targetDate = changeDefinitions[b.type].effectiveDate;
        //         if (!targetDate) return false;

        //         return targetDate <= current
        //     })
        // }
        const date = current.toISODate();
        dates.push(date);
        const slotsPerDay = generateSlotsPerDay(date, newShift.startTime, newShift.endTime, newShift.breaks, employeeConfigs.appointmentDuration, employeeId, businessId);
        newSlots.push(...slotsPerDay)
        // current.setDate(current.getDate() + 1);
        current = current.plus({ days: 1 })

    }

    const datesConditions = dates.map(date => {
        return {
            appointmentDateTime: {
                [Op.between]: [`${date} 00:00:00`, `${date} 23:59:59`]
            }
        }
    });

    const oldSlots = await Appointment.findAll({
        where: {
            employeeId,
            [Op.or]: datesConditions
        },
        raw: true,
        attributes: ['appointment_date_time', 'status', 'name', 'contact_phone', 'reminder_options'],
        order: [['appointment_date_time', 'ASC']]
    })

    // console.log(oldSlots)
    const { newSlotsDiff, oldSlotsDiff } = getdifferenceSlots(newSlots, oldSlots);
    const conflictsSlots = oldSlotsDiff.filter(slot => slot.status === 'booked');
    const oldSlotsDiffArr = oldSlotsDiff.map(slot => slot.appointment_date_time)


    // console.log("new",newSlotsDiff)
    // console.log("old",oldSlotsDiff)
    // console.log("conflicts", conflictsSlots)
    return { newSlotsDiff, oldSlotsDiffArr, conflictsSlots };
}

const checkShiftAndBreaksChanges = async (employeeId, newShift) => {
    const { dayOfWeek, startTime, endTime, breaks } = newShift;

    const shift = await Shift.findOne({
        where: { employeeId, dayOfWeek },
        include: [{ model: Break, as: 'break' }],
        order: [
            [{ model: Break, as: 'break' }, 'start_time', 'ASC']
        ]
    })

    if (!shift) throw new Error('לוח זמנים לא נמצא');

    // shift.startTime = startTime;
    // shift.endTime = endTime;

    // const isShiftChange = shift.changed('startTime') || shift.changed('endTime');

    const isShiftChange = shift.startTime !== startTime || shift.endTime !== endTime

    if (isShiftChange) return true;

    if (shift.break.length !== newShift.breaks.length) return true;

    const oldBreaksClean = shift.break.map(b => ({ startTime: b.startTime, endTime: b.endTime }));
    const isBreaksChange = JSON.stringify(oldBreaksClean) !== JSON.stringify(breaks);

    if (isBreaksChange) return true;

    // const ranges = [];
    // if (isShiftChange) {
    //     if (shift.startTime < startTime) {
    //         ranges.push({ type: 'shift_start', startTime: shift.startTime, endTime: startTime })
    //     }
    //     if (shift.endTime > endTime) {
    //         ranges.push({ type: 'shift_end', startTime: endTime, endTime: shift.endTime })
    //     }
    // }

    // if (isBreaksChange) {
    //     const modifiedBreaks = breaks.map((b, index) => (
    //         { ...b, type: `break_${index + 1}` }
    //     ))
    //     ranges.push(...modifiedBreaks)
    // }

    return false;

}

// const checkConflictsForShift = async (employeeId, utcRanges, options = {}) => {
//     if (!utcRanges || utcRanges.length === 0) return [];

//     //     let caseExpression = 'CASE ';
//     //   utcRanges.forEach((range) => {
//     //     caseExpression += `
//     //       WHEN appointment_date_time >= '${range.startTime}' AND appointment_date_time < '${range.endTime}' 
//     //       THEN '${range.type}'`;
//     //   });
//     //   caseExpression += ' END';

//     const { transaction } = options

//     const bookedAppointments = await Appointment.findAll({
//         where: {
//             employeeId,
//             status: 'booked',
//             [Op.or]: utcRanges.map(range => ({
//                 appointmentDateTime: {
//                     [Op.gte]: range.startTime,
//                     [Op.lt]: range.endTime
//                 }
//             }))
//         },
//         // כולל את פרטי הלקוח (שם, טלפון וכו') בשביל ה-Client
//         include: [{ model: User, as: 'user', attributes: ['id', 'full_name', 'phone_number'] }],
//         order: [['appointment_date_time', 'ASC']], // מסודר מהקרוב לרחוק
//         // group: [sequelize.literal(caseExpression)],
//         raw: true,
//         transaction
//     });

//     if (bookedAppointments.length === 0) {

//     }
//     //   console.log(bookedAppointments)
//     const appsSortByTypes = {};

//     for (let app of bookedAppointments) {
//         const date = app.appointmentDateTime;
//         const type = utcRanges.find(range => range.startTime <= date && range.endTime >= date).type;

//         if (!Object.hasOwn(appsSortByTypes, type)) {
//             appsSortByTypes[type] = [];
//         }

//         appsSortByTypes[type].push(app)
//     }

//     return appsSortByTypes;
// }

const changeShiftHoursAndAddOrRemoveApps = async (businessId, employeeId, newShift, firstTime = true, forceRemove = false) => {
    const t = await sequelize.transaction();

    try {
        const { newSlotsDiff, oldSlotsDiffArr, conflictsSlots } = await generateSlotsForShiftChanges(businessId, employeeId, newShift)

        if (firstTime && conflictsSlots.length > 0) {
            return { returnType: "conflict", message: "נמצאו תורים תפוסים בזמני השינוי", data: conflictsSlots }
        }

        const appointmentsNewSlots = newSlotsDiff.map(slot => ({
            businessId,
            employeeId,
            appointmentDateTime: slot,
            status: 'available'
        }))

        if (!forceRemove && conflictsSlots.length > 0) {
            const msgSuccess = true;

            if (!msgSuccess) {
                throw new Error("msgError");
            }
        }

        if (oldSlotsDiffArr.length > 0) {
            await Appointment.destroy({
                where: {
                    employeeId,
                    appointmentDateTime: {
                        [Op.in]: oldSlotsDiffArr
                    }
                },
                transaction: t
            })
        }

        if (appointmentsNewSlots.length > 0) {
            await Appointment.bulkCreate(appointmentsNewSlots, { transaction: t })
        }

        const effectiveDate = newShift.effectiveDate.split('T')[0];
        const todayDate = new Date().toISOString().split('T')[0];
        if (effectiveDate <= todayDate) {
            await changeShiftHoursOnTable(employeeId, newShift, { transaction: t })
        }
        else {
            await addPendingEmployeeConfig(employeeId, "shiftChange", newShift, newShift.effectiveDate, { transaction: t })
        }

        await t.commit();
        return { returnType: "modifiedShift", message: "השינויים נקלטו בהצלחה", data: newShift }
    } catch (err) {
        await t.rollback()
        console.error('Failed to apply shift changes:', err);
        throw err
    }
}

const changeShiftHoursOnTable = async (employeeId, newShift, options = {}) => {

    const { transaction } = options;
    const shift = await Shift.findOne({
        where: {
            employeeId,
            dayOfWeek: newShift.dayOfWeek
        },
        transaction
    })

    const shiftUpdated = await shift.update({
        startTime: newShift.startTime,
        endTime: newShift.endTime
    }, { transaction })

    modifiedShift = shiftUpdated.toJSON();

    await Break.destroy({
        where: {
            employeeId,
            dayOfWeek: newShift.dayOfWeek,
            shiftId: modifiedShift.id
        },
        transaction
    })

    if (newShift.breaks.length > 0) {
        const breaks = newShift.breaks.map(b => ({
            ...b,
            shiftId: modifiedShift.id,
            employeeId,
            dayOfWeek: newShift.dayOfWeek
        }))

        await Break.bulkCreate(breaks, { transaction })
    }
}

const checkAppointmentDurationChange = async (employeeId, newAppDur) => {
    const appDur = await EmployeeConfigs.findOne({
        where: { employeeId },
        attributes: ['appointment_duration'],
        raw: true
    })

    const isAppDurChange = appDur && appDur.appointment_duration !== newAppDur.duration;

    const appDurPending = await PendingEmployeeConfigs.findOne({
        where: {
            employeeId,
            configName: "appointmentDurationChange",
            effectiveDate: newAppDur.effectiveDate
        },
        attributes: ['config_value'],
        raw: true
    })

    if (!appDurPending && isAppDurChange) return true;

    const isPendingAppDurChange = appDurPending.config_value.duration !== newAppDur.duration

    return isAppDurChange || isPendingAppDurChange
}

const changeAppointmentDuration = async (businessId, employeeId, newAppDur, firstTime = true, forceRemove = false) => {
    const t = await sequelize.transaction();

    try {
        const startDate = newAppDur.effectiveDate ? new Date(newAppDur.effectiveDate) : new Date();
        const endDate = await findEndDate(employeeId);

        const conflictsSlots = await Appointment.findAll({
            where: {
                employeeId,
                appointmentDateTime: {
                    [Op.between]: [startDate, endDate]
                },
                status: "booked"
            },
            raw: true,
            attributes: ['appointment_date_time', 'status', 'name', 'contact_phone', 'reminder_options'],
            transaction: t
        })

        if (firstTime && conflictsSlots.length > 0) {
            return { returnType: "conflict", message: "נמצאו תורים תפוסים בזמני השינוי", data: conflictsSlots }
        }

        if (!forceRemove && conflictsSlots.length > 0) {
            const msgSuccess = true;

            if (!msgSuccess) {
                throw new Error("msgError");
            }
        }

        await Appointment.destroy({
            where: {
                employeeId,
                appointmentDateTime: {
                    [Op.between]: [startDate, endDate]
                }
            },
            transaction: t
        })

        const update = await EmployeeConfigs.update(
            { appointmentDuration: newAppDur.duration },
            {
                where: { employeeId },
                transaction: t
            }
        )
        if (update.length !== 1) {
            throw new Error("לא נמצאו הגדרות העובד")
        }

        const slots = await generateSlotPerEmployee(businessId, employeeId, startDate, endDate, newAppDur.duration, { transaction: t })
        await Appointment.bulkCreate(slots, { transaction: t })

        const effectiveDate = newAppDur.effectiveDate.split('T')[0];
        const todayDate = new Date('2026-05-17T00:00:00Z').toISOString().split('T')[0];
        if (effectiveDate <= todayDate) {
            await updateEmployeeConfigs(employeeId, { appointmentDuration: newAppDur.duration });
        }
        else {
            const configValue = { duration: newAppDur.duration }
            await addPendingEmployeeConfig(employeeId, "appointmentDurationChange", configValue, newAppDur.effectiveDate, { transaction: t })
        }

        await t.commit();
        return { returnType: "modifiedAppDur", message: "השינויים נקלטו בהצלחה", data: newAppDur }
    } catch (err) {
        await t.rollback()
        console.error('Failed to apply appintment duration changes:', err);
        throw err
    }
}

const updateEmployeeConfigs = async (employeeId, updateDate, options = {}) => {
    const { transaction } = options
    try {
        const [update] = await EmployeeConfigs.update(updateDate, {
            where: { employeeId },
            transaction
        })

        if (update !== 1) {
            throw new Error("הגדרות העובד לא נמצאו")
        }
    } catch (err) {
        throw err
    }
}

const addPendingEmployeeConfig = async (employeeId, configName, configValue, effectiveDate, options = {}) => {
    const { transaction } = options

    const sameConfigDate = await PendingEmployeeConfigs.findOne({
        where: {
            employeeId,
            configName,
            effectiveDate
        },
        transaction
    })

    if (sameConfigDate) {
        await sameConfigDate.update({ configValue }, { transaction })
        return
    }
    await PendingEmployeeConfigs.create({
        employeeId,
        configName,
        configValue,
        effectiveDate,
    }, { transaction })

    return
}

const checkBookingWindowChange = async (employeeId, newBookingWin) => {
    const bookingWin = await EmployeeConfigs.findOne({
        where: { employeeId },
        attributes: ['booking_window'],
        raw: true
    })

    const { unit, amount } = newBookingWin.bookingWindow;

    if (!bookingWin) {
        throw new Error("הגדרות עובד לא נמצאו")
    }

    const isBookingWinChange = unit !== bookingWin.booking_window.unit || amount !== bookingWin.booking_window.amount;

    // const pendingBookingWin = await PendingEmployeeConfigs.findOne({
    //     where: {
    //         employeeId,
    //         configName: "bookingWindowChange",
    //         effectiveDate: newBookingWin.effectiveDate
    //     },
    //     attributes: ['config_value'],
    //     raw: true
    // })

    // if (!pendingBookingWin && isBookingWinChange) return true;

    // const isPendingBookingWinChange = unit !== pendingBookingWin.config_value.bookingWindow.unit || amount !== pendingBookingWin.config_value.bookingWindow.amount;

    // return isBookingWinChange || isPendingBookingWinChange

    return isBookingWinChange
}

const changeBookingWindow = async (businessId, employeeId, newBookingWin, firstTime = true, forceRemove = false) => {
    const t = await sequelize.transaction();

    // const effectiveDate = newBookingWin.effectiveDate.split('T')[0];
    // const todayDate = currentDate.toISOString().split('T')[0];

    const bookingWinEnd = newBookingWin.effectiveDate ? new Date(newBookingWin.effectiveDate) : checkDistantAppWinPerDate(currentDate, newBookingWin.bookingWindow)
    bookingWinEnd.setUTCHours(23, 59, 59, 999);
    const bookingWinEndDate = bookingWinEnd.toISOString().split('T')[0];
    try {
        const endDate = await findEndDate(employeeId, { transaction: t });
        const endDateDate = endDate.toISOString().split('T')[0];
        if (bookingWinEndDate > endDateDate) {
            const startDate = new Date(endDate)
            startDate.setUTCDate(endDate.getUTCDate() + 1)
            startDate.setUTCHours(0, 0, 0, 0);

            const intervalMinutes = await EmployeeConfigs.findOne({
                where: { employeeId },
                raw: true,
                attributes: ['appointment_duration'],
                transaction: t
            })

            if (!intervalMinutes) throw new Error("הגדרות עובד לא נמצאו")
            const slots = await generateSlotPerEmployee(businessId, employeeId, startDate, bookingWinEnd, intervalMinutes.appointment_duration, { transaction: t });
            // console.log(slots)
            await Appointment.bulkCreate(slots, { transaction: t })
        }
        else if (bookingWinEndDate < endDateDate) {
            const startDate = new Date(bookingWinEnd);
            startDate.setUTCDate(bookingWinEnd.getUTCDate() + 1);
            startDate.setUTCHours(0, 0, 0, 0)
            const conflictsSlots = await Appointment.findAll({
                where: {
                    employeeId,
                    status: "booked",
                    appointmentDateTime: {
                        [Op.between]: [startDate, endDate]
                    }
                },
                attributes: ['appointment_date_time', 'status', 'name', 'contact_phone', 'reminder_options'],
                raw: true,
                transaction: t
            })

            if (firstTime && conflictsSlots.length > 0) {
                return { returnType: "conflict", message: "נמצאו תורים תפוסים בזמני השינוי", data: conflictsSlots }
            }

            if (!forceRemove && conflictsSlots.length > 0) {
                const msgSuccess = true;

                if (!msgSuccess) {
                    throw new Error("msgError");
                }
            }

            await Appointment.destroy({
                where: {
                    employeeId,
                    appointmentDateTime: {
                        [Op.between]: [startDate, endDate]
                    }
                },
                transaction: t
            })
        }

        await updateEmployeeConfigs(employeeId, { bookingWindow: newBookingWin.bookingWindow }, { transaction: t });

        // if (effectiveDate <= todayDate) {
        //     await updateEmployeeConfigs(employeeId, { bookingWindow: newBookingWin.bookingWindow }, {transaction: t});
        // }
        // else {
        //     await addPendingEmployeeConfig(employeeId, "bookingWindowChange", newBookingWin.bookingWindow, newBookingWin.effectiveDate, { transaction: t })
        // }

        await t.commit();
        return { returnType: "modifiedBookingWin", message: "השינויים נקלטו בהצלחה", data: newBookingWin }
    } catch (err) {
        await t.rollback()
        console.error('Failed to apply booking window changes:', err);
        throw err
    }
}

const changeEmployeeDetalis = async (employeeId, updateDate, options = {}) => {

    const {transaction} = options;
    try {
        const [affectedRows] = await Employee.update(updateDate, {
            where: { id: employeeId }, transaction
        })

        if (affectedRows === 0) {
            const error = new Error("הספר לא נמצא");
            error.statusCode = 422;
            throw error;
        }

        const upadtedRow = await Employee.findOne({
            where: {id: employeeId}, 
            raw: true, 
            attributes: ['name', 'employee_num', 'contact_phone', 'employee_code'],
            transaction
        })
        return { message: "השינויים נקלטו בהצלחה", data: upadtedRow }

    } catch (err) { 
        const error = new Error()
        if (err.name === 'SequelizeUniqueConstraintError' || err.name === "UniqueConstraintError") {
            const failedIndex = err.errors[0]?.path;
            error.statusCode = 409
            if (failedIndex === 'business_employee_num_idx') {
                error.message = "מספר עובד זה כבר תפוס";
            }
            else if (failedIndex === 'business_name_idx') {
                error.message = 'שם זה כבר תפוס'
            }
            else if (failedIndex === 'business_phone_idx') {
                error.message = 'מספר טלפון זה כבר תפוס'
            }
            else if (failedIndex === 'business_employee_code_idx') {
                error.message = "קוד ספר זה כבר תפוס"
            }
            else {
                error.message = err.message;
            }
        } else {
            error.message = err.message;
            console.log(error.message)
            error.statusCode ? error.statusCode : error.statusCode = 500;
        }
        throw error
    }
}

module.exports = {
    checkShiftAndBreaksChanges,
    findEndDate,
    changeShiftHoursAndAddOrRemoveApps,
    generateSlotsForShiftChanges,
    checkAppointmentDurationChange,
    changeAppointmentDuration,
    updateEmployeeConfigs,
    checkBookingWindowChange,
    changeBookingWindow,
    changeEmployeeDetalis
}