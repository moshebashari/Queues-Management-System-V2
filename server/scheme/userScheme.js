const { z } = require('zod');
const { name, phoneNumber, username } = require('./globalScheme');


//--------------------------------- סכמות -----------------------------------//

const changeProfileScheme = z.object({
    fullName: name,
    phoneNumber: phoneNumber,
    username: username
}).partial().refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
        error: "חובה לשלוח לפחות שדה אחד לעדכון",
    }
)


module.exports = {
    changeProfileScheme
}