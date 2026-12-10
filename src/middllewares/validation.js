
function validate(schema) {
    return (req, res, next) => {
        try {
            const parsed = schema.parse({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            if (parsed.body !== undefined) {
                req.body = parsed.body;
            }
            req.validated = parsed;
            next();
        } catch (error) {
            return res.status(400).json({
                message: error.issues?.[0]?.message || error.message,
            });
        }
    };
}




export { validate }