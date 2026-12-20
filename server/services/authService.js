const { User, sequelize } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcrypt');
const { generateSecureToken } = require('../utils/utils');


const signUpFunc = async ({ businessId, fullName, username, phoneNumber, password, role }) => {

    const saltRounds = 10;
    const hashPassword = await bcrypt.hash(password, saltRounds);
    try {
        const user = await User.create({
            businessId,
            fullName,
            username,
            phoneNumber,
            password: hashPassword,
            role
        })
        return user;
    } catch (err) {
        throw new Error(err.message);
    }
}

const loginFunc = async (businessId, identification, password) => {


    const user = await User.scope('withPassword').findOne({
        raw: true,
        where: {
            businessId,
            [Op.or]: [
                { username: identification },
                { phoneNumber: identification }
            ]
        }
    })

    if (!user) {
        const error = new Error("שם משתמש או סיסמה שגויים")
        error.statusCode = 401;
        throw error
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        const error = new Error("שם משתמש או סיסמה שגויים")
        error.statusCode = 401;
        throw error
    }

    return { id: user.id, userName: user.userName, fullName: user.fullName, role: user.role };
}

const verifyInviteToken = async (inviteToken) => {
    if (!inviteToken) {
        return { valid: false, reason: "INVALID" };
    }
    const user = await User.findOne({
        where: {
            inviteToken,
            status: 'pending'
        },
        attributes: ['id', 'full_name', 'invite_expires_at'],
        raw: true
    })

    if (!user) {
        return { valid: false, reason: "INVALID" };
    }

    if (new Date(user.invite_expires_at) < new Date()) {
        return { valid: false, reason: 'EXPIRED', userId: user.id }
    }

    console.log(user)

    return { valid: true, fullName: user.full_name };
}

const resendInviteToken = async (inviteToken) => {
    if (!inviteToken) {
        return { valid: false, reason: "INVALID" };
    }

    const user = await User.findOne({
        where: {
            invite_token: oldToken,
            status: 'pending'
        }
    });

    if (!user) {
        throw new Error("הקישור שגוי או שהחשבון כבר פעיל");
    }

    const newToken = generateSecureToken();
    const newExpireDate = new Date(Date.now() + 48 * 60 * 60 * 1000);

    await user.update({
        inviteToken: newToken,
        inviteExpiresAt: newExpireDate
    });

    const inviteLink = `https://myapp.com/inviteToken=${newToken}`;
    return {status: true, message: "נשלח קישור הזמנה חדש לטלפון"};
}

const activateAccount = async (inviteToken, updateData) => {
    updateData.status = 'active';
    updateData.inviteToken = null;
    updateData.inviteExpiresAt = null;
    const saltRounds = 10;
    const hashPassword = await bcrypt.hash(updateData.password, saltRounds);
    updateData.password = hashPassword;

    try {
        const affectedRows = await User.update(updateData, {
            where: { inviteToken, status: 'pending' }
        })

        if (affectedRows === 0) {
            throw new Error("משתמש לא נמצא");
        }

        return { status: true, message: "החשבון הופעל בהצלחה" };
    } catch (err) {
        throw err;
    }
}

const changePassword = async (userId, oldPassword, newPassword) => {

    const t = await sequelize.transaction();

    try {
        const user = await User.scope('withPassword').findOne({
            raw: true,
            where: {
                id: userId
            },
            transaction: t
        })

        if (!user) {
            const error = new Error("המשתמש לא נמצא")
            error.statusCode = 403;
            throw error
        }

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            const error = new Error("הסיסמה הישנה שגויה")
            error.statusCode = 401;
            throw error
        }

        const saltRounds = 10;
        const hashPassword = await bcrypt.hash(newPassword, saltRounds);
        const affectedRows = await User.update({ password: hashPassword }, {
            where: { id: userId },
            transaction: t
        })

        if (affectedRows === 0) {
            const error = new Error("בעיה בעדכון סיסמה חדשה")
            error.statusCode = 500;
            throw error
        }

        await t.commit();
        return { status: true, message: "השינויים נקלטו בהצלחה" };
    } catch (err) {
        await t.rollback();
        throw err
    }
}


module.exports = {
    signUpFunc,
    loginFunc,
    verifyInviteToken,
    resendInviteToken,
    activateAccount,
    changePassword
}
