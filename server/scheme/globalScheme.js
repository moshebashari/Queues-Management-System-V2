const { z } = require('zod');

const uuid = z.uuidv4("מזהה לא תקין");

const token = z.hex({
    error: (issue) =>
        issue.input === undefined ? "חסר טוקן" : "טוקן לא תקין",
}).length(64, "טוקן לא תקין")

const phoneNumber = z.preprocess(
    (val) => (typeof val === "string" ? val.replace(/[-\s]/g, "") : val),
    z.string().regex(/^05\d{8}$/, "מספר טלפון לא תקין")
);

const timeScheme = z.iso.time({
    precision: 0, // מחייב פורמט מדויק של HH:MM:SS (ללא מילישניות)
    error: "פורמט שעה לא תקין, נדרש HH:MM:SS (למשל 09:00:00)",
});

const dayOfWeek = z
    .number({ error: "יום בשבוע חייב להיות מספר" })
    .int("יום בשבוע חייב להיות מספר שלם")
    .min(0, "הערך המינימלי הוא 0")
    .max(6, "הערך המקסימלי הוא 6");

const name = z.string({ error: "שם הוא שדה חובה" }).min(2, "שם חייב להכיל לפחות 2 תווים");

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

const bookingWindow = z.object({
    amount: z.int("כמות היחידות להיות מספר שלם").min(0, "הערך המינימלי הוא 0"),
    unit: z.enum(['week', 'month', 'year'])
})

module.exports = {
    uuid,
    token,
    phoneNumber,
    timeScheme,
    dayOfWeek,
    name,
    username,
    password,
    bookingWindow
}