const { z } = require('zod');

const uuid = z.uuidv4("מזהה לא תקין");

const businessDetailsBody = z.object({
    name: z.string().trim(),
    ownerName: z.string().trim(),
    ivrPhone: z.preprocess(
        (val) => (typeof val === "string" ? val.replace(/[-\s]/g, "") : val),
        z.string().regex(/^05\d{8}$/, "מספר טלפון לא תקין")),
    address: z.string().trim()
})

const businessSettingsBody = z.object({
    reminderTime: z.enum(['none', '24h', 'evening', 'morning', 'customer_choice']).default('none'),
    notificationChannel: z.array(z.string().trim())
})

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


//--------------------------------- סכמות -----------------------------------//

const businessDetailsScheme = z.object({
    params: z.object({
        uuid: uuid
    }),
    body: businessDetailsBody
})

const updateBusinessDetalisScheme = z.object({
    params: z.object({
        uuid: uuid
    }),
    body: businessDetailsBody.partial()
        .refine((data) => Object.keys(data).length > 0, {
            message: "יש לשלוח לפחות שדה אחד לעדכון",
        })
});

const businessSettingsScheme = z.object({
    params: z.object({
        uuid: uuid
    }),
    body: businessSettingsBody
})

const updateBusinessSettingsScheme = z.object({
    params: z.object({
        uuid: uuid
    }),
    body: businessSettingsBody.partial()
        .refine((data) => Object.keys(data).length > 0, {
            message: "יש לשלוח לפחות שדה אחד לעדכון",
        })
})

const createEmployeeScheme = z.object({
    params: z.object({
        uuid: uuid
    }),
    body: z.object({
        userData: z.object({
            fullName: z.string({ error: "שם מלא הוא שדה חובה" }).min(2, "שם מלא חייב להכיל לפחות 2 תווים"),
            phoneNumber: phoneNumber,
            username: z.preprocess(
                (val) => (typeof val === "string" && val.trim() === "") || val === null ? undefined : val,
                z.string()
                    .trim()
                    .min(2, "שם משתמש קצר מדי")
                    .refine((val) => !val.startsWith("user_"), {
                        message: "שם משתמש לא יכול להתחיל ב-user_",
                    }))
                .optional(),
            password: z.string().min(4, "סיסמה חייבת להכיל לפחות 4 תווים").optional(),
        }),
        empData: z.object({
            name: z.string({ error: "שם הוא שדה חובה" }).min(2, "שם חייב להכיל לפחות 2 תווים"),
            contactPhone: phoneNumber.optional(),
        }),
        shifts: z.array(z.object({
            dayOfWeek: dayOfWeek,
            startTime: timeScheme,
            endTime: timeScheme,
        })).min(1, "יש לבחור לפחות יום אחד")
            .max(7, "ניתן לבחור עד 7 ימים לכל היותר")
            .refine((data) => data.endTime > data.startTime, {
                error: "שעת הסיום חייבת להיות מאוחרת משעת ההתחלה",
                path: ["endTime"], // מצמיד את השגיאה לשדה endTime
            })
            .optional(),
        breaks: z.array(z.object({
            dayOfWeek: dayOfWeek,
            startTime: timeScheme,
            endTime: timeScheme
        })).optional(),
        configs: z.object({
            appointmentDuration: z.int("משך תור להיות מספר שלם"),
            bookingWindow: z.object({
                amount: z.int("כמות היחידות להיות מספר שלם").min(0, "הערך המינימלי הוא 0"),
                unit: z.enum(['week', 'month', 'year'])
            })
        }).optional(),
    }).superRefine((data, ctx) => {
        if (!data.breaks) return;

        // שומרים מפה של יום -> אובייקט המשמרת של אותו יום
        const shiftsByDay = new Map(
            data.shifts.map((shift) => [shift.dayOfWeek, shift])
        );

        data.breaks.forEach((brk, index) => {
            const shift = shiftsByDay.get(brk.dayOfWeek);

            // 1. בדיקה שיש בכלל משמרת באותו יום
            if (!shift) {
                ctx.addIssue({
                    code: "custom",
                    message: `לא ניתן להגדיר הפסקה ליום ${brk.dayOfWeek} כי אין משמרת ביום זה`,
                    path: ["breaks", index, "dayOfWeek"],
                });
                return;
            }

            // 2. בדיקה שהתחלת ההפסקה לא מוקדמת מתחילת המשמרת
            if (brk.startTime < shift.startTime) {
                ctx.addIssue({
                    code: "custom",
                    message: `שעת תחילת ההפסקה (${brk.startTime}) מוקדמת מתחילת המשמרת (${shift.startTime})`,
                    path: ["breaks", index, "startTime"],
                });
            }

            // 3. בדיקה שסיום ההפסקה לא מאוחר מסיום המשמרת
            if (brk.endTime > shift.endTime) {
                ctx.addIssue({
                    code: "custom",
                    message: `שעת סיום ההפסקה (${brk.endTime}) מאוחרת מסיום המשמרת (${shift.endTime})`,
                    path: ["breaks", index, "endTime"],
                });
            }
        });
    }),
})

module.exports = {
    businessDetailsScheme,
    updateBusinessDetalisScheme,
    businessSettingsScheme,
    updateBusinessSettingsScheme,
    createEmployeeScheme
}