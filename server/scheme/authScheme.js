const { z } = require('zod');

const phoneNumber = z.preprocess(
    (val) => (typeof val === "string" ? val.replace(/[-\s]/g, "") : val),
    z.string().regex(/^05\d{8}$/, "מספר טלפון לא תקין")
);

const username = z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "") || val === null ? undefined : val,
    z.string()
        .trim()
        .min(2, "שם משתמש קצר מדי")
        .refine((val) => !val.startsWith("user_"), {
            message: "שם משתמש לא יכול להתחיל ב-user_",
        })
        .optional()
);

const password = z.string().min(4, "סיסמה חייבת להכיל לפחות 4 תווים");

const inviteToken = z.hex({
    error: (issue) =>
        issue.input === undefined ? "חסר טוקן" : "טוקן לא תקין",
}).length(64, "טוקן לא תקין")


//--------------------------------- סכמות -----------------------------------//

const signupScheme = z.object({
    params: z.object({
        uuid: z.uuidv4("מזהה לא תקין")
    }),

    body: z.object({
        fullName: z.string({ error: "שם מלא הוא שדה חובה" }).min(2, "שם מלא חייב להכיל לפחות 2 תווים"),
        phoneNumber: phoneNumber,
        username: username,
        password: password,
    })
})

const loginScheme = z.object({
    params: z.object({
        uuid: z.uuidv4("מזהה לא תקין")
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
    inviteToken: inviteToken
})

const activeAccountScheme = z.object({
    query: z.object({
        inviteToken: inviteToken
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