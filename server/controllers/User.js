const { updateUserDetails, getUserDetails } = require("../services/userService");


const getUserProfile = async (req, res) => {
    try {
        const userDetails = await getUserDetails(req.currentUser)
        return res.status(200).json(userDetails);
    } catch (err) {
        return res.status(500).json({ message: err.message })
    }
}


const changeUserProfile = async (req, res) => {
    const newData = req.body;

    // const userId = req.currentUser.id;

    try {
        const upadtedRow = await updateUserDetails(req.currentUser, newData);
        return res.status(200).json(upadtedRow);
    } catch (err) {
        const statusCode = err.statusCode ? err.statusCode : 500
        return res.status(statusCode).json({ message: err.message })
    }
}

module.exports = {
    getUserProfile,
    changeUserProfile
}