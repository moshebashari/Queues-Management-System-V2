const { z } = require('zod');


const querySchema = z.object({
    employeeId: z.coerce.int()
});

const timeScheme = z.iso.time({
    precision: 0, // מחייב פורמט מדויק של HH:MM:SS (ללא מילישניות)
    error: "פורמט שעה לא תקין, נדרש HH:MM:SS (למשל 09:00:00)",
});

const changeShiftHoursBody = z.object({
    dayOfWeek: z
        .number({ error: "יום בשבוע חייב להיות מספר" })
        .int("יום בשבוע חייב להיות מספר שלם")
        .min(0, "הערך המינימלי הוא 0")
        .max(6, "הערך המקסימלי הוא 6"),
    startTime: timeScheme,
    endTime: timeScheme,
    breaks: z.array(z.object({
        startTime: timeScheme,
        endTime: timeScheme
    })),
    effectiveDate: z.coerce.date({
        error: "תאריך לא תקין",
    })
})

const changeAppDurBody = z.object({
    duration: z.int(),
    effectiveDate: z.coerce.date({
        error: "תאריך לא תקין",
    })
})

const changeBookingWindow = z.object({
    bookingWindow: z.object({
        amount: z.int("כמות היחידות להיות מספר שלם").min(0, "הערך המינימלי הוא 0"),
        unit: z.enum(['week', 'month', 'year'])
    })
})

//--------------------------------- סכמות -----------------------------------//


const checkShiftHoursConflictsScheme = z.object({
    query: querySchema,
    body: changeShiftHoursBody
})

const changeShiftHoursScheme = z.object({
    query: querySchema,
    body: changeShiftHoursBody.extend({
        forceRemove: z.boolean({ error: "ערך לא תקין" }).default(false),
    })
})

const checkAppDurConfilctsScheme = z.object({
    query: querySchema,
    body: changeAppDurBody
})

const changeAppDurScheme = z.object({
    query: z.object({
        employeeId: z.coerce.int()
    }),
    body: changeAppDurBody.extend({
        forceRemove: z.boolean({ error: "ערך לא תקין" }).default(false),
    })
})

const checkBookingWindowConfilctsScheme = z.object({
    query: querySchema,
    body: changeBookingWindow
})

const changeBookingWindowScheme = z.object({
    query: querySchema,
    body: changeBookingWindow.extend({
        forceRemove: z.boolean({ error: "ערך לא תקין" }).default(false),
    })
})

const changeEmployeeDetalisScheme = z.object({
    query: querySchema,
    body: z.object({
        employeeCode: z.int({ error: "קוד ספר חייב להיות מספר" }),
        name: z.string({ error: "שם הוא שדה חובה" }).min(2, "שם חייב להכיל לפחות 2 תווים"),
        contactPhone: z.preprocess(
            (val) => (typeof val === "string" ? val.replace(/[-\s]/g, "") : val),
            z.string().regex(/^05\d{8}$/, "מספר טלפון לא תקין")),
    }).partial().refine(
        (data) => Object.values(data).some((value) => value !== undefined),
        {
            error: "חובה לשלוח לפחות שדה אחד לעדכון",
        }
    ),
})

module.exports = {
    checkShiftHoursConflictsScheme,
    changeShiftHoursScheme,
    checkAppDurConfilctsScheme,
    changeAppDurScheme,
    checkBookingWindowConfilctsScheme,
    changeBookingWindowScheme,
    changeEmployeeDetalisScheme
}