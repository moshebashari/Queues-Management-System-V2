const { z } = require('zod');
const { uuid, name, phoneNumber, username, password, token } = require('./globalScheme');

// const phoneNumber = z.preprocess(
//     (val) => (typeof val === "string" ? val.replace(/[-\s]/g, "") : val),
//     z.string().regex(/^05\d{8}$/, "מספר טלפון לא תקין")
// );

// const username = z.preprocess(
//     (val) => (typeof val === "string" && val.trim() === "") || val === null ? undefined : val,
//     z.string()
//         .trim()
//         .min(2, "שם משתמש קצר מדי")
//         .refine((val) => !val.startsWith("user_"), {
//             message: "שם משתמש לא יכול להתחיל ב-user_",
//         })
//         .optional()
// );

// const password = z.string().min(4, "סיסמה חייבת להכיל לפחות 4 תווים");

// const inviteToken = z.hex({
//     error: (issue) =>
//         issue.input === undefined ? "חסר טוקן" : "טוקן לא תקין",
// }).length(64, "טוקן לא תקין")


//--------------------------------- סכמות -----------------------------------//

const signupScheme = z.object({
    params: z.object({
        uuid: uuid
    }),

    body: z.object({
        fullName: name,
        phoneNumber: phoneNumber,
        username: username,
        password: password,
    })
})

const loginScheme = z.object({
    params: z.object({
        uuid: uuid
    }),
    body: z.object({
        phoneNumber: phoneNumber.optional(),
        username: username,
        password: password,
    }).refine((data) => Boolean(data.username || data.phoneNumber), {
        message: "חובה להזין שם משתמש או מספר טלפון",
    })
});

const inviteTokenScheme = z.object({
    inviteToken: token
})

const activeAccountScheme = z.object({
    query: z.object({
        inviteToken: token
    }),
    body: z.object({
        username: username,
        password: password
    })
})

const changePasswordScheme = z.object({
    newPassword: password,
    oldPassword: password,
})

module.exports = {
    signupScheme,
    loginScheme,
    inviteTokenScheme,
    activeAccountScheme,
    changePasswordScheme
}