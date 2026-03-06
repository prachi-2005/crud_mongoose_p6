/**
 * Generic Joi validation middleware factory.
 * Takes a Joi schema and returns an Express middleware
 * that validates req.body against it.
 */
function validate(schema) {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false,   // collect all errors
            stripUnknown: true,  // remove unrecognised fields
        });

        if (error) {
            const errors = error.details.map(d => ({
                field: d.path.join('.'),
                message: d.message.replace(/"/g, ''),
            }));

            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors,
            });
        }

        req.body = value; // use the sanitised value
        next();
    };
}

module.exports = validate;
