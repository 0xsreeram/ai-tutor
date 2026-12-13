const { z } = require('zod');
const mongoose = require('mongoose');

const objectIdSchema = z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid ID format'
});

function validate(schema, source = 'body') {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);
        if (!result.success) {
            const details = result.error.issues.map((issue) => ({
                field: issue.path.join('.') || source,
                message: issue.message
            }));
            return res.status(400).json({
                error: details[0]?.message || 'Validation failed',
                details
            });
        }
        req[source] = result.data;
        next();
    };
}

function validateObjectId(paramName = 'id') {
    return (req, res, next) => {
        const value = req.params[paramName];
        if (!mongoose.Types.ObjectId.isValid(value)) {
            return res.status(400).json({ error: `Invalid ${paramName} format` });
        }
        next();
    };
}

module.exports = { z, objectIdSchema, validate, validateObjectId };
