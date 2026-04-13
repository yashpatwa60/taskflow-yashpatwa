function validateBody(rules) {
  return (req, res, next) => {
    const fields = {};
    for (const [field, checks] of Object.entries(rules)) {
      for (const check of checks) {
        const err = check(req.body[field], field, req.body);
        if (err) {
          fields[field] = err;
          break;
        }
      }
    }
    if (Object.keys(fields).length > 0) {
      return res.status(400).json({ error: "validation failed", fields });
    }
    next();
  };
}

const required = (val, field) =>
  val === undefined || val === null || val === "" ? `${field} is required` : null;

const isEmail = (val) =>
  val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? "must be a valid email" : null;

const minLength = (n) => (val, field) =>
  val && val.length < n ? `${field} must be at least ${n} characters` : null;

const isIn = (values) => (val, field) =>
  val !== undefined && val !== null && !values.includes(val)
    ? `${field} must be one of: ${values.join(", ")}`
    : null;

module.exports = { validateBody, required, isEmail, minLength, isIn };
