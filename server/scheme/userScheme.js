const { z } = require('zod');


//--------------------------------- סכמות -----------------------------------//

const changeProfileScheme = z.object({
    fullName: z.string({ error: "שם מלא הוא שדה חובה" }).min(2, "שם מלא חייב להכיל לפחות 2 תווים"),
    phoneNumber: z.preprocess(
        (val) => (typeof val === "string" ? val.replace(/[-\s]/g, "") : val),
        z.string().regex(/^05\d{8}$/, "מספר טלפון לא תקין")),
    username: z.preprocess(
        (val) => (typeof val === "string" && val.trim() === "") || val === null ? undefined : val,
        z.string()
            .trim()
            .min(2, "שם משתמש קצר מדי")
            .refine((val) => !val.startsWith("user_"), {
                message: "שם משתמש לא יכול להתחיל ב-user_",
            }))
}).partial().refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
        error: "חובה לשלוח לפחות שדה אחד לעדכון",
    }
)


module.exports = {
    changeProfileScheme
}