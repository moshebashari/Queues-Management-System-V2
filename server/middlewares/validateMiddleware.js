const { z } = require("zod");


const validate = (scheme) => (req, res, next) => {
    const result = scheme.safeParse({
        body: req.body,
        query: req.query,
        params: req.params
    })

    if (!result.success) {
        return res.status(400).json({
            message: "שגיאה באימות נתוני הבקשה",
            errors: result.error.flatten().fieldErrors,
        });
    }

    if (result.data.body) req.body = result.data.body;
    if (result.data.query) req.query = result.data.query;
    if (result.data.params) req.params = result.data.params;

    next()
};

const validateParams = (paramsSchema) => validate(z.object({ params: paramsSchema }));

const validateBody = (bodySchema) => validate(z.object({ body: bodySchema }));

const validateQuery = (querySchema) => validate(z.object({ query: querySchema }));

module.exports = {
    validate,
    validateParams,
    validateBody,
    validateQuery
}