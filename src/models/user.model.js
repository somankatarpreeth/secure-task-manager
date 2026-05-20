const ROLES = require('../constants/roles');

/**
 * Validation schema for registering a new user
 */
const registerSchema = {
  name: {
    type: 'string',
    required: true,
    minLength: 2,
    maxLength: 50,
    sanitize: true
  },
  email: {
    type: 'email',
    required: true
  },
  password: {
    type: 'string',
    required: true,
    minLength: 8,
    maxLength: 100,
    regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/,
    regexMessage: 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&#).'
  },
  role: {
    type: 'string',
    required: false,
    default: ROLES.USER,
    enum: Object.values(ROLES)
  }
};

/**
 * Validation schema for logging in a user
 */
const loginSchema = {
  email: {
    type: 'email',
    required: true
  },
  password: {
    type: 'string',
    required: true
  }
};

module.exports = {
  registerSchema,
  loginSchema
};
