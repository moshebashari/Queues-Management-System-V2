const { z } = require("zod");
const { uuid, token, name, phoneNumber } = require("./globalScheme");

// const uuid = z.uuidv4("מזהה לא תקין");

// const token = z.hex({
//     error: (issue) =>
//         issue.input === undefined ? "חסר טוקן" : "טוקן לא תקין",
// }).length(64, "טוקן לא תקין")

// const name = z.string({ error: "שם מלא הוא שדה חובה" }).min(2, "שם מלא חייב להכיל לפחות 2 תווים");

// const phoneNumber = z.preprocess(
//     (val) => (typeof val === "string" ? val.replace(/[-\s]/g, "") : val),
//     z.string().regex(/^05\d{8}$/, "מספר טלפון לא תקין")
// );

const reminderOptions = z.object({
    time: z.enum(['24h', 'evening', 'morning']),
    channel: z.enum(['sms', 'ivr'])
})

//--------------------------------- סכמות -----------------------------------//

const lockAppointmentScheme = z.object({
    uuid: uuid
})

const bookAppointmentScheme = z.object({
    params: z.object({
        uuid: uuid,
    }),
    query: z.object({
        access_token: token
    }),
    body: z.object({
        name: name.optional(),
        bookingPhone: phoneNumber,
        reminderOptions: reminderOptions.optional()
    })
})

const cancelAppointmentScheme = z.object({
    params: z.object({
        uuid: uuid,
    }),
    query: z.object({
        access_token: token
    })
})

const updateAppointmentScheme = z.object({
    params: z.object({
        uuid: uuid,
    }),
    query: z.object({
        access_token: token
    }),
    body: z.object({
        newUuid: uuid
    })
})

const updateExtensionsScheme = z.object({
    params: z.object({
        uuid: uuid,
    }),
    query: z.object({
        access_token: token
    }),
    body: z.object({
        name: name,
        bookingPhone: phoneNumber,
        reminderOptions: reminderOptions
    }).partial().refine(
        (data) => Object.values(data).some((value) => value !== undefined),
        {
            error: "חובה לשלוח לפחות שדה אחד לעדכון",
        }
    ),
})

// const blockAppointmentsScheme = z.object({
//     query: z.object({
//         employeeId : z.coerce.number()
//     }),
//     body : z.object({
        
//     })
// })

module.exports = {
    lockAppointmentScheme,
    bookAppointmentScheme,
    cancelAppointmentScheme,
    updateAppointmentScheme,
    updateExtensionsScheme
}