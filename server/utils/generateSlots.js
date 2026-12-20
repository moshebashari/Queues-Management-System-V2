const e = require('express');
const { getEmployeesByBusinessId } = require('./DBFanctionsIVR');
const { isJewishHolidayPerDate, checkDistantAppWinPerDate, generateSlotsPerDay, getPendingEmployeeConfigs } = require('./utils');
const { EmployeeConfigs, Shift, Break, PendingEmployeeConfigs } = require('../models');
const moment = require('moment-timezone');
const { DateTime } = require('luxon');



// function generateSlotsPerDay(date, startTime, endTime, intervalMinutes, employeeId, businessId) {

//     const slots = [];

//     // הגדרת תאריכי התחלה וסיום לפי שעות
//     const current = new Date(`${date}T${startTime}`);
//     const end = new Date(`${date}T${endTime}`);

//     while (current <= end) {
//         // חילוץ שעות, דקות ושניות בפורמט דו-ספרתי
//         const israelTimeString = current.toLocaleTimeString('en-GB', {
//             timeZone: 'Asia/Jerusalem',
//             hour12: false
//         });
//         // const hours = String(current.getHours()).padStart(2, '0');
//         // const minutes = String(current.getMinutes()).padStart(2, '0');
//         // const seconds = String(current.getSeconds()).padStart(2, '0');
//         const israelDate = moment.tz(`${date} ${israelTimeString}`, "Asia/Jerusalem");
//         const utcTime = israelDate.utc().format();
//         slots.push({
//             businessId: businessId,
//             employeeId: employeeId,
//             // appointment_date_time: `${date}T${hours}:${minutes}:${seconds}`,
//             appointmentDateTime: utcTime,
//             status: "available"
//         });

//         // קידום הזמן ב-X דקות
//         current.setMinutes(current.getMinutes() + intervalMinutes);
//     }
//     return slots;
// }


const generateSlotPerEmployee = async (businessId, employeeId, startDate, endDate, intervalMinutes, options = {}) => {

    const { transaction } = options

    // const employeeConfigs = await EmployeeConfigs.findOne({
    //     where: { employeeId },
    //     raw: true,
    //     transaction
    // })

    // if (!employeeConfigs) throw new Error("הגדרות עובד לא נמצאו")

    const shiftsData = await Shift.findAll({
        where: { employeeId },
        include: [{ model: Break, as: 'break' }],
        order: [
            [{ model: Break, as: 'break' }, 'start_time', 'ASC']
        ],
        transaction
    })

    const pendingConfigsData = await PendingEmployeeConfigs.findAll({
        where: { employeeId },
        order: [["effective_date", "ASC"]],
        transaction,
        raw: true
    })

    let shiftConfigs = [];
    let durationConfigs = [];

    for (let config of pendingConfigsData){
        if (config.configName === 'shiftConfig') {
            shiftConfigs.push(config)
        }
        else {
            durationConfigs.push(config);
        }
    }

    if (!shiftsData) throw new Error("משמרת העובד לא נמצאה")

    const shifts = shiftsData.map(shift => shift.get({ plain: true }));

    const current = startDate
    const end = endDate
    // const intervalMinutes = employeeConfigs.appointmentDuration;

    const slots = []
    while (current <= end) {
        if (isJewishHolidayPerDate(current)) {
            current.setDate(current.getDate() + 1);
            continue;
        }
        
        
        const weekDayShift = shifts.find(shift => shift.dayOfWeek === current.getDay())
        if (!weekDayShift) {
            current.setDate(current.getDate() + 1);
            continue;
        }
        const date = DateTime.fromJSDate(current, { zone: 'Asia/Jerusalem' }).toISODate();
        const configs = getPendingEmployeeConfigs(date, shiftConfigs, durationConfigs, weekDayShift, intervalMinutes);
        // const date = current.toISOString().split('T')[0];
        const { startTime, endTime, breaks, duration } = configs

        const slotsPerDay = generateSlotsPerDay(date, startTime, endTime, breaks, duration, employeeId, businessId);
        // console.log(current.toLocaleDateString(), slotsPerDay);
        slots.push(...slotsPerDay)

        current.setDate(current.getDate() + 1);
    }

    return slots
}

const generateSlots = async (businessId) => {

    const empolyeesData = await getEmployeesByBusinessId(businessId, 0, true);
    // console.log(empolyeesData[0].shifts)
    const slots = [];

    for (let employee of empolyeesData) {
        const current = new Date(2026, 4, 17);
        const employeeId = employee.id;
        const businessId = employee.business_id;
        const intervalMinutes = employee.appointment_duration;

        const end = checkDistantAppWinPerDate(current, employee.booking_window);
        while (current <= end) {
            if (isJewishHolidayPerDate(current)) {
                current.setDate(current.getDate() + 1);
                continue;
            }
            const shifts = employee.shifts.filter(wh => wh.day_of_week === current.getDay());
            const date = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`
            // console.log(date)
            for (let time of shifts) {
                const startTime = time.start_time;
                const endTime = time.end_time;
                const slotsPerDay = generateSlotsPerDay(date, startTime, endTime, intervalMinutes, employeeId, businessId);
                console.log(current.toLocaleDateString(), slotsPerDay);
                slots.push(...slotsPerDay);
            }
            current.setDate(current.getDate() + 1);
        }
    }
    return slots
};

module.exports = {
    generateSlots,
    generateSlotPerEmployee
}