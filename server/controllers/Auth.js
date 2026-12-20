const { signUpFunc, loginFunc, changePassword, verifyInviteToken, activateAccount: activeAcc, resendInviteToken } = require("../services/authService");
const { getBusinessByUUID } = require("../utils/DBFanctionsIVR");
const jwt = require('jsonwebtoken');


const signUp = async (req, res) => {
    const { uuid } = req.params;
    const { fullName, username, phoneNumber, password } = req.body;

    username = username ? username : `user_${phoneNumber}`;
    try {
        const businessId = await getBusinessByUUID(uuid);
        const user = await signUpFunc({ businessId, fullName, username, phoneNumber, password, role })

        return res.status(200).json({
            message: "נרשמת בהצלחה למערכת",
            data: user
        })

    } catch (err) {
        return res.status(400).json({ error: err.message })
    }
}

const login = async (req, res) => {
    const { uuid } = req.params;

    const { identification, password } = req.body;

    try {
        const businessId = await getBusinessByUUID(uuid);
        if (!businessId) {
            return res.status(403).json({ message: "העסק לא נמצא" })
        }
        const payload = await loginFunc(businessId, identification, password);

        const token = jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        )

        return res.status(200).json({ message: "התחברת בהצלחה!", token: token, user: payload })

    } catch (err) {
        const statusCode = err.statusCode || 500;

        if (statusCode === 500) {
            console.error('Server Error during login:', err);
        }

        return res.status(statusCode).json({
            error: err.message || 'שגיאת שרת פנימית'
        });
    }
}

const verifyToken = async (req, res) => {
    const { inviteToken } = req.query;

    try {
        const result = await verifyInviteToken(inviteToken);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ message: err.message })
    }
}

const resendInvite = async (req, res) => {
    const { inviteToken } = req.query;

    try {
        const result = await resendInviteToken(inviteToken);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ message: err.message })
    }
}

const activateAccount = async (req, res) => {
    const { inviteToken } = req.query;
    const updateData = req.body;

    try {
        const result = await activeAcc(inviteToken, updateData);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(500).json({ message: err.message })
    }
}

const changePass = async (req, res) => {
    const userId = req.currentUser.id;
    const { oldPassword, newPassword } = req.body;

    if (oldPassword === newPassword) {
        return res.status(400).json({ message: "הסיסמא החדשה תואמת לישנה" })
    }

    try {
        const results = await changePassword(userId, oldPassword, newPassword);
        return res.status(200).json(results);
    } catch (err) {
        const statusCode = err.statusCode || 500;
        return res.status(statusCode).json({
            error: err.message || 'שגיאת שרת פנימית'
        });
    }
}

module.exports = {
    signUp,
    login,
    verifyToken,
    resendInvite,
    activateAccount,
    changePass
}