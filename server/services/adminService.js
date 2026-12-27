const { fn, col } = require('sequelize');
const { BusinessShop, BusinessSettings, User, Employee, Shift, Break, EmployeeCofigs, sequelize } = require('../models');
const { generateSecureToken } = require('../utils/utils');
const bcrypt = require('bcrypt');


const changeBusinessDetails = async (businessId, updateData) => {
    const t = await sequelize.transaction();

    try {
        const affectedRows = await BusinessShop.update(updateData, {
            where: { id: businessId },
            transaction: t
        })

        if (affectedRows === 0) {
            const error = new Error("העסק לא נמצא");
            error.statusCode = 422;
            throw error;
        }

        const businessData = await BusinessShop.findOne({
            where: { id: businessId },
            transaction: t,
            raw: true
        })

        await t.commit();
        return { stauts: true, message: "השינויים נקלטו בהצלחה", data: businessData }
    } catch (err) {
        const error = new Error()
        if (err.name === 'SequelizeUniqueConstraintError' || err.name === "UniqueConstraintError") {
            const failedIndex = err.errors[0]?.path;
            error.statusCode = 409
            if (failedIndex === 'name') {
                error.message = 'שם עסק זה כבר תפוס'
            }
            else if (failedIndex === 'whatsapp_phone') {
                error.message = "מספר וואטסאפ כבר תפוס"
            }
            else if (failedIndex === 'ivr_phone') {
                error.message = "מספר מענה קולי כבר תפוס"
            }
            else {
                error.message = err.message;
            }
        } else {
            error.message = err.message;
            error.statusCode ? error.statusCode : error.statusCode = 500;
        }
        await t.rollback();
        throw error
    }
}

const changeBusinessSettings = async (businessId, updateData) => {
    const t = await sequelize.transaction();

    try {
        const affectedRows = await BusinessSettings.update(updateData, {
            where: { businessId },
            transaction: t
        })

        if (affectedRows === 0) {
            const error = new Error("העסק לא נמצא");
            error.statusCode = 422;
            throw error;
        }

        const businessData = await BusinessSettings.findOne({
            where: { businessId },
            transaction: t,
            raw: true
        })

        await t.commit();
        return { stauts: true, message: "השינויים נקלטו בהצלחה", data: businessData }
    } catch (err) {
        await t.rollback();
        throw err
    }
}

const createNewEmployee = async (businessId, employee) => {

    const { userData, empData, shifts = null, breaks = null, configs = null } = employee;

    const t = await sequelize.transaction();

    try {
        userData.businessId = businessId
        userData.status = 'pending';
        userData.inviteToken = generateSecureToken();
        userData.inviteExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

        const employeeResults = {}
        const user = await User.create(userData, { transaction: t })
        employeeResults.userData = user;
        empData.id = user.id;

        const result = await Employee.findOne({
            where: {
                businessId,
            },
            attributes: [
                [fn('MAX', col('employee_num')), 'maxEmployeeNumber'],
                [fn('MAX', col('employee_code')), 'maxEmployeeCode']
            ],
            raw: true,
            transaction: t
        })

        const maxNum = result.maxEmployeeNumber;
        const maxCode = result.maxEmployeeCode
        empData.businessId = businessId
        empData.employeeNum = `E${maxNum ? Number(maxNum.slice(1)) + 1 : 101}`;
        empData.employeeCode = maxCode ? maxCode + 1 : 1;
        const employeeData = await Employee.create(empData, { transaction: t });
        employeeResults.empData = employeeData

        if (shifts) {
            shifts.forEach(shift => {
                shift.businessId = businessId;
                shift.employeeId = employeeData.id;
            });
            const employeeShifts = await Shift.bulkCreate(shifts, { transaction: t });
            employeeResults.shifts = employeeShifts;

            const shifsIdAndDayOfWeek = await Shift.findAll({
                where: { employeeId: employeeData.id },
                attributes: ['shift_id', 'day_of_week'],
                transaction: t
            })

            if (breaks) {
                breaks.forEach(b => {
                    b.employeeId = employeeData.id;
                    b.shiftId = shifsIdAndDayOfWeek.find(shift => { shift.day_of_week === b.dayOfWeek }).shiftId
                });
                const employeeBreaks = await Break.bulkCreate(breaks, { transaction: t });
                employeeResults.breaks = employeeBreaks;
            }
        }


        if (configs) {
            configs.employeeId = employeeData.id;
            const employeeConfigs = await EmployeeCofigs.create(configs, { transaction: t });
            employeeResults.configs = employeeConfigs;
        }

        await t.commit();
        return { status: true, message: "העובד נוצר בהצלחה", data: employeeResults };

    } catch (err) {
        await t.rollback();
        throw err
    }
}

const createNewBusiness = async (businessData) => {
    const { businessDetails, adminData } = businessData;
    adminData.role = 'admin';

    const saltRounds = 10;
    const hashPassword = await bcrypt.hash(adminData.password, saltRounds);
    adminData.password = hashPassword;
    const t = await sequelize.transaction();

    try {
        const adminUser = await User.create(adminData, { transaction: t });

        await adminUser.reload({ transaction: t });
        const adminRow = adminUser.get({ plain: true });

        businessData.ownerUserId = adminRow.id;

        const business = await BusinessShop.create(businessDetails, { transaction: t });
        await business.reload();

        const businessRow = business.get({ plain: true });

        await User.update({ businessId: businessRow.id }, {
            where: { id: adminUser.id },
            transaction: t
        })
        await t.commit();
        return { success: true, message: "העסק נפתח בהצלחה", data: { adminDetails: adminRow, businessDetails: businessRow } };
    } catch (err) {
        await t.rollback();
        throw err
    }
}


module.exports = {
    changeBusinessDetails,
    changeBusinessSettings,
    createNewEmployee,
    createNewBusiness
}