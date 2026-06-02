const { AppError } = require('../utils/AppError');

function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);

    if (!parsed.success) {
      next(new AppError('Invalid request body', 400, parsed.error.flatten()));
      return;
    }

    req.body = parsed.data;
    next();
  };
}

module.exports = { validateBody };
