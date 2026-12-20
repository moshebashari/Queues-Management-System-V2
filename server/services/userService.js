const { User, Employee, sequelize } = require('../models');
const { changeEmployeeDetalis } = require('./employeeService');



const getUserDetails = async (currentUser) => {
    const t = await sequelize.transaction();

    try {
        const user = await User.findOne({ where: { id: currentUser.id }, raw: true, transaction: t })
        if (currentUser.role === 'employee' || currentUser.role === 'admin') {
            const empData = await Employee.findOne({
                where: { id: currentUser.id },
                raw: true,
                attributes: ['name', 'employee_num', 'contact_phone', 'employee_code'],
                transaction: t
            })

            user.empData = empData;
        }

        await t.commit();
        return {data: user}
    } catch (err) {
        await t.rollback();
        throw err
    }
}

const updateUserDetails = async (currentUser, updateData) => {

    const t = await sequelize.transaction();

    try {
        const affectedRows = await User.update(updateData, { where: { id: currentUser.id }, transaction: t })

        if (affectedRows === 0) {
            const error = new Error("משתמש לא נמצא");
            error.statusCode = 422;
            throw error;
        }

    } catch (err) {
        const error = new Error()
        if (err.name === 'SequelizeUniqueConstraintError' || err.name === "UniqueConstraintError") {
            const failedIndex = err.errors[0]?.path;
            error.statusCode = 409
            if (failedIndex === 'business_name_idx') {
                error.message = 'שם משתמש זה כבר תפוס'
            }
            else if (failedIndex === 'business_phone_idx') {
                error.message = 'מספר טלפון זה כבר תפוס'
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

    let empData = null;
    if (((currentUser.role === 'employee' || currentUser.role === 'admin') && updateData.empData)) {
        try {
            empData = await changeEmployeeDetalis(currentUser.id, updateData.empData, { transaction: t });
        } catch (err) {
            await t.rollback();
            throw err
        }
    }

    const user = await User.findOne({ where: { id: currentUser.id }, raw: true, transaction: t })
    if (empData) {
        user.empData = empData.data
    }
    await t.commit();
    return { message: "השינויים נקלטו בהצלחה", data: user }
}

module.exports = {
    getUserDetails,
    updateUserDetails
}