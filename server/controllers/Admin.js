const { changeBusinessDetails, changeBusinessSettings, createNewEmployee } = require("../services/adminService");
const { getBusinessByUUID } = require("../utils/DBFanctionsIVR");



const updateBusinessDetails = async (req, res) => {
    const { uuid } = req.params;

    const updateData = req.body;

    try {
        const businessId = await getBusinessByUUID(uuid);
        if (!businessId) {
            return res.status(403).json({ message: "העסק לא נמצא" })
        }
        const resutls = await changeBusinessDetails(businessId, updateData)

        return res.status(200).json(resutls)
    } catch (err) {
        const statusCode = err.statusCode ? err.statusCode : 500;
        return res.status(statusCode).json(err.message)
    }
}

const updateBusinessSettings = async (req, res) => {
    const { uuid } = req.params;

    const updateData = req.body;

    try {
        const businessId = await getBusinessByUUID(uuid);
        if (!businessId) {
            return res.status(403).json({ message: "העסק לא נמצא" })
        }
        const resutls = await changeBusinessSettings(businessId, updateData)

        return res.status(200).json(resutls)
    } catch (err) {
        const statusCode = err.statusCode ? err.statusCode : 500;
        return res.status(statusCode).json(err.message)
    }
}

const createEmployee = async (req, res) => {
    const { uuid } = req.params;
    const employee = req.body;

    try {
        const businessId = await getBusinessByUUID(uuid);
        if (!businessId) {
            return res.status(403).json({ message: "העסק לא נמצא" })
        }

        const results = await createNewEmployee(businessId, employee);
        return res.status(200).json(results);

    } catch (err) {
        const statusCode = err.statusCode ? err.statusCode : 500;
        return res.status(statusCode).json(err.message)
    }
}



module.exports = {
    updateBusinessDetails,
    updateBusinessSettings,
    createEmployee
}