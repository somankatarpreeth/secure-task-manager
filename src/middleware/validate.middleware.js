/**
 * Sanitizes input strings to prevent cross-site scripting (XSS)
 */
const sanitizeInput = (val) => {
  if (typeof val !== 'string') return val;
  return val
    .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '') // Strip script tags
    .replace(/<[^>]*>/g, '') // Strip HTML tags
    .trim();
};

/**
 * Validates request data (body, query, or params) against a custom schema
 * @param {Object} schema - Validation schema keys
 * @param {string} source - 'body' | 'query' | 'params'
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const data = req[source];
    const errors = [];
    const sanitizedData = {};

    for (const [key, rules] of Object.entries(schema)) {
      let value = data[key];

      // Check required
      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push({ field: key, message: `The field '${key}' is required.` });
        continue;
      }

      // If value is missing and not required, set default if provided, otherwise skip
      if (value === undefined || value === null || value === '') {
        if (rules.default !== undefined) {
          sanitizedData[key] = rules.default;
        }
        continue;
      }

      // Perform sanitization if string
      if (typeof value === 'string' && rules.sanitize !== false) {
        value = sanitizeInput(value);
      }

      // Type checking
      if (rules.type === 'string' && typeof value !== 'string') {
        errors.push({ field: key, message: `'${key}' must be a valid string.` });
        continue;
      }

      if (rules.type === 'number') {
        const num = Number(value);
        if (isNaN(num)) {
          errors.push({ field: key, message: `'${key}' must be a valid number.` });
          continue;
        }
        value = num;
      }

      if (rules.type === 'boolean') {
        if (value !== true && value !== false && value !== 'true' && value !== 'false') {
          errors.push({ field: key, message: `'${key}' must be a boolean.` });
          continue;
        }
        value = value === true || value === 'true';
      }

      if (rules.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(String(value).toLowerCase())) {
          errors.push({ field: key, message: `'${key}' must be a valid email address.` });
          continue;
        }
      }

      if (rules.type === 'date') {
        const timestamp = Date.parse(value);
        if (isNaN(timestamp)) {
          errors.push({ field: key, message: `'${key}' must be a valid ISO Date string (YYYY-MM-DD).` });
          continue;
        }
      }

      // Bounds check
      if (rules.type === 'string') {
        if (rules.minLength && value.length < rules.minLength) {
          errors.push({ field: key, message: `'${key}' must contain at least ${rules.minLength} characters.` });
        }
        if (rules.maxLength && value.length > rules.maxLength) {
          errors.push({ field: key, message: `'${key}' cannot exceed ${rules.maxLength} characters.` });
        }
      }

      if (rules.type === 'number') {
        if (rules.min !== undefined && value < rules.min) {
          errors.push({ field: key, message: `'${key}' must be at least ${rules.min}.` });
        }
        if (rules.max !== undefined && value > rules.max) {
          errors.push({ field: key, message: `'${key}' cannot exceed ${rules.max}.` });
        }
      }

      // Pattern match (Regex)
      if (rules.regex && !rules.regex.test(String(value))) {
        errors.push({ 
          field: key, 
          message: rules.regexMessage || `'${key}' format is invalid.` 
        });
      }

      // Enums check
      if (rules.enum && Array.isArray(rules.enum)) {
        if (!rules.enum.includes(value)) {
          errors.push({ 
            field: key, 
            message: `'${key}' must be one of the permitted values: [${rules.enum.join(', ')}]. Received: '${value}'.` 
          });
        }
      }

      sanitizedData[key] = value;
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed.',
        details: errors
      });
    }

    // Replace request parameters with sanitized data
    req[source] = { ...req[source], ...sanitizedData };
    next();
  };
};

module.exports = validate;
