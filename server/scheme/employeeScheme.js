const { z } = require('zod');
const { dayOfWeek, timeScheme, bookingWindow, name, phoneNumber } = require('./globalScheme');


const querySchema = z.object({
    employeeId: z.coerce.number()
});

const forceRemove = z.boolean({ error: "ערך לא תקין" }).default(false);


const changeShiftHoursBody = z.object({
    dayOfWeek: dayOfWeek,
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
    bookingWindow: bookingWindow
})

//--------------------------------- סכמות -----------------------------------//


const checkShiftHoursConflictsScheme = z.object({
    query: querySchema,
    body: changeShiftHoursBody
})

const changeShiftHoursScheme = z.object({
    query: querySchema,
    body: changeShiftHoursBody.extend({
        forceRemove: forceRemove,
    })
})

const checkAppDurConfilctsScheme = z.object({
    query: querySchema,
    body: changeAppDurBody
})

const changeAppDurScheme = z.object({
    query: querySchema,
    body: changeAppDurBody.extend({
        forceRemove: forceRemove,
    })
})

const checkBookingWindowConfilctsScheme = z.object({
    query: querySchema,
    body: changeBookingWindow
})

const changeBookingWindowScheme = z.object({
    query: querySchema,
    body: changeBookingWindow.extend({
        forceRemove: forceRemove,
    })
})

const changeEmployeeDetalisScheme = z.object({
    query: querySchema,
    body: z.object({
        employeeCode: z.int({ error: "קוד ספר חייב להיות מספר" }),
        name: name,
        contactPhone: phoneNumber,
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